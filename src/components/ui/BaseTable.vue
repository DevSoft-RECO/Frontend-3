<template>
  <div class="w-full min-w-0">
    <!-- DESKTOP VIEW -->
    <div class="hidden md:block bg-white dark:bg-[#0f1d33] rounded-2xl shadow-sm dark:shadow-lg border border-slate-200/80 dark:border-slate-700/60 overflow-x-auto custom-scrollbar">
        <table class="min-w-full divide-y divide-slate-200/80 dark:divide-slate-700/60">
            <thead class="bg-slate-50 dark:bg-[#0b172a]">
                <tr>
                    <th
                        v-for="col in columns"
                        :key="col.key"
                        scope="col"
                        :class="[
                            'px-4 lg:px-6 py-3.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap',
                            col.align === 'right' ? 'text-right' : (col.align === 'center' ? 'text-center' : 'text-left'),
                            col.class ?? ''
                        ]"
                    >
                        {{ col.label }}
                    </th>
                </tr>
            </thead>
            <tbody class="bg-white dark:bg-[#0f1d33] divide-y divide-slate-100 dark:divide-slate-700/60">
                <tr v-if="loading">
                    <td :colspan="columns.length" class="px-6 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                        Cargando...
                    </td>
                </tr>
                <tr v-else-if="rows.length === 0">
                    <td :colspan="columns.length" class="px-6 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                        <slot name="empty">No hay datos disponibles</slot>
                    </td>
                </tr>
                <tr v-else v-for="(row, rowIndex) in rows" :key="row.id ?? rowIndex" class="hover:bg-slate-50 dark:hover:bg-[#162742]/70 transition-colors duration-150">
                    <td
                        v-for="col in columns"
                        :key="col.key"
                        :title="getCellTitle(row, col)"
                        :class="[
                            'px-4 lg:px-6 py-3.5 text-sm text-gray-900 dark:text-gray-100 align-middle',
                            getCellWrapClass(col),
                            col.align === 'right' ? 'text-right' : (col.align === 'center' ? 'text-center' : 'text-left'),
                            col.class ?? ''
                        ]"
                    >
                        <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">
                            {{ row[col.key] }}
                        </slot>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>

    <!-- MOBILE VIEW (STACKED CARDS) -->
    <div class="block md:hidden space-y-4">
        <div v-if="loading" class="text-center p-4 text-sm text-gray-500 dark:text-gray-400">Cargando...</div>
        <div v-else-if="rows.length === 0" class="text-center p-4 text-sm text-gray-500 dark:text-gray-400">
             <slot name="empty">No hay datos disponibles</slot>
        </div>
        <div
            v-else
            v-for="(row, rowIndex) in rows"
            :key="row.id ?? rowIndex"
            :class="[
                'rounded-2xl shadow-sm overflow-hidden border border-slate-200/80 dark:border-slate-700/60',
                rowIndex % 2 === 0 ? 'bg-white dark:bg-[#0f1d33]' : 'bg-slate-50/80 dark:bg-[#13233d]'
            ]"
        >
            <!-- Header of the card -->
             <div class="px-4 py-3 border-b border-gray-200 dark:border-gray-700 font-medium flex justify-between items-start gap-3" v-if="columns.length > 0">
                 <span class="text-gray-500 dark:text-gray-400 text-xs uppercase shrink-0">{{ columns[0].mobileLabel || columns[0].label }}</span>
                 <span class="text-gray-900 dark:text-white min-w-0 text-right break-words [overflow-wrap:anywhere]">
                      <slot :name="`mobile-cell-${columns[0].key}`" :row="row" :value="row[columns[0].key]">
                          <slot :name="`cell-${columns[0].key}`" :row="row" :value="row[columns[0].key]">
                                {{ row[columns[0].key] }}
                          </slot>
                      </slot>
                 </span>
            </div>

            <div class="p-4 space-y-3">
                 <!-- Loop through remaining columns -->
                 <div v-for="col in columns.slice(1)" :key="col.key" class="flex justify-between items-start gap-3">
                     <span class="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400 shrink-0 max-w-[44%] break-words">
                         {{ col.mobileLabel || col.label }}
                     </span>
                     <span class="text-sm text-gray-900 dark:text-gray-100 text-right min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                         <slot :name="`mobile-cell-${col.key}`" :row="row" :value="row[col.key]">
                             <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">
                                 {{ row[col.key] }}
                             </slot>
                         </slot>
                     </span>
                 </div>
            </div>
        </div>
    </div>

    <!-- PAGINATION AREA -->
    <div v-if="pagination" class="mt-4">
        <BasePagination
            :current_page="pagination.current_page"
            :last_page="pagination.last_page"
            @change-page="$emit('change-page', $event)"
            class="rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-700/60 shadow-sm"
        />
    </div>
  </div>
</template>

<script setup>
import BasePagination from './BasePagination.vue'

defineProps({
    columns: { type: Array, required: true },
    rows: { type: Array, required: true },
    loading: { type: Boolean, default: false },
    pagination: { type: Object, default: null }
})

defineEmits(['change-page'])

const isActionOrBadgeCol = (key) => ['actions', 'acciones', 'llamada', 'estado', 'sorteo', 'restaurado'].includes(key)

const getCellWrapClass = (col) => {
    if (isActionOrBadgeCol(col.key)) {
        return 'whitespace-nowrap'
    }
    if (col.truncate !== false) {
        return 'max-w-[220px] xl:max-w-[280px] truncate'
    }
    return 'max-w-[280px] xl:max-w-[360px] whitespace-normal break-words [overflow-wrap:anywhere]'
}

const getCellTitle = (row, col) => {
    if (isActionOrBadgeCol(col.key)) return undefined
    const val = row?.[col.key]
    if (typeof val === 'string' && val.trim() !== '') return val
    if (typeof val === 'number') return String(val)
    return undefined
}
</script>
