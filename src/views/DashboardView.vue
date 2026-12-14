<template>
    <div class="space-y-6 animate-surface-enter">

      <!-- Welcome Header (Brand Focal Surface) -->
      <div v-if="authStore.user" class="relative overflow-hidden bg-gradient-to-r from-[#013d7b] to-[#0a4f96] dark:from-[#0a274d] dark:to-[#0f3a6e] rounded-2xl border border-[#013d7b]/20 dark:border-blue-400/15 p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
          <div class="pointer-events-none absolute right-0 bottom-0 h-1 w-full bg-gradient-to-r from-transparent via-[#5aba03] to-[#5aba03]"></div>
          <div class="min-w-0">
              <h2 class="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-white truncate">
                  Hola, {{ authStore.user.name }}
              </h2>
              <p class="text-blue-100/90 text-sm sm:text-base mt-1">
                  Panel de gestión y seguimiento — App de Mercadeo
              </p>
          </div>
          <div class="shrink-0">
              <button
                  type="button"
                  @click="returnToPortal"
                  class="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-sm font-semibold text-white"
              >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                  Volver al Portal
              </button>
          </div>
      </div>

      <!-- STATS CARDS -->
      <!-- STATS CARDS -->
      <template v-if="authStore.hasPermission('admin_mercadeo')">
        <div v-if="dashboardStore.loading" class="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div v-for="i in 5" :key="i" class="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <!-- CARD: SOLICITADO -->
            <DashboardCard
                title="Solicitados"
                :count="stats?.SOLICITADO?.count || 0"
                icon="inbox"
                color="blue"
                :clickable="canInteract"
                @click="openIdsModal('SOLICITADO', stats?.SOLICITADO?.items)"
            />
            <!-- CARD: EN GESTION -->
            <DashboardCard
                title="En Gestión"
                :count="stats?.EN_GESTION?.count || 0"
                icon="clock"
                color="yellow"
                :clickable="canInteract"
                @click="openIdsModal('EN_GESTION', stats?.EN_GESTION?.items)"
            />
            <!-- CARD: APROBADO -->
            <DashboardCard
                title="Aprobados"
                :count="stats?.APROBADO?.count || 0"
                icon="check-circle"
                color="green"
                :clickable="canInteract"
                @click="openIdsModal('APROBADO', stats?.APROBADO?.items)"
            />
             <!-- CARD: FINALIZADO -->
             <DashboardCard
                title="Finalizados"
                :count="stats?.FINALIZADO?.count || 0"
                icon="flag"
                color="gray"
                :clickable="canInteract"
                @click="openIdsModal('FINALIZADO', stats?.FINALIZADO?.items)"
            />
             <!-- CARD: DENEGADO (RECHAZADO internally) -->
             <DashboardCard
                title="Denegados"
                :count="stats?.RECHAZADO?.count || 0"
                icon="ban"
                color="red"
                :clickable="canInteract"
                @click="openIdsModal('RECHAZADO', stats?.RECHAZADO?.items)"
            />
        </div>
      </template>

      <!-- UPCOMING EVENTS & SHORTCUTS -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

          <!-- Section: Próximos Eventos -->
          <div class="lg:col-span-2 bg-white dark:bg-[#0f1d33] rounded-2xl shadow-sm dark:shadow-lg border border-slate-200/80 dark:border-slate-700/60 p-5 sm:p-6">
                <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <h3 class="text-lg font-bold tracking-[-0.02em] text-slate-900 dark:text-white flex items-center gap-2">
                       <svg class="w-5 h-5 text-verde-cope shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                       Próximos Eventos <span v-if="!showTabs" class="text-sm font-normal text-slate-500 ml-1">({{ activeTab === 'general' ? 'General' : 'Mi Agencia' }})</span>
                  </h3>
                   <!-- Tabs -->
                  <div v-if="showTabs" class="flex bg-slate-100 dark:bg-[#162742] rounded-xl p-1 border border-slate-200/70 dark:border-slate-700">
                      <button
                          @click="activeTab = 'general'"
                          class="px-3 py-1 text-xs font-semibold rounded-lg"
                          :class="activeTab === 'general' ? 'bg-white dark:bg-azul-cope text-azul-cope dark:text-white shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
                      >
                          General
                      </button>
                      <button
                          @click="activeTab = 'agency'"
                          class="px-3 py-1 text-xs font-semibold rounded-lg"
                          :class="activeTab === 'agency' ? 'bg-white dark:bg-azul-cope text-azul-cope dark:text-white shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
                      >
                          Mi Agencia
                      </button>
                  </div>
              </div>

              <div v-if="dashboardStore.loading" class="space-y-3">
                   <div v-for="i in 3" :key="i" class="h-16 bg-slate-100 dark:bg-slate-700/60 rounded-xl animate-pulse"></div>
              </div>

              <div v-else-if="currentEvents.length === 0" class="text-center py-10 text-sm text-slate-500 dark:text-slate-400">
                  No hay eventos próximos {{ activeTab === 'agency' ? 'en tu agencia' : 'registrados' }}.
              </div>

              <div v-else class="space-y-3">
                  <div
                      v-for="event in currentEvents"
                      :key="event.id"
                      class="flex items-center justify-between gap-3 p-3.5 bg-slate-50/80 dark:bg-slate-900/40 rounded-xl border border-slate-200/70 dark:border-slate-700/70 transition-[background-color,border-color] duration-150 group"
                      :class="canInteract ? 'hover:bg-slate-100/90 dark:hover:bg-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600 cursor-pointer' : 'cursor-default'"
                      @click="openEventDetail(event)"
                  >
                      <div class="flex items-center gap-3.5 min-w-0 flex-1">
                          <div class="shrink-0 w-12 h-12 rounded-xl bg-[#013d7b]/8 dark:bg-[#5aba03]/15 border border-[#013d7b]/15 dark:border-[#5aba03]/25 flex flex-col items-center justify-center leading-none">
                              <div class="font-extrabold text-lg tabular-nums text-[#013d7b] dark:text-[#5aba03]">{{ new Date(event.fecha_evento).getDate() }}</div>
                              <div class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mt-0.5">{{ getMonthShort(event.fecha_evento) }}</div>
                          </div>
                          <div class="min-w-0 flex-1">
                              <h4 :title="event.nombre_solicitante" class="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 group-hover:text-[#013d7b] dark:group-hover:text-[#5aba03] truncate transition-colors duration-150">
                                  <span class="font-mono text-xs text-slate-400 mr-1">#{{ event.id }}</span>{{ event.nombre_solicitante }}
                              </h4>
                              <p :title="event.lugar" class="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                                  <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                  <span class="truncate">{{ event.lugar }}</span>
                              </p>
                          </div>
                      </div>
                      <div class="flex items-center gap-2.5 shrink-0">
                           <span :class="getStatusClass(event.estado)" class="px-2.5 py-1 text-[11px] font-bold rounded-full whitespace-nowrap">
                               {{ event.estado === 'RECHAZADO' ? 'DENEGADO' : event.estado }}
                           </span>
                           <svg class="w-4 h-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                      </div>
                  </div>
              </div>
          </div>

          <!-- Shortcuts -->
           <div class="bg-white dark:bg-[#0f1d33] rounded-2xl shadow-sm dark:shadow-lg border border-slate-200/80 dark:border-slate-700/60 p-5 sm:p-6">
              <h3 class="text-lg font-bold tracking-[-0.02em] text-slate-900 dark:text-white mb-4">Accesos Directos</h3>
              <div class="space-y-2.5">
                  <router-link
                      v-if="authStore.hasPermission('gestionar_solicitudes') || authStore.hasPermission('admin_mercadeo')"
                      to="/admin/solicitudes/crear"
                      class="group w-full text-left p-3.5 rounded-xl bg-[#013d7b]/6 hover:bg-[#013d7b]/12 text-[#013d7b] dark:bg-blue-500/12 dark:text-blue-300 dark:hover:bg-blue-500/20 border border-[#013d7b]/10 dark:border-blue-400/15 transition-[background-color,transform] duration-150 active:scale-[0.98] flex items-center justify-between gap-3"
                  >
                      <span class="flex items-center gap-3 font-semibold text-sm">
                        <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                        Nueva Solicitud
                      </span>
                      <svg class="w-4 h-4 opacity-60 transition-transform duration-150 group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
                  </router-link>
                   <router-link
                      v-if="authStore.can('admin_mercadeo')"
                      to="/admin/solicitudes/seguimiento"
                      class="group w-full text-left p-3.5 rounded-xl bg-indigo-50/90 hover:bg-indigo-100/90 text-indigo-700 dark:bg-indigo-500/12 dark:text-indigo-300 dark:hover:bg-indigo-500/20 border border-indigo-200/60 dark:border-indigo-400/15 transition-[background-color,transform] duration-150 active:scale-[0.98] flex items-center justify-between gap-3"
                  >
                      <span class="flex items-center gap-3 font-semibold text-sm">
                        <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
                        Bandeja de Entrada
                      </span>
                      <svg class="w-4 h-4 opacity-60 transition-transform duration-150 group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
                  </router-link>
                  <router-link
                      v-if="authStore.can('admin_mercadeo')"
                      to="/admin/facturas/listado"
                      class="group w-full text-left p-3.5 rounded-xl bg-emerald-50/90 hover:bg-emerald-100/90 text-emerald-700 dark:bg-emerald-500/12 dark:text-emerald-300 dark:hover:bg-emerald-500/20 border border-emerald-200/60 dark:border-emerald-400/15 transition-[background-color,transform] duration-150 active:scale-[0.98] flex items-center justify-between gap-3"
                  >
                      <span class="flex items-center gap-3 font-semibold text-sm">
                        <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                        Facturas
                      </span>
                      <svg class="w-4 h-4 opacity-60 transition-transform duration-150 group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
                  </router-link>
              </div>
           </div>
      </div>

       <!-- IDS MODAL -->
       <div v-if="showIdsModal" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4">
           <div class="animate-modal-enter bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-sm p-6 relative">
                <button @click="showIdsModal = false" class="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
                <h3 class="text-lg font-bold mb-4 dark:text-white">
                    Solicitudes: <span class="capitalize">{{ modalTitle }}</span>
                </h3>
                <div v-if="modalIds.length > 0" class="max-h-60 overflow-y-auto space-y-2 custom-scrollbar">
                    <div v-for="item in modalIds" :key="item.id" class="p-2 bg-gray-50 dark:bg-gray-700 rounded border dark:border-gray-600 flex justify-between items-center group hover:bg-gray-100 dark:hover:bg-gray-600 transition">
                        <div class="flex flex-col">
                             <span class="font-medium text-sm text-gray-800 dark:text-gray-200">{{ item.name }}</span>
                             <span class="text-xs text-gray-500 font-mono">ID: #{{ item.id }}</span>
                        </div>
                         <button @click="goToDetail(item.id)" class="text-xs text-blue-600 hover:underline font-bold px-2 py-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/30">
                            Ver
                         </button>
                    </div>
                </div>
                <div v-else class="text-gray-500 text-sm italic">
                    No hay solicitudes en este estado.
                </div>
           </div>
       </div>



    </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useDashboardStore } from '@/stores/dashboard';
import DashboardCard from '@/components/ui/DashboardCard.vue';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const dashboardStore = useDashboardStore();
const router = useRouter();

const showIdsModal = ref(false)
const modalIds = ref([])
const modalTitle = ref('')

const stats = computed(() => dashboardStore.stats)
const upcomingEvents = computed(() => dashboardStore.upcomingEvents)
const myUpcomingEvents = computed(() => dashboardStore.myUpcomingEvents)

// Tabs Logic
const activeTab = ref('general')
const canViewGeneral = computed(() => authStore.hasPermission('admin_mercadeo'))
const canViewAgency = computed(() => authStore.hasPermission('gestionar_solicitudes'))

const showTabs = computed(() => canViewGeneral.value && canViewAgency.value)

const currentEvents = computed(() => {
    if (activeTab.value === 'general') return upcomingEvents.value
    return myUpcomingEvents.value
})

onMounted(async () => {
    await dashboardStore.fetchDashboardData()

    // Set default tab based on permissions
    if (canViewAgency.value) {
        activeTab.value = 'agency'
    } else if (canViewGeneral.value) {
        activeTab.value = 'general'
    }
})

// Helpers
const getMonthShort = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')
}

const getStatusClass = (status) => {
     return status === 'SOLICITADO' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
            status === 'EN_GESTION' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
            status === 'APROBADO' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
            status === 'FINALIZADO' ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' :
            status === 'RECHAZADO' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' : 'bg-gray-100'
}

const canInteract = computed(() => authStore.hasPermission('admin_mercadeo'));

// Actions
const openIdsModal = (status, ids) => {
    if (!canInteract.value) return; // Permission check
    modalTitle.value = status === 'RECHAZADO' ? 'DENEGADOS' : status.toLowerCase().replace('_', ' ')
    modalIds.value = ids || []
    showIdsModal.value = true
}

const goToDetail = () => {
    showIdsModal.value = false
    router.push({ path: '/admin/solicitudes/seguimiento' }) // Accesible via direct link or standard nav
}

const openEventDetail = () => {
    if (!canInteract.value) return; // Permission check
    // Redirect to TrackingView. User will search manually.
    router.push({ path: '/admin/solicitudes/seguimiento' })
}

const returnToPortal = async () => {
    await authStore.returnToPortal();
}
</script>
