<template>
  <div
    class="relative flex h-screen
           bg-slate-100 dark:bg-[#070f1d]
           text-slate-900 dark:text-slate-100
           font-sans overflow-hidden transition-colors duration-200"
  >
    <!-- Dynamic background layer: Clean institutional light surface / Deep midnight navy dark surface -->
    <div class="absolute inset-0 z-0 bg-gradient-to-br from-slate-100 via-[#eef3f9] to-slate-100 dark:from-[#070f1d] dark:via-[#0a1628] dark:to-[#060d18] transition-colors duration-200 print:hidden">
      <div class="absolute inset-0 opacity-[0.35] dark:opacity-[0.06] bg-[radial-gradient(#013d7b_1px,transparent_1px)] dark:bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none"></div>
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(122,194,21,0.08)_0%,transparent_45%)] dark:bg-[radial-gradient(circle_at_top_right,rgba(122,194,21,0.07)_0%,transparent_50%)] pointer-events-none"></div>
    </div>

    <!-- Sidebar -->
    <AdminSidebar />

    <!-- Contenido -->
    <div
      class="flex flex-col flex-1 min-w-0 h-full transition-[margin] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] relative print:ml-0"
      :class="[layoutStore.isCollapsed ? 'md:ml-24' : 'md:ml-72']"
    >
      <AdminHeader />

      <main class="flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 print:p-0 relative custom-scrollbar text-slate-900 dark:text-slate-100">
        <RouterView />
      </main>
    </div>
  </div>
</template>


<script setup>
import { onMounted, onUnmounted } from 'vue' // Agregamos onUnmounted
import AdminSidebar from "../components/layout/AdminSidebar.vue"
import AdminHeader from "../components/layout/AdminHeader.vue"
import { useLayoutStore } from "@/stores/layout"

const layoutStore = useLayoutStore()

onMounted(() => {
  layoutStore.initTheme()

  // Agregamos el "Listener" para detectar cuando el usuario divide la pantalla
  window.addEventListener('resize', layoutStore.handleResize)
})

// Buena práctica: Limpiar el listener cuando sales del componente
onUnmounted(() => {
  window.removeEventListener('resize', layoutStore.handleResize)
})
</script>


