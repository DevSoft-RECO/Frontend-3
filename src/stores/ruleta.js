import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/api/axios'

export const useRuletaStore = defineStore('ruleta', () => {
  const ruletas = ref([])
  const ruletaActual = ref(null)
  const agencias = ref([])
  const giros = ref([])
  const girosPagination = ref({ current_page: 1, last_page: 1, total: 0 })
  const girosStats = ref({ total_giros: 0, total_premios_ganados: 0, resumen_por_premio: [] })
  const loading = ref(false)
  const loadingDetalle = ref(false)
  const loadingGiros = ref(false)

  async function fetchRuletas() {
    loading.value = true
    try {
      const { data } = await api.get('/ruleta/ruletas')
      ruletas.value = data
      return data
    } finally {
      loading.value = false
    }
  }

  async function fetchAgencias() {
    try {
      const { data } = await api.get('/cartilla/agencias')
      agencias.value = Array.isArray(data) ? data : (data.data || [])
    } catch {
      agencias.value = []
    }
  }

  async function fetchRuletaDetalle(id) {
    loadingDetalle.value = true
    try {
      const { data } = await api.get(`/ruleta/ruletas/${id}`)
      ruletaActual.value = data
      return data
    } finally {
      loadingDetalle.value = false
    }
  }

  async function crearRuleta(payload) {
    const config = payload instanceof FormData
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : {}
    const { data } = await api.post('/ruleta/ruletas', payload, config)
    await fetchRuletas()
    return data.data
  }

  async function actualizarRuleta(id, payload) {
    const isForm = payload instanceof FormData
    const { data } = isForm
      ? await api.post(`/ruleta/ruletas/${id}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      : await api.put(`/ruleta/ruletas/${id}`, payload)
    await fetchRuletas()
    if (ruletaActual.value?.id === id) {
      await fetchRuletaDetalle(id)
    }
    return data.data
  }

  async function eliminarRuleta(id) {
    await api.delete(`/ruleta/ruletas/${id}`)
    if (ruletaActual.value?.id === id) {
      ruletaActual.value = null
    }
    await fetchRuletas()
  }

  async function crearPremio(ruletaId, payload) {
    const config = payload instanceof FormData
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : {}
    const { data } = await api.post(`/ruleta/ruletas/${ruletaId}/premios`, payload, config)
    await fetchRuletaDetalle(ruletaId)
    await fetchRuletas()
    return data.data
  }

  async function actualizarPremio(premioId, ruletaId, payload) {
    const isForm = payload instanceof FormData
    const { data } = isForm
      ? await api.post(`/ruleta/premios/${premioId}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      : await api.put(`/ruleta/premios/${premioId}`, payload)
    await fetchRuletaDetalle(ruletaId)
    await fetchRuletas()
    return data.data
  }

  async function eliminarPremio(premioId, ruletaId) {
    await api.delete(`/ruleta/premios/${premioId}`)
    await fetchRuletaDetalle(ruletaId)
    await fetchRuletas()
  }

  async function resetStock(ruletaId) {
    const { data } = await api.post(`/ruleta/ruletas/${ruletaId}/reset-stock`)
    await fetchRuletaDetalle(ruletaId)
    await fetchRuletas()
    return data
  }

  async function fetchGiros(ruletaId, page = 1) {
    loadingGiros.value = true
    try {
      const { data } = await api.get(`/ruleta/ruletas/${ruletaId}/giros`, {
        params: { page, per_page: 20 }
      })
      girosStats.value = data.stats
      giros.value = data.giros.data || []
      girosPagination.value = {
        current_page: data.giros.current_page,
        last_page: data.giros.last_page,
        total: data.giros.total
      }
    } finally {
      loadingGiros.value = false
    }
  }

  async function actualizarGiro(giroId, observacionGanador) {
    const { data } = await api.put(`/ruleta/giros/${giroId}`, {
      observacion_ganador: observacionGanador || null
    })
    const idx = giros.value.findIndex(g => g.id === giroId)
    if (idx !== -1 && data.data) {
      giros.value[idx] = { ...giros.value[idx], observacion_ganador: data.data.observacion_ganador }
    }
    return data.data
  }

  return {
    ruletas,
    ruletaActual,
    agencias,
    giros,
    girosPagination,
    girosStats,
    loading,
    loadingDetalle,
    loadingGiros,
    fetchRuletas,
    fetchAgencias,
    fetchRuletaDetalle,
    crearRuleta,
    actualizarRuleta,
    eliminarRuleta,
    crearPremio,
    actualizarPremio,
    eliminarPremio,
    resetStock,
    fetchGiros,
    actualizarGiro
  }
})
