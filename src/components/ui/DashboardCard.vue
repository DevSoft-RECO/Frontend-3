<template>
  <button
    type="button"
    :disabled="!clickable"
    class="w-full text-left relative overflow-hidden bg-white dark:bg-[#0f1d33] rounded-2xl shadow-sm dark:shadow-lg border border-slate-200/80 dark:border-slate-700/60 p-5 group"
    :class="clickable ? 'hover-lift hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-md cursor-pointer' : 'cursor-default'"
  >
    <div :class="topBarClass" class="absolute inset-x-0 top-0 h-1"></div>

    <div class="flex items-center justify-between mb-4">
      <div :class="`p-2.5 rounded-xl ${colorClasses}`">
        <svg v-if="icon === 'inbox'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path></svg>
        <svg v-else-if="icon === 'clock'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        <svg v-else-if="icon === 'check-circle'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        <svg v-else-if="icon === 'flag'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 21v-8a2 2 0 012-2h14a2 2 0 012 2v8M3 21h18M5 21v-8a2 2 0 012-2h14a2 2 0 012 2v8"></path></svg>
        <svg v-else-if="icon === 'ban'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"></path></svg>
      </div>

      <svg
        v-if="clickable"
        class="w-4 h-4 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-transform duration-150 group-hover:translate-x-0.5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
      </svg>
    </div>

    <div>
      <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{{ title }}</p>
      <h3 class="text-3xl font-extrabold tracking-[-0.03em] tabular-nums text-slate-900 dark:text-white mt-1 leading-none">
        {{ count }}
      </h3>
    </div>
  </button>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  title: String,
  count: [Number, String],
  icon: String,
  color: {
    type: String,
    default: 'blue'
  },
  clickable: {
    type: Boolean,
    default: true
  }
})

const colorClasses = computed(() => {
  const map = {
    blue: 'bg-blue-50 text-[#013d7b] dark:bg-blue-500/15 dark:text-blue-300',
    green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    yellow: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    red: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
    gray: 'bg-slate-100 text-slate-700 dark:bg-slate-700/70 dark:text-slate-200',
    purple: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
  }
  return map[props.color] || map.blue
})

const topBarClass = computed(() => {
  const map = {
    blue: 'bg-[#013d7b]',
    green: 'bg-verde-cope',
    yellow: 'bg-amber-500',
    red: 'bg-rose-500',
    gray: 'bg-slate-400 dark:bg-slate-500',
    purple: 'bg-indigo-500'
  }
  return map[props.color] || map.blue
})
</script>
