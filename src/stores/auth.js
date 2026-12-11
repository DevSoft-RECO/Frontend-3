import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../api/axios'
import AuthService from '../services/AuthService'
import { AUTH_KEYS } from '../utils/auth-keys'
import { getAvatarUrl } from '../utils/imageUtils'
import Echo from 'laravel-echo'
import Pusher from 'pusher-js'

function readCachedUser() {
  try {
    const raw = sessionStorage.getItem(AUTH_KEYS.USER_DATA)
    return raw ? JSON.parse(raw) : null
  } catch {
    sessionStorage.removeItem(AUTH_KEYS.USER_DATA)
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  // --- STATE ---
  const user = ref(readCachedUser())
  const processingSSO = ref(false)
  const isReady = ref(false)
  const isForbidden = ref(false)
  let fetchPromise = null

  // --- VARIABLES REACTIVAS DE SOCKETS Y CONTROL DE INACTIVIDAD ---
  const echoInstance = ref(null)
  const showInactivityModal = ref(false)
  const inactivitySessionId = ref(null)
  const inactivityCountdown = ref(300)
  const isHeartbeatLoading = ref(false)
  let countdownTimerId = null

  // --- GETTERS ---
  const userAvatar = computed(() => {
    return getAvatarUrl(user.value?.avatar)
  })

  // --- ACTIONS ---

  /**
   * Procesa el canje PKCE S2S contra el backend local (emite cookies HttpOnly + CSRF)
   * y sincroniza el perfil del usuario.
   */
  async function handlePKCECallback(code) {
    processingSSO.value = true
    isForbidden.value = false
    const verifier = sessionStorage.getItem(AUTH_KEYS.PKCE_VERIFIER)
    if (!verifier) {
      processingSSO.value = false
      throw new Error('No se encontró el verifier PKCE')
    }

    try {
      await api.post(
        '/sso/exchange',
        {
          code,
          code_verifier: verifier
        },
        { _skipAuthRedirect: true }
      )

      sessionStorage.removeItem(AUTH_KEYS.PKCE_VERIFIER)

      await fetchUser(true)

      if (user.value) {
        initSessionSocket()
      }
    } catch {
      throw new Error('PKCE_EXCHANGE_FAILED')
    } finally {
      processingSSO.value = false
    }
  }

  /**
   * Inicia el flujo de redirección a la Madre con PKCE
   */
  async function login(redirectTo = null) {
    if (processingSSO.value) return
    processingSSO.value = true
    if (redirectTo) {
      sessionStorage.setItem(AUTH_KEYS.AUTH_REDIRECT, redirectTo)
    }
    await AuthService.login()
  }

  /**
   * Regresa al portal de App Madre cerrando únicamente las cookies de Mercadeo
   */
  async function returnToPortal() {
    processingSSO.value = true
    disconnectSessionSocket()
    user.value = null
    isReady.value = false
    isForbidden.value = false
    fetchPromise = null
    await AuthService.logoutDaughterOnly()
    const motherAppUrl = import.meta.env.VITE_MOTHER_APP_URL || 'http://localhost:5173'
    window.location.replace(motherAppUrl)
  }

  /**
   * Cierra sesión local y centralizada en App Madre
   */
  async function logout() {
    disconnectSessionSocket()
    user.value = null
    isReady.value = false
    isForbidden.value = false
    fetchPromise = null
    await AuthService.logout()
  }

  /**
   * Obtiene usuario desde Backend LOCAL (que sincroniza JIT con la Madre) usando cookies HttpOnly.
   */
  async function fetchUser(force = false) {
    if (!force && (isReady.value || processingSSO.value)) {
      return user.value
    }

    if (fetchPromise) return fetchPromise

    fetchPromise = (async () => {
      try {
        const response = await api.get('/me', { _skipAuthRedirect: true })
        const userData = response.data

        user.value = userData
        isForbidden.value = false
        sessionStorage.setItem(AUTH_KEYS.USER_DATA, JSON.stringify(userData))
        return user.value
      } catch (error) {
        const status = error.response?.status

        if (status === 403) {
          isForbidden.value = true
          user.value = null
          sessionStorage.removeItem(AUTH_KEYS.USER_DATA)
          return null
        }

        if (status === 401) {
          user.value = null
          isForbidden.value = false
          sessionStorage.removeItem(AUTH_KEYS.USER_DATA)
          return null
        }

        console.warn('Error validando sesión contra el backend local:', error)
        throw error
      } finally {
        isReady.value = true
        fetchPromise = null
      }
    })()

    return fetchPromise
  }

  /**
   * Helper estándar para verificar permisos
   */
  function hasPermission(permission) {
    if (!user.value) return false

    if (Array.isArray(user.value.roles) && user.value.roles.includes('Super Admin')) return true

    const userPerms = user.value.permissions || user.value.permisos || []
    return Array.isArray(userPerms) && userPerms.includes(permission)
  }

  /**
   * Verifica si el usuario tiene un rol específico
   */
  function hasRole(role) {
    if (!user.value) return false
    return Array.isArray(user.value.roles) && user.value.roles.includes(role)
  }

  async function checkAuth() {
    await fetchUser()
  }

  // --- MÉTODOS DE SOCKETS Y CIERRE ---
  function initSessionSocket() {
    if (!user.value) return
    if (echoInstance.value) return

    window.Pusher = Pusher

    const useTLS = (import.meta.env.VITE_REVERB_SCHEME || 'http') === 'https'

    echoInstance.value = new Echo({
      broadcaster: 'reverb',
      key: import.meta.env.VITE_REVERB_APP_KEY,
      wsHost: import.meta.env.VITE_REVERB_HOST || 'localhost',
      wsPort: Number(import.meta.env.VITE_REVERB_PORT) || 8082,
      wssPort: Number(import.meta.env.VITE_REVERB_PORT) || 8082,
      forceTLS: useTLS,
      enabledTransports: ['ws', 'wss'],
      authorizer: (channel) => ({
        authorize: (socketId, callback) => {
          api
            .post(
              '/broadcasting/auth',
              {
                socket_id: socketId,
                channel_name: channel.name
              },
              { _skipAuthRedirect: true }
            )
            .then((response) => callback(null, response.data))
            .catch((error) => callback(error))
        }
      })
    })

    // Escuchar canal privado del usuario centralizado
    echoInstance.value
      .private(`user.${user.value.id}`)
      .listen('.InactivityExpiringSoon', (e) => {
        inactivitySessionId.value = e.sessionId
        inactivityCountdown.value = Math.round(e.remainingSeconds) || 300
        showInactivityModal.value = true
        startLocalCountdown()
      })
      .listen('.SessionRenewed', (e) => {
        if (inactivitySessionId.value === e.sessionId) {
          showInactivityModal.value = false
          stopLocalCountdown()
        }
      })
      .listen('.SessionForceClosed', async () => {
        stopLocalCountdown()
        disconnectSessionSocket()
        await api.post('/sso/logout', {}, { _skipAuthRedirect: true }).catch(() => {})
        AuthService.logoutLocal()
        const motherAppUrl = import.meta.env.VITE_MOTHER_APP_URL || 'http://localhost:5173'
        window.location.href = `${motherAppUrl}/login?session_expired=true`
      })
      .error(async (error) => {
        console.warn('Error de autorización en canal de sockets:', error)
        const status = error?.status || error?.response?.status
        if (status === 401 || status === 403) {
          stopLocalCountdown()
          disconnectSessionSocket()
          await api.post('/sso/logout', {}, { _skipAuthRedirect: true }).catch(() => {})
          AuthService.logoutLocal()
          const motherAppUrl = import.meta.env.VITE_MOTHER_APP_URL || 'http://localhost:5173'
          window.location.href = `${motherAppUrl}/login?session_expired=true`
        }
      })
  }

  function disconnectSessionSocket() {
    if (echoInstance.value) {
      echoInstance.value.disconnect()
      echoInstance.value = null
    }
    showInactivityModal.value = false
    inactivitySessionId.value = null
    stopLocalCountdown()
  }

  function startLocalCountdown() {
    if (countdownTimerId) clearInterval(countdownTimerId)
    countdownTimerId = setInterval(async () => {
      if (inactivityCountdown.value > 0) {
        inactivityCountdown.value--
      } else {
        clearInterval(countdownTimerId)
        await api.post('/sso/logout', {}, { _skipAuthRedirect: true }).catch(() => {})
        AuthService.logoutLocal()
        const motherAppUrl = import.meta.env.VITE_MOTHER_APP_URL || 'http://localhost:5173'
        window.location.href = `${motherAppUrl}/login?session_expired=true`
      }
    }, 1000)
  }

  function stopLocalCountdown() {
    if (countdownTimerId) {
      clearInterval(countdownTimerId)
      countdownTimerId = null
    }
  }

  async function sendHeartbeatPing() {
    if (!inactivitySessionId.value || isHeartbeatLoading.value) return
    isHeartbeatLoading.value = true
    try {
      await api.post('/sso/heartbeat', {
        session_id: inactivitySessionId.value
      })

      showInactivityModal.value = false
      stopLocalCountdown()
    } catch (err) {
      console.error('Error al enviar ping de heartbeat a la Madre:', err)
      await logout()
    } finally {
      isHeartbeatLoading.value = false
    }
  }

  return {
    user,
    processingSSO,
    isReady,
    isForbidden,
    userAvatar,
    login,
    handlePKCECallback,
    returnToPortal,
    logout,
    fetchUser,
    checkAuth,
    hasPermission,
    can: hasPermission,
    hasRole,
    // Sockets e Inactividad
    echoInstance,
    showInactivityModal,
    inactivitySessionId,
    inactivityCountdown,
    isHeartbeatLoading,
    initSessionSocket,
    disconnectSessionSocket,
    sendHeartbeatPing
  }
})

