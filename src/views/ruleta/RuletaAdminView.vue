<template>
  <div class="p-4 md:p-6 space-y-6">
    <!-- Encabezado -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
          <span class="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-500">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <path stroke-linecap="round" d="M12 3v9l6.5 6.5M12 12L5.5 18.5M12 12H3" />
            </svg>
          </span>
          Ruleta de Premios (App Móvil)
        </h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Configura las ruletas por agencia o evento, sube imágenes de premios (comprimidas a &lt;100 KB), elige si mostrar texto o imagen y controla el stock.
        </p>
      </div>
      <div class="flex items-center gap-2">
        <button
          @click="abrirModalRuleta()"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm transition cursor-pointer"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Nueva Ruleta
        </button>
      </div>
    </div>

    <!-- Banner info Endpoint Público -->
    <div class="bg-slate-900 text-slate-100 rounded-xl p-4 border border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="text-xs sm:text-sm space-y-0.5">
        <span class="inline-flex items-center gap-1.5 text-emerald-400 font-semibold uppercase tracking-wider text-xs">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          Endpoint Público (Sin Autenticación para Mercadeo-Movil)
        </span>
        <p class="font-mono text-slate-300 break-all">{{ publicEndpointUrl }}</p>
      </div>
      <button
        @click="copiarEndpoint"
        class="shrink-0 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-medium text-slate-200 transition cursor-pointer"
      >
        {{ copiado ? '¡Copiado!' : 'Copiar URL' }}
      </button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <!-- Lista de Ruletas -->
      <div class="lg:col-span-4 space-y-3">
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div class="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/60 flex items-center justify-between">
            <h2 class="font-bold text-sm uppercase tracking-wider text-gray-600 dark:text-gray-300">
              Ruletas / Eventos ({{ store.ruletas.length }})
            </h2>
            <button @click="store.fetchRuletas()" class="text-xs text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer">
              Actualizar
            </button>
          </div>

          <div v-if="store.loading" class="p-8 text-center text-sm text-gray-500">
            Cargando ruletas...
          </div>

          <div v-else-if="store.ruletas.length === 0" class="p-8 text-center space-y-2">
            <p class="text-sm text-gray-500 dark:text-gray-400">No hay ruletas creadas aún.</p>
            <button @click="abrirModalRuleta()" class="text-sm text-emerald-600 font-semibold hover:underline cursor-pointer">
              Crear la primera ruleta
            </button>
          </div>

          <ul v-else class="divide-y divide-gray-100 dark:divide-gray-700/70 max-h-[640px] overflow-y-auto">
            <li
              v-for="r in store.ruletas"
              :key="r.id"
              @click="seleccionarRuleta(r.id)"
              class="p-4 cursor-pointer transition border-l-4"
              :class="store.ruletaActual?.id === r.id
                ? 'bg-emerald-50/70 dark:bg-emerald-900/20 border-emerald-500'
                : 'border-transparent hover:bg-gray-50 dark:hover:bg-gray-700/40'"
            >
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <h3 class="font-bold text-gray-900 dark:text-white truncate">{{ r.nombre }}</h3>
                  <p class="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                    {{ r.agencia_o_evento || r.agencia?.nombre || 'Evento general' }}
                  </p>
                </div>
                <span
                  class="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-semibold"
                  :class="r.activo
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                    : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'"
                >
                  {{ r.activo ? 'Activa' : 'Inactiva' }}
                </span>
              </div>

              <div class="flex items-center justify-between mt-3 text-xs text-gray-500 dark:text-gray-400">
                <div class="flex items-center gap-3">
                  <span>{{ r.premios_count ?? 0 }} premios</span>
                  <span>Stock: <strong class="text-gray-700 dark:text-gray-200">{{ r.stock_total_disponible ?? 0 }}</strong></span>
                  <span>{{ r.giros_count ?? 0 }} giros</span>
                </div>
                <div class="flex items-center gap-2" @click.stop>
                  <button @click="abrirModalRuleta(r)" class="text-blue-500 hover:text-blue-700 font-medium cursor-pointer">Editar</button>
                  <button @click="confirmarEliminarRuleta(r)" class="text-red-500 hover:text-red-700 font-medium cursor-pointer">Eliminar</button>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <!-- Detalle de Ruleta Seleccionada -->
      <div class="lg:col-span-8">
        <div v-if="!store.ruletaActual" class="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-12 text-center">
          <p class="text-gray-500 dark:text-gray-400 text-sm">
            Selecciona una ruleta de la izquierda para administrar sus premios, imágenes, stock e historial de giros.
          </p>
        </div>

        <div v-else class="space-y-6">
          <div class="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div class="p-5 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div class="flex items-center gap-2 flex-wrap">
                  <h2 class="text-xl font-bold text-gray-900 dark:text-white">{{ store.ruletaActual.nombre }}</h2>
                  <span
                    class="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                    :class="store.ruletaActual.activo
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                      : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'"
                  >
                    {{ store.ruletaActual.activo ? 'Visible en App Móvil' : 'Oculta en App Móvil' }}
                  </span>
                </div>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {{ store.ruletaActual.agencia_o_evento || store.ruletaActual.agencia?.nombre || 'Evento general' }}
                  <span v-if="store.ruletaActual.descripcion"> — {{ store.ruletaActual.descripcion }}</span>
                </p>
              </div>

              <div class="flex items-center gap-2 shrink-0">
                <button
                  @click="toggleActivoRuleta"
                  class="px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer"
                  :class="store.ruletaActual.activo
                    ? 'border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-700 dark:text-amber-300 dark:hover:bg-amber-900/20'
                    : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-700 dark:text-emerald-300 dark:hover:bg-emerald-900/20'"
                >
                  {{ store.ruletaActual.activo ? 'Desactivar' : 'Activar' }}
                </button>
                <button
                  @click="confirmarResetStock"
                  class="px-3 py-1.5 rounded-lg text-xs font-semibold border border-blue-300 text-blue-700 hover:bg-blue-50 dark:border-blue-700 dark:text-blue-300 dark:hover:bg-blue-900/20 transition cursor-pointer"
                >
                  Restaurar Stock
                </button>
              </div>
            </div>

            <!-- Tabs -->
            <div class="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/40 px-4">
              <button
                @click="activeTab = 'premios'"
                class="px-4 py-3 text-sm font-semibold border-b-2 transition cursor-pointer"
                :class="activeTab === 'premios'
                  ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'"
              >
                Premios y Vista Previa ({{ store.ruletaActual.premios?.length || 0 }})
              </button>
              <button
                @click="cambiarTabGiros"
                class="px-4 py-3 text-sm font-semibold border-b-2 transition cursor-pointer"
                :class="activeTab === 'giros'
                  ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'"
              >
                Historial de Giros ({{ store.ruletaActual.giros_count ?? store.girosStats.total_giros }})
              </button>
            </div>

            <!-- TAB 1: PREMIOS Y PREVIEW -->
            <div v-if="activeTab === 'premios'" class="p-5 space-y-6">
              <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <!-- Vista previa SVG de la Ruleta (estilo Blanco Perla + Azul Real) -->
                <div class="xl:col-span-5 flex flex-col items-center justify-center bg-slate-900 rounded-xl p-5 border border-slate-700">
                  <span class="text-xs font-semibold uppercase tracking-wider text-amber-300 mb-3">
                    Vista Previa de Premios Disponibles
                  </span>
                  <div class="relative w-60 h-60 flex items-center justify-center">
                    <div class="absolute -top-2 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-l-[10px] border-r-[10px] border-t-[18px] border-l-transparent border-r-transparent border-t-amber-400 drop-shadow"></div>
                    <svg viewBox="0 0 220 220" class="w-full h-full drop-shadow-md">
                      <circle cx="110" cy="110" r="106" fill="#003B73" stroke="#F2B530" stroke-width="4" />
                      <g v-if="premiosDisponiblesPreview.length > 0">
                        <g v-for="slice in svgSlices" :key="slice.id">
                          <path
                            :d="slice.path"
                            :fill="slice.fill"
                            stroke="#0047A0"
                            stroke-opacity="0.28"
                            stroke-width="1.5"
                          />
                          <image
                            v-if="slice.modo === 'imagen' && slice.imagenUrl"
                            :href="slice.imagenUrl"
                            :x="slice.textX - 16"
                            :y="slice.textY - 16"
                            width="32"
                            height="32"
                            preserveAspectRatio="xMidYMid meet"
                          />
                          <text
                            v-else
                            :x="slice.textX"
                            :y="slice.textY"
                            fill="#002A68"
                            font-size="8.5"
                            font-weight="bold"
                            text-anchor="middle"
                            dominant-baseline="middle"
                            :transform="`rotate(${slice.textAngle}, ${slice.textX}, ${slice.textY})`"
                          >
                            {{ slice.label }}
                          </text>
                        </g>
                      </g>
                      <circle v-else cx="110" cy="110" r="98" fill="#0047A0" />
                      <circle cx="110" cy="110" r="24" fill="#F2B530" stroke="#FFF3B0" stroke-width="3" />
                      <text x="110" y="110" fill="#002A68" font-size="8" font-weight="bold" text-anchor="middle" dominant-baseline="middle">
                        GIRAR
                      </text>
                    </svg>
                  </div>
                  <p class="text-xs text-slate-400 mt-3 text-center">
                    Los premios con stock en 0 desaparecen automáticamente de la ruleta en la app móvil.
                  </p>
                </div>

                <!-- Listado de Premios -->
                <div class="xl:col-span-7 space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-2 flex-wrap">
                      <h3 class="font-bold text-gray-800 dark:text-white text-sm uppercase tracking-wider">
                        Segmentos / Premios
                      </h3>
                      <span
                        v-if="premiosDisponiblesPreview.length > 0"
                        class="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                        :class="Math.abs(sumaProbabilidadesActivas - 100) < 0.05
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'"
                        title="La app normaliza automáticamente estos pesos sobre el 100% real entre los segmentos disponibles"
                      >
                        Suma prob.: {{ sumaProbabilidadesActivas.toFixed(1).replace(/\.0$/, '') }}%{{ Math.abs(sumaProbabilidadesActivas - 100) >= 0.05 ? ' (auto-normalizada)' : '' }}
                      </span>
                    </div>
                    <button
                      @click="abrirModalPremio()"
                      class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
                    >
                      + Agregar Premio
                    </button>
                  </div>

                  <div v-if="!store.ruletaActual.premios?.length" class="p-6 text-center rounded-xl border border-dashed border-gray-300 dark:border-gray-600 text-sm text-gray-500">
                    Agrega al menos 2 premios o segmentos para que la ruleta funcione en la app móvil.
                  </div>

                  <div v-else class="space-y-2.5">
                    <div
                      v-for="p in store.ruletaActual.premios"
                      :key="p.id"
                      class="p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      :class="{ 'opacity-60': !p.activo }"
                    >
                      <div class="flex items-center gap-3 min-w-0">
                        <!-- Miniatura de imagen del premio -->
                        <div class="w-11 h-11 rounded-lg shrink-0 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex items-center justify-center overflow-hidden">
                          <img
                            v-if="p.imagen_url"
                            :src="p.imagen_url"
                            :alt="p.nombre"
                            class="w-full h-full object-contain p-0.5"
                          />
                          <span v-else class="text-xs font-bold text-gray-400">TXT</span>
                        </div>

                        <div class="min-w-0">
                          <div class="flex items-center gap-2 flex-wrap">
                            <span class="font-bold text-sm text-gray-900 dark:text-white truncate">{{ p.nombre }}</span>
                            <span
                              class="px-2 py-0.5 rounded text-[10px] font-semibold"
                              :class="p.modo_visualizacion === 'imagen'
                                ? 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300'
                                : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'"
                            >
                              {{ p.modo_visualizacion === 'imagen' ? 'En ruleta: Imagen' : 'En ruleta: Texto' }}
                            </span>
                            <span
                              v-if="!p.es_premio"
                              class="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                            >
                              Consuelo
                            </span>
                            <span
                              v-if="!p.activo"
                              class="px-2 py-0.5 rounded text-[10px] font-semibold bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                            >
                              Inactivo
                            </span>
                            <span
                              v-if="p.disponible"
                              class="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                              :title="`Probabilidad configurada: ${Number(p.probabilidad ?? 10).toFixed(1).replace(/\.0$/, '')} (independiente del stock)`"
                            >
                              {{ calcularProbabilidad(p) }}% real (peso {{ Number(p.probabilidad ?? 10).toFixed(1).replace(/\.0$/, '') }})
                            </span>
                          </div>
                        </div>
                      </div>

                      <div class="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div class="flex items-center gap-1.5">
                          <span
                            v-if="!p.es_premio"
                            class="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                          >
                            Sin stock
                          </span>
                          <span
                            v-else-if="p.stock_ilimitado"
                            class="px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"
                          >
                            Ilimitado
                          </span>
                          <template v-else>
                            <button
                              @click="ajustarStock(p, -1)"
                              :disabled="p.stock_actual <= 0"
                              class="w-6 h-6 rounded bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-bold text-xs disabled:opacity-40 cursor-pointer"
                            >-</button>
                            <span
                              class="px-2 py-0.5 rounded text-xs font-bold min-w-[54px] text-center"
                              :class="p.stock_actual > 0
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'"
                            >
                              {{ p.stock_actual }} / {{ p.stock_inicial }}
                            </span>
                            <button
                              @click="ajustarStock(p, 1)"
                              class="w-6 h-6 rounded bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-bold text-xs cursor-pointer"
                            >+</button>
                          </template>
                        </div>

                        <div class="flex items-center gap-2 text-xs">
                          <button @click="abrirModalPremio(p)" class="text-blue-500 hover:text-blue-700 font-medium cursor-pointer">Editar</button>
                          <button @click="confirmarEliminarPremio(p)" class="text-red-500 hover:text-red-700 font-medium cursor-pointer">Eliminar</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- TAB 2: HISTORIAL DE GIROS -->
            <div v-if="activeTab === 'giros'" class="p-5 space-y-5">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div class="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700">
                  <p class="text-xs text-gray-500 dark:text-gray-400">Total de Giros</p>
                  <p class="text-2xl font-bold text-gray-900 dark:text-white mt-1">{{ store.girosStats.total_giros }}</p>
                </div>
                <div class="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50">
                  <p class="text-xs text-emerald-700 dark:text-emerald-400">Premios Entregados</p>
                  <p class="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">{{ store.girosStats.total_premios_ganados }}</p>
                </div>
                <div class="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50">
                  <p class="text-xs text-blue-700 dark:text-blue-400">Stock Restante</p>
                  <p class="text-2xl font-bold text-blue-700 dark:text-blue-300 mt-1">{{ stockTotalActual }}</p>
                </div>
              </div>

              <div v-if="store.girosStats.resumen_por_premio?.length" class="space-y-2">
                <h4 class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Resumen por Premio</h4>
                <div class="flex flex-wrap gap-2">
                  <span
                    v-for="item in store.girosStats.resumen_por_premio"
                    :key="item.premio_nombre"
                    class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                  >
                    {{ item.premio_nombre }}: <strong class="text-emerald-600 dark:text-emerald-400">{{ item.total_giros }}</strong>
                  </span>
                </div>
              </div>

              <div class="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-xl">
                <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm">
                  <thead class="bg-gray-50 dark:bg-gray-900/60 text-xs uppercase text-gray-500 dark:text-gray-400">
                    <tr>
                      <th class="px-4 py-3 text-left">Fecha y Hora</th>
                      <th class="px-4 py-3 text-left">Agencia</th>
                      <th class="px-4 py-3 text-left">Resultado</th>
                      <th class="px-4 py-3 text-left">Tipo</th>
                      <th class="px-4 py-3 text-left">Ganador / Nota (Opcional)</th>
                      <th class="px-4 py-3 text-left">Dispositivo</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100 dark:divide-gray-700/70">
                    <tr v-if="store.loadingGiros">
                      <td colspan="6" class="px-4 py-8 text-center text-gray-500">Cargando historial...</td>
                    </tr>
                    <tr v-else-if="store.giros.length === 0">
                      <td colspan="6" class="px-4 py-8 text-center text-gray-500">Aún no se han registrado giros en esta ruleta.</td>
                    </tr>
                    <tr v-for="g in store.giros" :key="g.id" class="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                      <td class="px-4 py-2.5 text-gray-600 dark:text-gray-300 whitespace-nowrap">{{ formatFecha(g.created_at) }}</td>
                      <td class="px-4 py-2.5 text-gray-700 dark:text-gray-200 whitespace-nowrap font-medium">
                        {{ g.agencia_nombre || '-' }}
                      </td>
                      <td class="px-4 py-2.5 font-semibold text-gray-900 dark:text-white">{{ g.premio_nombre }}</td>
                      <td class="px-4 py-2.5">
                        <span
                          class="px-2 py-0.5 rounded-full text-xs font-semibold"
                          :class="g.es_premio
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'"
                        >
                          {{ g.es_premio ? 'Premio' : 'Consuelo' }}
                        </span>
                      </td>
                      <td class="px-4 py-2.5 min-w-[230px]">
                        <div class="flex items-center gap-1.5">
                          <input
                            v-model="giroNotas[g.id]"
                            type="text"
                            maxlength="500"
                            placeholder="Nombre, DPI o referencia..."
                            @keyup.enter="guardarObservacionGiro(g)"
                            class="w-full rounded-md border border-gray-300 dark:border-gray-600 px-2.5 py-1 text-xs dark:bg-gray-700 dark:text-white focus:border-emerald-500 focus:outline-none"
                          />
                          <button
                            @click="guardarObservacionGiro(g)"
                            :disabled="savingGiroId === g.id"
                            class="shrink-0 px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                            :class="savedGiroId === g.id
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white'"
                          >
                            {{ savingGiroId === g.id ? '...' : (savedGiroId === g.id ? '✓' : 'Guardar') }}
                          </button>
                        </div>
                      </td>
                      <td class="px-4 py-2.5 text-gray-500 dark:text-gray-400 whitespace-nowrap">{{ g.dispositivo || 'App Móvil' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div v-if="store.girosPagination.last_page > 1" class="flex items-center justify-between text-xs text-gray-500">
                <span>Página {{ store.girosPagination.current_page }} de {{ store.girosPagination.last_page }}</span>
                <div class="flex gap-2">
                  <button
                    :disabled="store.girosPagination.current_page <= 1"
                    @click="store.fetchGiros(store.ruletaActual.id, store.girosPagination.current_page - 1)"
                    class="px-3 py-1 rounded border border-gray-300 dark:border-gray-600 disabled:opacity-40 cursor-pointer"
                  >Anterior</button>
                  <button
                    :disabled="store.girosPagination.current_page >= store.girosPagination.last_page"
                    @click="store.fetchGiros(store.ruletaActual.id, store.girosPagination.current_page + 1)"
                    class="px-3 py-1 rounded border border-gray-300 dark:border-gray-600 disabled:opacity-40 cursor-pointer"
                  >Siguiente</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL CREAR / EDITAR RULETA (sin campos de color) -->
    <div v-if="showRuletaModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h3 class="font-bold text-lg text-gray-900 dark:text-white">
            {{ formRuleta.id ? 'Editar Ruleta' : 'Nueva Ruleta' }}
          </h3>
          <button @click="showRuletaModal = false" class="text-gray-400 hover:text-gray-600 text-xl leading-none cursor-pointer">&times;</button>
        </div>

        <form @submit.prevent="guardarRuleta" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre de la Ruleta *</label>
            <input
              v-model="formRuleta.nombre"
              type="text"
              required
              placeholder="Ej. El Reto de los Huistas"
              class="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Agencia o Evento</label>
              <input
                v-model="formRuleta.agencia_o_evento"
                type="text"
                placeholder="Ej. Agencia Central / Expo"
                class="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div v-if="store.agencias.length > 0">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Vincular Agencia (Opcional)</label>
              <select
                v-model="formRuleta.agencia_id"
                class="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm dark:bg-gray-700 dark:text-white"
              >
                <option :value="null">-- Ninguna --</option>
                <option v-for="ag in store.agencias" :key="ag.id" :value="ag.id">{{ ag.nombre }}</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descripción / Slogan</label>
            <textarea
              v-model="formRuleta.descripcion"
              rows="2"
              placeholder="Ej. No se corre, se conquista"
              class="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm dark:bg-gray-700 dark:text-white"
            ></textarea>
          </div>

          <!-- Imagen de Título (opcional, reemplaza título y descripción en la app) -->
          <div class="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/40 p-3.5 space-y-3">
            <label class="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-200 cursor-pointer">
              <input v-model="formRuleta.usar_imagen_titulo" type="checkbox" class="rounded text-emerald-600 focus:ring-emerald-500" />
              Usar imagen en lugar del título y descripción
            </label>

            <div v-if="formRuleta.usar_imagen_titulo" class="space-y-2.5">
              <div class="w-full aspect-[3/1] rounded-lg border border-dashed border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 flex items-center justify-center overflow-hidden p-2">
                <img
                  v-if="tituloImagenPreviewUrl"
                  :src="tituloImagenPreviewUrl"
                  alt="Vista previa título"
                  class="max-w-full max-h-full object-contain"
                />
                <span v-else class="text-xs text-gray-400 text-center px-3">
                  Espacio fijo del título (PNG o WebP sin fondo)
                </span>
              </div>
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <input
                  type="file"
                  accept="image/png,image/webp"
                  @change="onTituloImagenSeleccionada"
                  class="block flex-1 text-xs text-gray-600 dark:text-gray-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 dark:file:bg-emerald-900/40 dark:file:text-emerald-300 cursor-pointer"
                />
                <button
                  v-if="tituloImagenPreviewUrl"
                  type="button"
                  @click="quitarTituloImagen"
                  class="text-xs text-red-500 hover:underline cursor-pointer shrink-0"
                >
                  Quitar imagen
                </button>
              </div>
              <p class="text-[11px] text-gray-500 dark:text-gray-400">
                Recomendado: PNG o WebP con fondo transparente (ej. 1000 × 320 px). Los márgenes transparentes vacíos se recortan automáticamente y la imagen siempre respeta la altura fija del título.
              </p>
            </div>
          </div>

          <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
            <input v-model="formRuleta.activo" type="checkbox" class="rounded text-emerald-600 focus:ring-emerald-500" />
            Ruleta activa (visible en la app móvil)
          </label>

          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="showRuletaModal = false" class="px-4 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
              Cancelar
            </button>
            <button type="submit" :disabled="saving" class="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer">
              {{ saving ? 'Guardando...' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL CREAR / EDITAR PREMIO (con imagen comprimida < 100 KB y modo Texto / Imagen) -->
    <div v-if="showPremioModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h3 class="font-bold text-lg text-gray-900 dark:text-white">
            {{ formPremio.id ? 'Editar Premio / Segmento' : 'Nuevo Premio / Segmento' }}
          </h3>
          <button @click="showPremioModal = false" class="text-gray-400 hover:text-gray-600 text-xl leading-none cursor-pointer">&times;</button>
        </div>

        <form @submit.prevent="guardarPremio" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre del Premio *</label>
            <input
              v-model="formPremio.nombre"
              type="text"
              required
              placeholder="Ej. Pelota, Pachón, Sigue Participando"
              class="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm dark:bg-gray-700 dark:text-white"
            />
          </div>

          <!-- Imagen del Premio -->
          <div class="space-y-2">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Imagen del Premio (se comprime automáticamente a &lt;100 KB)
            </label>
            <div class="flex items-center gap-4">
              <div class="w-20 h-20 rounded-xl border border-dashed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900/50 flex items-center justify-center overflow-hidden shrink-0">
                <img
                  v-if="imagenPreviewUrl"
                  :src="imagenPreviewUrl"
                  alt="Preview"
                  class="w-full h-full object-contain p-1"
                />
                <span v-else class="text-xs text-gray-400 text-center px-1">Sin imagen</span>
              </div>
              <div class="flex-1 space-y-1.5">
                <input
                  type="file"
                  accept="image/*"
                  @change="onImagenSeleccionada"
                  class="block w-full text-xs text-gray-600 dark:text-gray-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 dark:file:bg-emerald-900/40 dark:file:text-emerald-300 cursor-pointer"
                />
                <button
                  v-if="imagenPreviewUrl"
                  type="button"
                  @click="quitarImagen"
                  class="text-xs text-red-500 hover:underline cursor-pointer"
                >
                  Quitar imagen
                </button>
              </div>
            </div>
          </div>

          <!-- Qué mostrar en la ruleta -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">¿Qué mostrar dentro de la ruleta?</label>
            <div class="grid grid-cols-2 gap-3">
              <label
                class="flex items-center justify-center gap-2 p-2.5 rounded-lg border text-sm font-semibold cursor-pointer transition"
                :class="formPremio.modo_visualizacion === 'texto'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                  : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300'"
              >
                <input v-model="formPremio.modo_visualizacion" type="radio" value="texto" class="sr-only" />
                Mostrar Texto
              </label>
              <label
                class="flex items-center justify-center gap-2 p-2.5 rounded-lg border text-sm font-semibold cursor-pointer transition"
                :class="formPremio.modo_visualizacion === 'imagen'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                  : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300'"
              >
                <input v-model="formPremio.modo_visualizacion" type="radio" value="imagen" class="sr-only" />
                Mostrar Imagen
              </label>
            </div>
          </div>

          <!-- Probabilidad configurable -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Probabilidad / Peso (%) *
            </label>
            <input
              v-model.number="formPremio.probabilidad"
              type="number"
              step="any"
              min="0.01"
              max="1000"
              required
              placeholder="Ej. 10"
              class="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm dark:bg-gray-700 dark:text-white"
            />
            <p class="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
              Independiente del stock. Si la suma de todos los segmentos activos no es 100%, la ruleta los normaliza proporcionalmente de forma automática.
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
              <input v-model="formPremio.es_premio" type="checkbox" class="rounded text-emerald-600" />
              Es premio ganador
            </label>
            <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
              <input v-model="formPremio.activo" type="checkbox" class="rounded text-emerald-600" />
              Segmento activo
            </label>
          </div>

          <div v-if="formPremio.es_premio" class="space-y-3">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock Inicial</label>
                <input
                  v-model.number="formPremio.stock_inicial"
                  type="number"
                  min="0"
                  :disabled="formPremio.stock_ilimitado"
                  class="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm dark:bg-gray-700 dark:text-white disabled:opacity-50"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock Actual</label>
                <input
                  v-model.number="formPremio.stock_actual"
                  type="number"
                  min="0"
                  :disabled="formPremio.stock_ilimitado"
                  class="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm dark:bg-gray-700 dark:text-white disabled:opacity-50"
                />
              </div>
            </div>

            <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
              <input v-model="formPremio.stock_ilimitado" type="checkbox" class="rounded text-emerald-600" />
              Stock ilimitado (no se descuenta al ganar)
            </label>
          </div>

          <div
            v-else
            class="rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300"
          >
            Casilla sin premio (Consuelo): no requiere stock; únicamente utiliza la probabilidad configurada arriba.
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="showPremioModal = false" class="px-4 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
              Cancelar
            </button>
            <button type="submit" :disabled="saving" class="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer">
              {{ saving ? 'Guardando...' : 'Guardar Premio' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import Swal from 'sweetalert2'
import { useRuletaStore } from '@/stores/ruleta'

const store = useRuletaStore()

const activeTab = ref('premios')
const showRuletaModal = ref(false)
const showPremioModal = ref(false)
const saving = ref(false)
const copiado = ref(false)
const giroNotas = ref({})
const savingGiroId = ref(null)
const savedGiroId = ref(null)

const formRuleta = ref({
  id: null,
  nombre: '',
  descripcion: '',
  usar_imagen_titulo: false,
  eliminar_titulo_imagen: false,
  agencia_o_evento: '',
  agencia_id: null,
  activo: true
})

const tituloImagenFile = ref(null)
const tituloImagenPreviewUrl = ref(null)

const formPremio = ref({
  id: null,
  nombre: '',
  modo_visualizacion: 'texto',
  probabilidad: 10,
  stock_inicial: 10,
  stock_actual: 10,
  stock_ilimitado: false,
  es_premio: true,
  activo: true,
  eliminar_imagen: false
})

const imagenFile = ref(null)
const imagenPreviewUrl = ref(null)

watch(
  () => store.giros,
  (lista) => {
    const mapa = {}
    for (const g of lista || []) {
      mapa[g.id] = g.observacion_ganador || ''
    }
    giroNotas.value = mapa
  },
  { immediate: true }
)

const publicEndpointUrl = computed(() => {
  const base = (import.meta.env.VITE_API_URL || window.location.origin).replace(/\/$/, '')
  return `${base}/api/public/ruletas`
})

const premiosDisponiblesPreview = computed(() => {
  return (store.ruletaActual?.premios || []).filter(p => p.disponible)
})

const stockTotalActual = computed(() => {
  return (store.ruletaActual?.premios || [])
    .filter(p => p.activo && !p.stock_ilimitado)
    .reduce((acc, p) => acc + (p.stock_actual || 0), 0)
})

const sumaProbabilidadesActivas = computed(() => {
  return premiosDisponiblesPreview.value.reduce((acc, p) => {
    const prob = Number(p.probabilidad ?? 10)
    return acc + (prob > 0 ? prob : 0.01)
  }, 0)
})

function calcularProbabilidad(premio) {
  if (!premio.disponible || sumaProbabilidadesActivas.value <= 0) return '0.0'
  const prob = Number(premio.probabilidad ?? 10)
  const peso = prob > 0 ? prob : 0.01
  return ((peso / sumaProbabilidadesActivas.value) * 100).toFixed(1)
}

const svgSlices = computed(() => {
  const items = premiosDisponiblesPreview.value
  const total = items.length
  if (total === 0) return []

  const cx = 110
  const cy = 110
  const r = 98

  if (total === 1) {
    const p = items[0]
    return [{
      id: p.id,
      fill: '#FAFCFF',
      modo: p.modo_visualizacion || 'texto',
      imagenUrl: p.imagen_url,
      path: `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`,
      textX: cx,
      textY: cy - r * 0.55,
      textAngle: 0,
      label: p.nombre.slice(0, 14)
    }]
  }

  const anglePerSlice = 360 / total
  return items.map((p, i) => {
    const startDeg = i * anglePerSlice - 90
    const endDeg = startDeg + anglePerSlice
    const midDeg = startDeg + anglePerSlice / 2

    const toRad = (deg) => (deg * Math.PI) / 180
    const x1 = cx + r * Math.cos(toRad(startDeg))
    const y1 = cy + r * Math.sin(toRad(startDeg))
    const x2 = cx + r * Math.cos(toRad(endDeg))
    const y2 = cy + r * Math.sin(toRad(endDeg))
    const largeArc = anglePerSlice > 180 ? 1 : 0

    const textR = r * 0.63
    const textX = cx + textR * Math.cos(toRad(midDeg))
    const textY = cy + textR * Math.sin(toRad(midDeg))

    return {
      id: p.id,
      fill: i % 2 === 0 ? '#FAFCFF' : '#EEF4FB',
      modo: p.modo_visualizacion || 'texto',
      imagenUrl: p.imagen_url,
      path: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`,
      textX,
      textY,
      textAngle: midDeg + 90,
      label: p.nombre.length > 13 ? `${p.nombre.slice(0, 12)}…` : p.nombre
    }
  })
})

onMounted(async () => {
  await Promise.all([store.fetchRuletas(), store.fetchAgencias()])
  if (store.ruletas.length > 0) {
    await seleccionarRuleta(store.ruletas[0].id)
  }
})

async function seleccionarRuleta(id) {
  await store.fetchRuletaDetalle(id)
  if (activeTab.value === 'giros') {
    await store.fetchGiros(id, 1)
  }
}

async function cambiarTabGiros() {
  activeTab.value = 'giros'
  if (store.ruletaActual?.id) {
    await store.fetchGiros(store.ruletaActual.id, 1)
  }
}

function copiarEndpoint() {
  navigator.clipboard?.writeText(publicEndpointUrl.value)
  copiado.value = true
  setTimeout(() => { copiado.value = false }, 2000)
}

function abrirModalRuleta(ruleta = null) {
  tituloImagenFile.value = null
  if (ruleta) {
    formRuleta.value = {
      id: ruleta.id,
      nombre: ruleta.nombre,
      descripcion: ruleta.descripcion || '',
      usar_imagen_titulo: !!ruleta.usar_imagen_titulo,
      eliminar_titulo_imagen: false,
      agencia_o_evento: ruleta.agencia_o_evento || '',
      agencia_id: ruleta.agencia_id || null,
      activo: !!ruleta.activo
    }
    tituloImagenPreviewUrl.value = ruleta.titulo_imagen_url || null
  } else {
    formRuleta.value = {
      id: null,
      nombre: '',
      descripcion: '',
      usar_imagen_titulo: false,
      eliminar_titulo_imagen: false,
      agencia_o_evento: '',
      agencia_id: null,
      activo: true
    }
    tituloImagenPreviewUrl.value = null
  }
  showRuletaModal.value = true
}

function onTituloImagenSeleccionada(event) {
  const file = event.target.files?.[0]
  if (!file) return
  tituloImagenFile.value = file
  formRuleta.value.eliminar_titulo_imagen = false
  tituloImagenPreviewUrl.value = URL.createObjectURL(file)
}

function quitarTituloImagen() {
  tituloImagenFile.value = null
  tituloImagenPreviewUrl.value = null
  formRuleta.value.eliminar_titulo_imagen = true
}

async function guardarRuleta() {
  if (formRuleta.value.usar_imagen_titulo && !tituloImagenPreviewUrl.value) {
    Swal.fire({
      icon: 'warning',
      title: 'Falta la imagen del título',
      text: 'Sube una imagen PNG o WebP sin fondo, o desmarca la opción de usar imagen como título.'
    })
    return
  }

  saving.value = true
  try {
    const id = formRuleta.value.id
    const fd = new FormData()
    fd.append('nombre', formRuleta.value.nombre)
    fd.append('descripcion', formRuleta.value.descripcion || '')
    fd.append('agencia_o_evento', formRuleta.value.agencia_o_evento || '')
    if (formRuleta.value.agencia_id !== null && formRuleta.value.agencia_id !== '') {
      fd.append('agencia_id', String(formRuleta.value.agencia_id))
    }
    fd.append('usar_imagen_titulo', formRuleta.value.usar_imagen_titulo ? '1' : '0')
    fd.append('activo', formRuleta.value.activo ? '1' : '0')
    if (formRuleta.value.eliminar_titulo_imagen) {
      fd.append('eliminar_titulo_imagen', '1')
    }
    if (tituloImagenFile.value) {
      fd.append('titulo_imagen', tituloImagenFile.value)
    }

    let saved
    if (id) {
      saved = await store.actualizarRuleta(id, fd)
    } else {
      saved = await store.crearRuleta(fd)
      await seleccionarRuleta(saved.id)
    }
    showRuletaModal.value = false
    Swal.fire({ icon: 'success', title: id ? 'Ruleta actualizada' : 'Ruleta creada', timer: 1400, showConfirmButton: false })
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'Error', text: e.response?.data?.message || 'No se pudo guardar la ruleta' })
  } finally {
    saving.value = false
  }
}

async function toggleActivoRuleta() {
  const r = store.ruletaActual
  if (!r) return
  try {
    await store.actualizarRuleta(r.id, { activo: !r.activo })
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'Error', text: e.response?.data?.message || 'No se pudo cambiar el estado' })
  }
}

async function confirmarEliminarRuleta(ruleta) {
  const res = await Swal.fire({
    icon: 'warning',
    title: `¿Eliminar "${ruleta.nombre}"?`,
    text: 'Se eliminarán también sus premios, imágenes y su historial de giros.',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar'
  })
  if (!res.isConfirmed) return
  try {
    await store.eliminarRuleta(ruleta.id)
    if (store.ruletas.length > 0 && !store.ruletaActual) {
      await seleccionarRuleta(store.ruletas[0].id)
    }
    Swal.fire({ icon: 'success', title: 'Eliminada', timer: 1200, showConfirmButton: false })
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'Error', text: e.response?.data?.message || 'No se pudo eliminar' })
  }
}

function abrirModalPremio(premio = null) {
  imagenFile.value = null
  if (premio) {
    formPremio.value = {
      id: premio.id,
      nombre: premio.nombre,
      modo_visualizacion: premio.modo_visualizacion || 'texto',
      probabilidad: Number(premio.probabilidad ?? 10),
      stock_inicial: premio.stock_inicial,
      stock_actual: premio.stock_actual,
      stock_ilimitado: !!premio.stock_ilimitado,
      es_premio: !!premio.es_premio,
      activo: !!premio.activo,
      eliminar_imagen: false
    }
    imagenPreviewUrl.value = premio.imagen_url || null
  } else {
    formPremio.value = {
      id: null,
      nombre: '',
      modo_visualizacion: 'texto',
      probabilidad: 10,
      stock_inicial: 10,
      stock_actual: 10,
      stock_ilimitado: false,
      es_premio: true,
      activo: true,
      eliminar_imagen: false
    }
    imagenPreviewUrl.value = null
  }
  showPremioModal.value = true
}

function onImagenSeleccionada(event) {
  const file = event.target.files?.[0]
  if (!file) return
  imagenFile.value = file
  formPremio.value.eliminar_imagen = false
  imagenPreviewUrl.value = URL.createObjectURL(file)
}

function quitarImagen() {
  imagenFile.value = null
  imagenPreviewUrl.value = null
  formPremio.value.eliminar_imagen = true
}

async function guardarPremio() {
  if (!store.ruletaActual?.id) return
  saving.value = true
  try {
    const fd = new FormData()
    const esPremio = !!formPremio.value.es_premio
    fd.append('nombre', formPremio.value.nombre)
    fd.append('modo_visualizacion', formPremio.value.modo_visualizacion)
    fd.append('probabilidad', String(Math.max(0.01, Number(formPremio.value.probabilidad) || 10)))
    fd.append('stock_inicial', String(esPremio ? (formPremio.value.stock_inicial ?? 0) : 0))
    fd.append('stock_actual', String(esPremio ? (formPremio.value.stock_actual ?? 0) : 0))
    fd.append('stock_ilimitado', (!esPremio || formPremio.value.stock_ilimitado) ? '1' : '0')
    fd.append('es_premio', esPremio ? '1' : '0')
    fd.append('activo', formPremio.value.activo ? '1' : '0')

    if (formPremio.value.eliminar_imagen) {
      fd.append('eliminar_imagen', '1')
    }
    if (imagenFile.value) {
      fd.append('imagen', imagenFile.value)
    }

    if (formPremio.value.id) {
      await store.actualizarPremio(formPremio.value.id, store.ruletaActual.id, fd)
    } else {
      await store.crearPremio(store.ruletaActual.id, fd)
    }
    showPremioModal.value = false
    Swal.fire({ icon: 'success', title: formPremio.value.id ? 'Premio actualizado' : 'Premio agregado', timer: 1200, showConfirmButton: false })
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'Error', text: e.response?.data?.message || 'No se pudo guardar el premio' })
  } finally {
    saving.value = false
  }
}

async function ajustarStock(premio, delta) {
  const nuevo = Math.max(0, (premio.stock_actual || 0) + delta)
  try {
    await store.actualizarPremio(premio.id, store.ruletaActual.id, { stock_actual: nuevo })
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'Error', text: e.response?.data?.message || 'No se pudo actualizar el stock' })
  }
}

async function confirmarEliminarPremio(premio) {
  const res = await Swal.fire({
    icon: 'warning',
    title: `¿Eliminar "${premio.nombre}"?`,
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    confirmButtonText: 'Eliminar',
    cancelButtonText: 'Cancelar'
  })
  if (!res.isConfirmed) return
  try {
    await store.eliminarPremio(premio.id, store.ruletaActual.id)
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'Error', text: e.response?.data?.message || 'No se pudo eliminar' })
  }
}

async function confirmarResetStock() {
  if (!store.ruletaActual) return
  const res = await Swal.fire({
    icon: 'question',
    title: '¿Restaurar stock inicial?',
    text: 'El stock actual de todos los premios volverá a su cantidad inicial.',
    showCancelButton: true,
    confirmButtonText: 'Sí, restaurar',
    cancelButtonText: 'Cancelar'
  })
  if (!res.isConfirmed) return
  try {
    await store.resetStock(store.ruletaActual.id)
    Swal.fire({ icon: 'success', title: 'Stock restaurado', timer: 1300, showConfirmButton: false })
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'Error', text: e.response?.data?.message || 'No se pudo restaurar el stock' })
  }
}

async function guardarObservacionGiro(giro) {
  savingGiroId.value = giro.id
  try {
    const nota = (giroNotas.value[giro.id] || '').trim()
    await store.actualizarGiro(giro.id, nota)
    savedGiroId.value = giro.id
    setTimeout(() => {
      if (savedGiroId.value === giro.id) savedGiroId.value = null
    }, 1500)
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'Error', text: e.response?.data?.message || 'No se pudo guardar la nota del giro' })
  } finally {
    savingGiroId.value = null
  }
}

function formatFecha(iso) {
  if (!iso) return '-'
  return new Date(iso).toLocaleString('es-GT', {
    dateStyle: 'short',
    timeStyle: 'short'
  })
}
</script>
