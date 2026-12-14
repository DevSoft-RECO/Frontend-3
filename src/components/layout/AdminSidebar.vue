<template>
  <Transition
    enter-active-class="transition-opacity duration-300"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition-opacity duration-300"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="layoutStore.isSidebarOpen"
      class="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-30 md:hidden"
      @click="layoutStore.closeSidebar"
    ></div>
  </Transition>

  <aside
    class="fixed top-4 bottom-4 left-4 z-40 flex flex-col transition-[transform,width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] shadow-2xl
           bg-gradient-to-b from-[#0b2f5c] via-[#072347] to-[#041730]
           dark:from-[#082244] dark:via-[#061a36] dark:to-[#041226]
           backdrop-blur-xl border border-blue-300/15 dark:border-blue-300/10 rounded-2xl print:hidden"
    :class="[
      layoutStore.isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
      layoutStore.isCollapsed ? 'w-20' : 'w-64'
    ]"
  >
    <div class="h-16 flex items-center justify-center px-4 shrink-0
                border-b border-blue-300/15 dark:border-blue-300/10 rounded-t-2xl">
      <div v-if="!layoutStore.isCollapsed" class="flex items-center justify-center w-full fade-in">
        <img src="@/assets/logomercadeo.png" alt="Mercadeo" class="h-10 w-auto object-contain transition-transform duration-150 hover:scale-105" />
      </div>
      <div v-else class="w-full flex justify-center fade-in">
        <img src="@/assets/logomovil.png" alt="YK" class="h-8 w-8 object-contain" />
      </div>
    </div>

    <nav
      class="flex-1 py-5 px-3 space-y-1.5 custom-scrollbar"
      :class="layoutStore.isCollapsed ? 'overflow-visible' : 'overflow-y-auto'"
    >
      <template v-for="item in menuItems" :key="item.id">

        <div v-if="!item.children" class="relative group">
            <RouterLink
            :to="item.route"
            @click="handleItemClick"
            class="flex items-center px-3.5 py-2.5 rounded-xl transition-colors duration-150 group"
            :class="[
                isActive(item.route)
                ? 'bg-verde-cope text-slate-950 font-bold shadow-lg shadow-verde-cope/25'
                : 'text-blue-100/80 hover:bg-white/10 hover:text-white',
                layoutStore.isCollapsed ? 'justify-center px-0' : ''
            ]"
            >
                <span class="shrink-0 transition-colors duration-150"
                      :class="isActive(item.route) ? 'text-slate-950' : 'text-blue-200/80 group-hover:text-white'">
                    <svg v-html="item.iconSvg" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"></svg>
                </span>

                <span v-if="!layoutStore.isCollapsed" class="ml-3 font-medium text-sm truncate">
                    {{ item.label }}
                </span>
            </RouterLink>

            <div
                v-if="layoutStore.isCollapsed"
                class="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 bg-[#072347] border border-blue-300/20 text-white text-xs font-bold rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity duration-150 z-50 whitespace-nowrap pointer-events-none"
                style="width: max-content;"
            >
                {{ item.label }}
            </div>
        </div>

        <div
            v-else
            class="relative group"
            @mouseenter="layoutStore.isCollapsed && (activeFlyoutId = item.id)"
            @mouseleave="layoutStore.isCollapsed && activeFlyoutId === item.id && (activeFlyoutId = null)"
        >
            <button
                type="button"
                @click="handleGroupClick(item.id)"
                :aria-expanded="layoutStore.isCollapsed ? activeFlyoutId === item.id : openGroups.includes(item.id)"
                class="w-full flex items-center px-3.5 py-2.5 rounded-xl transition-colors duration-150 group"
                :class="[
                    (openGroups.includes(item.id) && !layoutStore.isCollapsed) || hasActiveChild(item)
                    ? 'bg-white/10 text-white'
                    : 'text-blue-100/80 hover:bg-white/10 hover:text-white',
                    layoutStore.isCollapsed ? 'justify-center px-0' : 'justify-between'
                ]"
            >
                <div class="flex items-center min-w-0">
                    <span class="shrink-0 transition-colors duration-150" :class="hasActiveChild(item) ? 'text-verde-cope' : 'text-blue-200/80 group-hover:text-white'">
                        <svg v-html="item.iconSvg" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"></svg>
                    </span>
                    <span v-if="!layoutStore.isCollapsed" class="ml-3 font-medium text-sm truncate">{{ item.label }}</span>
                </div>

                <svg
                    v-if="!layoutStore.isCollapsed"
                    class="w-4 h-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
                    :class="openGroups.includes(item.id) ? 'text-verde-cope rotate-180' : 'text-blue-200/70'"
                    fill="none" viewBox="0 0 24 24" stroke="currentColor"
                >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            <div
                v-if="layoutStore.isCollapsed && activeFlyoutId === item.id"
                class="absolute left-full top-0 pl-3 z-50 origin-top-left animate-modal-enter"
            >
                 <div class="w-56 bg-[#072347] dark:bg-[#061a36] border border-blue-300/20 rounded-xl shadow-2xl p-2">
                     <div class="px-2 py-1 text-[11px] font-bold text-verde-cope uppercase tracking-wider border-b border-blue-300/15 mb-1">
                        {{ item.label }}
                     </div>

                     <RouterLink
                      v-for="child in item.children"
                      :key="child.route"
                      :to="child.route"
                      @click="handleItemClick"
                      class="px-2.5 py-1.5 rounded-lg text-xs transition-colors duration-150 flex items-center gap-2"
                      :class="isActive(child.route)
                        ? 'bg-verde-cope text-slate-950 font-bold'
                        : 'text-blue-100/85 hover:bg-white/10 hover:text-white'"
                    >
                      <span class="w-1.5 h-1.5 rounded-full shrink-0" :class="isActive(child.route) ? 'bg-slate-950' : 'bg-blue-300/70'"></span>
                      <span class="truncate">{{ child.label }}</span>
                    </RouterLink>
                 </div>
            </div>

            <div
                v-if="openGroups.includes(item.id) && !layoutStore.isCollapsed"
                class="mt-1 ml-4 pl-2 border-l border-white/15 space-y-1"
            >
                <RouterLink
                    v-for="child in item.children"
                    :key="child.route"
                    :to="child.route"
                    @click="handleItemClick"
                    class="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors duration-150"
                    :class="isActive(child.route)
                        ? 'bg-verde-cope/20 text-verde-cope font-bold'
                        : 'text-blue-100/75 hover:bg-white/5 hover:text-white'"
                >
                    <span
                        class="w-1.5 h-1.5 rounded-full shrink-0"
                        :class="isActive(child.route) ? 'bg-verde-cope' : 'bg-blue-200/40'"
                    ></span>
                    <span class="truncate">{{ child.label }}</span>
                </RouterLink>
            </div>
        </div>
      </template>
    </nav>

    <div class="p-3 mt-auto border-t border-blue-300/15 dark:border-blue-300/10 shrink-0 rounded-b-2xl">
        <div v-if="!layoutStore.isCollapsed" class="fade-in text-center">
            <p class="text-[10px] text-blue-200/60">Desarrollado por</p>
            <p class="text-[11px] font-bold text-white tracking-wide">
                Área de Informática <span class="text-verde-cope">2025</span>
            </p>
        </div>
        <div v-else class="flex justify-center fade-in">
            <svg class="w-4 h-4 text-blue-200/60 hover:text-verde-cope cursor-help transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
        </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useLayoutStore } from "@/stores/layout"
import { useAuthStore } from "@/stores/auth"

const route = useRoute()
const layoutStore = useLayoutStore()
const authStore = useAuthStore()
const openGroups = ref([])
const activeFlyoutId = ref(null)

// --- NUEVA FUNCIÓN PARA CERRAR EN MÓVIL ---
const handleItemClick = () => {
  activeFlyoutId.value = null
  if (window.innerWidth < 768) {
      layoutStore.closeSidebar()
  }
}

const menuItems = computed(() => {
    const items = []

    if (authStore.hasPermission('admin_mercadeo') || authStore.hasRole('Super Admin')) {
        items.push({
            id: 'home',
            label: 'Dashboard',
            route: '/admin/dashboard',
            iconSvg: '<path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2 7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2v10a1 1 0 01-1 1h-3m-4 0h4" />'
        })
    }

    // Solo mostrar si tiene permiso
    if (authStore.hasPermission('gestionar_solicitudes') || authStore.hasPermission('admin_mercadeo')) {
        items.push({
            id: 'mis-solicitudes',
            label: 'Mis Solicitudes',
            iconSvg: '<path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />',
            children: [
                { label: 'Gestionar Mis Solicitudes', route: '/admin/solicitudes/crear' },
            ]
        })
    }

    // Admin Group: Adm. Solicitudes y Facturas
    // Solo visible si tiene permiso 'admin_mercadeo'
    if (authStore.hasPermission('admin_mercadeo')) {
        items.push({
            id: 'admin-solicitudes',
            label: 'Adm. Solicitudes',
            iconSvg: '<path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />',
            children: [
                { label: 'Bandeja de Entrada', route: '/admin/solicitudes/seguimiento' },
                { label: 'Tipos de Apoyo', route: '/admin/solicitudes/tipos-apoyo' },
                { label: 'Gestión Localidades', route: '/admin/localidades' }
            ]
        })

        items.push({
            id: 'facturas',
            label: 'Facturas',
            iconSvg: '<path stroke-linecap="round" stroke-linejoin="round" d="M9 7h6m0 4h6m-6 4h6M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />',
            children: [
                { label: 'Listado Facturas', route: '/admin/facturas/listado' },
                { label: 'Categorías', route: '/admin/facturas/categorias' }
            ]
        })
    }

    // Ruleta de Premios (App Móvil)
    if (authStore.hasPermission('ruleta-mercadeo') || authStore.hasRole('Super Admin')) {
        items.push({
            id: 'ruleta-premios',
            label: 'Ruleta de Premios',
            route: '/admin/ruleta',
            iconSvg: '<circle cx="12" cy="12" r="9" stroke-linecap="round" stroke-linejoin="round" /><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v9l6 6M12 12l-6 6M12 12H3" />'
        })
    }

    // Auditoría Group
    if (authStore.hasPermission('auditoria_mercadeo')) {
        items.push({
            id: 'auditoria',
            label: 'Auditoría',
            iconSvg: '<path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />',
            children: [
                { label: 'Auditoría General', route: '/admin/solicitudes/auditoria' }
            ]
        })
    }

    // Grupo Cartilla Ganadora (Admin)
    if (authStore.hasPermission('admin_promocion') || authStore.hasRole('Super Admin')) {
        items.push({
            id: 'cartilla-ganadora',
            label: 'Cartilla Ganadora',
            iconSvg: '<path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />',
            children: [
                { label: 'Dashboard General', route: '/admin/cartilla-dashboard' },
                { label: 'Registros', route: '/admin/cartilla-registros' },
                { label: 'Pagos Automáticos', route: '/admin/cartilla-colocaciones' },
                { label: 'Historial Registros', route: '/admin/cartilla-historial-registros' },
                { label: 'Inventario Central', route: '/admin/cartilla-inventario' },
                { label: 'Balance Inventario', route: '/admin/cartilla-balance' },
                { label: 'Historial Inventario', route: '/admin/cartilla-historial-inventario' },
                { label: 'Exportaciones', route: '/admin/cartilla-exportaciones' },
                { label: 'Configuración', route: '/admin/cartilla-configuracion' }
            ]
        })
    }

    // Grupo Cartilla Ganadora agencias
    if (authStore.hasPermission('admin_promocion') || authStore.hasPermission('edicion_promocion_agencia') || authStore.hasPermission('lectura_promocion_agencia') || authStore.hasPermission('cartilla_operativo') || authStore.hasPermission('cartilla_consultor') || authStore.hasRole('Super Admin')) {
        items.push({
            id: 'cartilla-ganadora-agencias',
            label: 'Cartilla Ganadora agencias',
            iconSvg: '<path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h4m-4 0v-4m0 4h4" />',
            children: [
                { label: 'Dashboard', route: '/admin/cartilla-agencia-dashboard' },
                { label: 'Registros', route: '/admin/cartilla-agencia-registros' },
                { label: 'Pagos Automáticos', route: '/admin/cartilla-agencia-colocaciones' },
                { label: 'Historial Registros', route: '/admin/cartilla-agencia-historial-registros' },
                { label: 'Inventario', route: '/admin/cartilla-agencia-inventario' },
                { label: 'Balance Inventario', route: '/admin/cartilla-agencia-balance' }
            ]
        })
    }

    return items
})

const isActive = (path) => route.path === path

const hasActiveChild = (item) => {
    return Array.isArray(item.children) && item.children.some(child => route.path === child.route)
}

const handleGroupClick = (id) => {
    if (layoutStore.isCollapsed) {
        activeFlyoutId.value = activeFlyoutId.value === id ? null : id
        return
    }
    if (openGroups.value.includes(id)) {
        openGroups.value = []
    } else {
        openGroups.value = [id]
    }
}
</script>

<style scoped>
.fade-in { animation: fadeIn 0.4s ease-in-out; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background-color: rgba(255,255,255,0.2); border-radius: 20px; }
</style>
