import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FalcoApiService } from '../../services/falco-api.service';

type VistaDashboard = 'general' | 'ingresos' | 'materias' | 'productos';
type FiltroMp = 'todos' | 'alerta' | 'optimo';

interface SegmentoAnillo {
  label: string;
  sublabel?: string;
  valor: number;
  porcentaje: number;
  color: string;
  dashArray: string;
  dashOffset: string;
}

interface BarraVertical {
  label: string;
  sublabel?: string;
  valor: number;
  valorTexto: string;
  alturaPct: number;
  color: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <!-- Encabezado estilo FALCO -->
      <section class="bg-[#000000] text-[#F7F7F7] border-b-4 border-[#8B5A2B] p-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-[0.25em] text-[#C68B59]">
              Business Intelligence · FALCO Talabarteria
            </p>
            <h1 class="text-2xl sm:text-3xl font-black uppercase tracking-wider mt-1">
              Dashboard Gerencial
            </h1>
            <p class="text-xs text-[#E9DCC9] mt-1">
              Analitica visual en tiempo real: ventas, rentabilidad, materias primas e inventario.
            </p>
          </div>
          <button
            type="button"
            (click)="cargar()"
            class="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#8B5A2B] hover:bg-[#C68B59] text-[#F7F7F7] transition cursor-pointer">
            {{ cargando ? 'Actualizando...' : 'Actualizar datos' }}
          </button>
        </div>
      </section>

      <!-- Barra de pestañas / filtros superiores -->
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
        <div class="flex flex-wrap gap-2 text-xs">
          <button type="button" (click)="cambiarVista('general')"
            [ngClass]="vistaActiva === 'general' ? 'bg-[#000000] text-[#F7F7F7] border-[#000000]' : 'bg-white text-[#000000] border-gray-300 hover:border-[#8B5A2B]'"
            class="px-4 py-2 font-bold uppercase border transition cursor-pointer">
            Resumen General
          </button>
          <button type="button" (click)="cambiarVista('ingresos')"
            [ngClass]="vistaActiva === 'ingresos' ? 'bg-[#000000] text-[#F7F7F7] border-[#000000]' : 'bg-white text-[#000000] border-gray-300 hover:border-[#8B5A2B]'"
            class="px-4 py-2 font-bold uppercase border transition cursor-pointer">
            Ingresos y Ganancias
          </button>
          <button type="button" (click)="cambiarVista('materias')"
            [ngClass]="vistaActiva === 'materias' ? 'bg-[#000000] text-[#F7F7F7] border-[#000000]' : 'bg-white text-[#000000] border-gray-300 hover:border-[#8B5A2B]'"
            class="px-4 py-2 font-bold uppercase border transition cursor-pointer">
            Materias Primas
            <span *ngIf="resumen?.kpis?.alertas_stock_bajo > 0" class="ml-1.5 bg-red-600 text-white px-1.5 py-0.5 text-[10px]">
              {{ resumen.kpis.alertas_stock_bajo }}
            </span>
          </button>
          <button type="button" (click)="cambiarVista('productos')"
            [ngClass]="vistaActiva === 'productos' ? 'bg-[#000000] text-[#F7F7F7] border-[#000000]' : 'bg-white text-[#000000] border-gray-300 hover:border-[#8B5A2B]'"
            class="px-4 py-2 font-bold uppercase border transition cursor-pointer">
            Inventario Productos
          </button>
        </div>

        <span *ngIf="ultimaActualizacion" class="text-[11px] text-[#6E6E6E]">
          Ultima lectura: {{ ultimaActualizacion }}
        </span>
      </div>

      <!-- ========================================================= -->
      <!-- VISTA 1: RESUMEN GENERAL                                  -->
      <!-- ========================================================= -->
      <div *ngIf="resumen && vistaActiva === 'general'" class="space-y-6">
        <!-- 4 KPIs Principales -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white border-t-4 border-[#000000] p-5 shadow-sm">
            <div class="flex justify-between items-start">
              <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Ingresos Totales</p>
              <span class="text-[10px] font-bold uppercase px-2 py-0.5 bg-[#E9DCC9] text-[#000000]">Ventas</span>
            </div>
            <p class="text-3xl font-black mt-2 text-[#000000]">\${{ ingresosTotales | number:'1.2-2' }}</p>
            <p class="text-xs text-[#8B5A2B] font-semibold mt-1">
              {{ resumen.kpis.total_pedidos }} pedidos · Prom. \${{ ticketPromedio | number:'1.0-0' }}
            </p>
          </div>

          <div class="bg-white border-t-4 border-emerald-700 p-5 shadow-sm">
            <div class="flex justify-between items-start">
              <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Ganancia Estimada</p>
              <span class="text-[10px] font-bold uppercase px-2 py-0.5 bg-emerald-100 text-emerald-800">
                {{ margenPorcentaje | number:'1.0-1' }}% margen
              </span>
            </div>
            <p class="text-3xl font-black mt-2 text-emerald-800">\${{ gananciaEstimada | number:'1.2-2' }}</p>
            <p class="text-xs text-[#6E6E6E] mt-1">
              Costo MP consumida: \${{ costoMpConsumida | number:'1.2-2' }}
            </p>
          </div>

          <div class="bg-white border-t-4 border-[#8B5A2B] p-5 shadow-sm">
            <div class="flex justify-between items-start">
              <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Piezas Vendidas</p>
              <span class="text-[10px] font-bold uppercase px-2 py-0.5 bg-amber-100 text-amber-900">Catalogo</span>
            </div>
            <p class="text-3xl font-black mt-2 text-[#000000]">{{ resumen.kpis.piezas_vendidas }}</p>
            <p class="text-xs text-[#6E6E6E] mt-1">
              Stock listo en tienda: {{ totalStockProductos }} pzas
            </p>
          </div>

          <div class="bg-white border-t-4 p-5 shadow-sm"
            [ngClass]="resumen.kpis.alertas_stock_bajo > 0 ? 'border-red-700' : 'border-[#C68B59]'">
            <div class="flex justify-between items-start">
              <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Alertas Almacen MP</p>
              <span [ngClass]="resumen.kpis.alertas_stock_bajo > 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'"
                class="text-[10px] font-bold uppercase px-2 py-0.5">
                {{ resumen.kpis.alertas_stock_bajo > 0 ? 'Atencion' : 'Estable' }}
              </span>
            </div>
            <p class="text-3xl font-black mt-2"
              [ngClass]="resumen.kpis.alertas_stock_bajo > 0 ? 'text-red-700' : 'text-green-700'">
              {{ resumen.kpis.alertas_stock_bajo }}
            </p>
            <p class="text-xs text-[#6E6E6E] mt-1">
              Merma acumulada: {{ resumen.kpis.merma_total_dm2 | number:'1.2-2' }} dm²
            </p>
          </div>
        </div>

        <!-- GRAFICAS PRINCIPALES: ANILLO (TOP PRODUCTOS) + BARRAS VERTICALES (CANALES) -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- GRAFICA DE ANILLO: PRODUCTOS MAS VENDIDOS -->
          <div class="bg-white border border-gray-200 p-5 shadow-sm">
            <div class="flex items-center justify-between border-b border-gray-200 pb-2 mb-5">
              <div>
                <h2 class="text-sm font-black uppercase tracking-wider">Productos Mas Vendidos</h2>
                <p class="text-[11px] text-[#6E6E6E]">Distribucion por unidades desplazadas</p>
              </div>
              <span class="text-[10px] font-bold uppercase px-2 py-1 bg-[#E9DCC9] text-[#000000]">Grafica de Anillo</span>
            </div>

            <div *ngIf="anilloProductos.length; else sinVentasProd" class="flex flex-col sm:flex-row items-center gap-6">
              <!-- SVG Anillo -->
              <div class="relative w-44 h-44 shrink-0">
                <svg viewBox="0 0 160 160" class="w-full h-full">
                  <circle cx="80" cy="80" r="60" fill="none" stroke="#F3F4F6" stroke-width="24"></circle>
                  <circle
                    *ngFor="let seg of anilloProductos"
                    cx="80" cy="80" r="60"
                    fill="none"
                    stroke-width="24"
                    [attr.stroke]="seg.color"
                    [attr.stroke-dasharray]="seg.dashArray"
                    [attr.stroke-dashoffset]="seg.dashOffset"
                    transform="rotate(-90 80 80)"
                    class="transition-all duration-500 hover:opacity-80">
                    <title>{{ seg.label }}: {{ seg.valor }} pzas ({{ seg.porcentaje | number:'1.0-1' }}%)</title>
                  </circle>
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span class="text-[10px] font-bold uppercase text-[#6E6E6E]">Vendidas</span>
                  <span class="text-2xl font-black text-[#000000]">{{ resumen.kpis.piezas_vendidas }}</span>
                  <span class="text-[10px] font-bold text-[#8B5A2B]">piezas</span>
                </div>
              </div>

              <!-- Leyenda detallada -->
              <div class="flex-1 w-full space-y-2.5 text-xs">
                <div *ngFor="let seg of anilloProductos" class="flex items-center justify-between gap-2 border-b border-gray-100 pb-1.5">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-3 h-3 shrink-0 rounded-xs" [style.background-color]="seg.color"></span>
                    <div class="truncate">
                      <p class="font-bold text-[#000000] truncate" [title]="seg.label">{{ seg.label }}</p>
                      <p class="text-[10px] text-[#6E6E6E]">{{ seg.sublabel }}</p>
                    </div>
                  </div>
                  <div class="text-right shrink-0">
                    <p class="font-black text-[#000000]">{{ seg.valor }} pzas</p>
                    <p class="text-[10px] font-bold text-[#8B5A2B]">{{ seg.porcentaje | number:'1.0-1' }}%</p>
                  </div>
                </div>
              </div>
            </div>

            <ng-template #sinVentasProd>
              <p class="text-xs text-[#6E6E6E] py-10 text-center">Aun no hay ventas registradas para graficar.</p>
            </ng-template>
          </div>

          <!-- GRAFICA DE BARRAS VERTICALES: INGRESOS POR CANAL -->
          <div class="bg-white border border-gray-200 p-5 shadow-sm">
            <div class="flex items-center justify-between border-b border-gray-200 pb-2 mb-5">
              <div>
                <h2 class="text-sm font-black uppercase tracking-wider">Ingresos por Canal de Venta</h2>
                <p class="text-[11px] text-[#6E6E6E]">Comparativa directa de facturacion</p>
              </div>
              <span class="text-[10px] font-bold uppercase px-2 py-1 bg-[#E9DCC9] text-[#000000]">Barras</span>
            </div>

            <div *ngIf="barrasCanales.length; else sinCanales" class="relative pt-4">
              <!-- Rejilla de fondo -->
              <div class="absolute inset-x-0 top-4 bottom-12 flex flex-col justify-between pointer-events-none">
                <div class="border-b border-dashed border-gray-200 w-full"></div>
                <div class="border-b border-dashed border-gray-200 w-full"></div>
                <div class="border-b border-dashed border-gray-200 w-full"></div>
                <div class="border-b border-gray-300 w-full"></div>
              </div>

              <!-- Columnas -->
              <div class="relative z-10 flex items-end justify-around gap-4 h-52 px-2">
                <div *ngFor="let b of barrasCanales" class="flex-1 max-w-[110px] flex flex-col items-center h-full justify-end">
                  <span class="text-[11px] font-black text-[#000000] mb-1">{{ b.valorTexto }}</span>
                  <div class="w-full h-36 flex items-end justify-center">
                    <div
                      class="w-12 sm:w-16 rounded-t-sm transition-all duration-500 hover:opacity-85 shadow-sm"
                      [style.height.%]="b.alturaPct"
                      [style.background-color]="b.color"
                      [title]="b.label + ': ' + b.valorTexto">
                    </div>
                  </div>
                  <p class="text-[11px] font-bold text-[#000000] mt-2 text-center leading-tight truncate w-full" [title]="b.label">
                    {{ b.label }}
                  </p>
                  <p class="text-[10px] text-[#6E6E6E]">{{ b.sublabel }}</p>
                </div>
              </div>
            </div>

            <ng-template #sinCanales>
              <p class="text-xs text-[#6E6E6E] py-10 text-center">Sin canales con ventas aun.</p>
            </ng-template>
          </div>
        </div>

        <!-- Banner alertas si existen -->
        <div *ngIf="resumen?.alertas_mp?.length" class="bg-red-50 border-l-4 border-red-700 p-4">
          <div class="flex items-center justify-between mb-2">
            <h2 class="text-xs font-black uppercase text-red-800">Insumos en Stock Minimo (Requieren Compra)</h2>
            <button type="button" (click)="cambiarVista('materias')" class="text-[11px] font-bold underline text-red-800 cursor-pointer">
              Ver almacen MP ->
            </button>
          </div>
          <div class="flex flex-wrap gap-2 text-xs">
            <span *ngFor="let a of resumen.alertas_mp" class="bg-white border border-red-300 px-3 py-1 font-semibold text-red-900">
              {{ a.nombre }}: {{ a.stock_actual }} / min {{ a.stock_minimo }} {{ a.unidad_medida }}
            </span>
          </div>
        </div>
      </div>

      <!-- ========================================================= -->
      <!-- VISTA 2: INGRESOS Y GANANCIAS                             -->
      <!-- ========================================================= -->
      <div *ngIf="resumen && vistaActiva === 'ingresos'" class="space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white border-l-4 border-[#000000] p-4 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Ingresos Brutos</p>
            <p class="text-2xl font-black mt-1">\${{ ingresosTotales | number:'1.2-2' }}</p>
            <p class="text-[11px] text-[#6E6E6E] mt-1">Total facturado en sistema</p>
          </div>
          <div class="bg-white border-l-4 border-red-700 p-4 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Costo MP Consumida</p>
            <p class="text-2xl font-black mt-1 text-red-700">\${{ costoMpConsumida | number:'1.2-2' }}</p>
            <p class="text-[11px] text-[#6E6E6E] mt-1">Insumos usados en produccion</p>
          </div>
          <div class="bg-white border-l-4 border-emerald-700 p-4 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Ganancia Bruta Est.</p>
            <p class="text-2xl font-black mt-1 text-emerald-800">\${{ gananciaEstimada | number:'1.2-2' }}</p>
            <p class="text-[11px] text-emerald-700 font-bold mt-1">Margen: {{ margenPorcentaje | number:'1.1-1' }}%</p>
          </div>
          <div class="bg-white border-l-4 border-[#8B5A2B] p-4 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Ticket Promedio</p>
            <p class="text-2xl font-black mt-1">\${{ ticketPromedio | number:'1.2-2' }}</p>
            <p class="text-[11px] text-[#6E6E6E] mt-1">{{ resumen.kpis.total_pedidos }} ordenes totales</p>
          </div>
        </div>

        <!-- ANILLO RENTABILIDAD + BARRAS MENUDEO VS MAYOREO -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Anillo Rentabilidad -->
          <div class="bg-white border border-gray-200 p-5 shadow-sm">
            <div class="flex items-center justify-between border-b pb-2 mb-5">
              <div>
                <h2 class="text-sm font-black uppercase tracking-wider">Estructura de Rentabilidad</h2>
                <p class="text-[11px] text-[#6E6E6E]">Ganancia neta estimada vs costo de insumos</p>
              </div>
              <span class="text-[10px] font-bold uppercase px-2 py-1 bg-emerald-100 text-emerald-900">Anillo</span>
            </div>

            <div class="flex flex-col sm:flex-row items-center gap-6">
              <div class="relative w-44 h-44 shrink-0">
                <svg viewBox="0 0 160 160" class="w-full h-full">
                  <circle cx="80" cy="80" r="60" fill="none" stroke="#F3F4F6" stroke-width="24"></circle>
                  <circle
                    *ngFor="let seg of anilloFinanzas"
                    cx="80" cy="80" r="60"
                    fill="none"
                    stroke-width="24"
                    [attr.stroke]="seg.color"
                    [attr.stroke-dasharray]="seg.dashArray"
                    [attr.stroke-dashoffset]="seg.dashOffset"
                    transform="rotate(-90 80 80)"
                    class="transition-all duration-500">
                  </circle>
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span class="text-[10px] font-bold uppercase text-[#6E6E6E]">Margen</span>
                  <span class="text-2xl font-black text-emerald-800">{{ margenPorcentaje | number:'1.0-0' }}%</span>
                  <span class="text-[10px] font-bold text-[#6E6E6E]">bruto</span>
                </div>
              </div>

              <div class="flex-1 w-full space-y-3 text-xs">
                <div *ngFor="let seg of anilloFinanzas" class="p-3 bg-gray-50 border-l-4" [style.border-color]="seg.color">
                  <div class="flex justify-between items-center">
                    <span class="font-bold text-[#000000]">{{ seg.label }}</span>
                    <span class="font-black text-sm">\${{ seg.valor | number:'1.2-2' }}</span>
                  </div>
                  <p class="text-[11px] text-[#6E6E6E] mt-0.5">{{ seg.porcentaje | number:'1.1-1' }}% del ingreso total</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Barras Menudeo vs Mayoreo -->
          <div class="bg-white border border-gray-200 p-5 shadow-sm">
            <div class="flex items-center justify-between border-b pb-2 mb-5">
              <div>
                <h2 class="text-sm font-black uppercase tracking-wider">Menudeo vs Mayoreo</h2>
                <p class="text-[11px] text-[#6E6E6E]">Facturacion acumulada por modalidad</p>
              </div>
              <span class="text-[10px] font-bold uppercase px-2 py-1 bg-[#E9DCC9] text-[#000000]">Barras</span>
            </div>

            <div class="relative pt-4">
              <div class="absolute inset-x-0 top-4 bottom-12 flex flex-col justify-between pointer-events-none">
                <div class="border-b border-dashed border-gray-200 w-full"></div>
                <div class="border-b border-dashed border-gray-200 w-full"></div>
                <div class="border-b border-gray-300 w-full"></div>
              </div>

              <div class="relative z-10 flex items-end justify-around gap-6 h-52 px-4">
                <div *ngFor="let b of barrasModalidad" class="flex-1 max-w-[140px] flex flex-col items-center h-full justify-end">
                  <span class="text-xs font-black text-[#000000] mb-1">{{ b.valorTexto }}</span>
                  <div class="w-full h-36 flex items-end justify-center">
                    <div
                      class="w-16 sm:w-20 rounded-t-sm transition-all duration-500 shadow-sm"
                      [style.height.%]="b.alturaPct"
                      [style.background-color]="b.color">
                    </div>
                  </div>
                  <p class="text-xs font-black text-[#000000] mt-2">{{ b.label }}</p>
                  <p class="text-[10px] text-[#6E6E6E]">{{ b.sublabel }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tabla ultimos pedidos -->
        <div class="bg-white border border-gray-200 p-5 shadow-sm overflow-x-auto">
          <h2 class="text-sm font-black uppercase tracking-wider border-b pb-2 mb-3">Ultimos Pedidos Registrados</h2>
          <table class="w-full text-xs">
            <thead>
              <tr class="bg-[#000000] text-[#F7F7F7] text-left">
                <th class="p-2">Folio</th>
                <th class="p-2">Cliente</th>
                <th class="p-2">Canal</th>
                <th class="p-2">Modalidad</th>
                <th class="p-2">Estado</th>
                <th class="p-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let v of ventas.slice(0, 8)" class="border-b">
                <td class="p-2 font-mono font-bold">{{ v.folio_nota }}</td>
                <td class="p-2 font-semibold">{{ v.cliente_nombre }}</td>
                <td class="p-2">{{ v.canal_venta }}</td>
                <td class="p-2">{{ v.tipo_precio }}</td>
                <td class="p-2">
                  <span [ngClass]="{
                    'bg-green-100 text-green-800': v.estado_entrega === 'Entregada',
                    'bg-red-100 text-red-800': v.estado_entrega === 'Cancelada',
                    'bg-yellow-100 text-yellow-800': v.estado_entrega !== 'Entregada' && v.estado_entrega !== 'Cancelada'
                  }" class="px-2 py-0.5 font-bold uppercase text-[10px]">
                    {{ v.estado_entrega || 'Pendiente' }}
                  </span>
                </td>
                <td class="p-2 text-right font-black">\${{ v.total | number:'1.2-2' }}</td>
              </tr>
              <tr *ngIf="!ventas.length">
                <td colspan="6" class="p-4 text-center text-[#6E6E6E]">No hay ventas registradas.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ========================================================= -->
      <!-- VISTA 3: MATERIAS PRIMAS Y MERMA                          -->
      <!-- ========================================================= -->
      <div *ngIf="resumen && vistaActiva === 'materias'" class="space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white border-l-4 border-[#000000] p-4 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Insumos Registrados</p>
            <p class="text-2xl font-black mt-1">{{ materias.length }}</p>
            <p class="text-[11px] text-[#6E6E6E] mt-1">Pieles, hilos, herrajes y empaque</p>
          </div>
          <div class="bg-white border-l-4 border-[#8B5A2B] p-4 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Valor Almacen MP</p>
            <p class="text-2xl font-black mt-1">\${{ valorInventarioMp | number:'1.2-2' }}</p>
            <p class="text-[11px] text-[#6E6E6E] mt-1">Capital invertido en insumos</p>
          </div>
          <div class="bg-white border-l-4 border-red-700 p-4 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Insumos en Alerta</p>
            <p class="text-2xl font-black mt-1 text-red-700">{{ materiasEnAlerta }}</p>
            <p class="text-[11px] text-[#6E6E6E] mt-1">En o por debajo del stock minimo</p>
          </div>
          <div class="bg-white border-l-4 border-[#C68B59] p-4 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Merma de Piel</p>
            <p class="text-2xl font-black mt-1">{{ resumen.kpis.merma_total_dm2 | number:'1.2-2' }} dm²</p>
            <p class="text-[11px] text-[#6E6E6E] mt-1">Sobrante util: {{ resumen.kpis.sobrante_total_dm2 | number:'1.2-2' }} dm²</p>
          </div>
        </div>

        <!-- ANILLO SALUD MP + BARRAS CAPITAL POR CATEGORIA -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Anillo Salud Almacen -->
          <div class="bg-white border border-gray-200 p-5 shadow-sm">
            <div class="flex items-center justify-between border-b pb-2 mb-5">
              <div>
                <h2 class="text-sm font-black uppercase tracking-wider">Salud del Almacen MP</h2>
                <p class="text-[11px] text-[#6E6E6E]">Proporcion de insumos optimos vs criticos</p>
              </div>
              <span class="text-[10px] font-bold uppercase px-2 py-1 bg-[#E9DCC9] text-[#000000]">Anillo</span>
            </div>

            <div class="flex flex-col sm:flex-row items-center gap-6">
              <div class="relative w-44 h-44 shrink-0">
                <svg viewBox="0 0 160 160" class="w-full h-full">
                  <circle cx="80" cy="80" r="60" fill="none" stroke="#F3F4F6" stroke-width="24"></circle>
                  <circle
                    *ngFor="let seg of anilloSaludMp"
                    cx="80" cy="80" r="60"
                    fill="none"
                    stroke-width="24"
                    [attr.stroke]="seg.color"
                    [attr.stroke-dasharray]="seg.dashArray"
                    [attr.stroke-dashoffset]="seg.dashOffset"
                    transform="rotate(-90 80 80)"
                    class="transition-all duration-500">
                  </circle>
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span class="text-[10px] font-bold uppercase text-[#6E6E6E]">Insumos</span>
                  <span class="text-2xl font-black text-[#000000]">{{ materias.length }}</span>
                  <span class="text-[10px] font-bold text-emerald-700">activos</span>
                </div>
              </div>

              <div class="flex-1 w-full space-y-3 text-xs">
                <div *ngFor="let seg of anilloSaludMp" class="p-3 bg-gray-50 border-l-4" [style.border-color]="seg.color">
                  <div class="flex justify-between items-center">
                    <span class="font-bold text-[#000000]">{{ seg.label }}</span>
                    <span class="font-black text-sm">{{ seg.valor }} insumos</span>
                  </div>
                  <p class="text-[11px] text-[#6E6E6E]">{{ seg.porcentaje | number:'1.0-1' }}% del almacen</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Barras Capital por Categoria de Insumo -->
          <div class="bg-white border border-gray-200 p-5 shadow-sm">
            <div class="flex items-center justify-between border-b pb-2 mb-5">
              <div>
                <h2 class="text-sm font-black uppercase tracking-wider">Capital Invertido por Categoria MP</h2>
                <p class="text-[11px] text-[#6E6E6E]">Valor economico en almacen segun tipo de material</p>
              </div>
              <span class="text-[10px] font-bold uppercase px-2 py-1 bg-[#E9DCC9] text-[#000000]">Barras</span>
            </div>

            <div *ngIf="barrasCategoriasMp.length" class="relative pt-4">
              <div class="absolute inset-x-0 top-4 bottom-12 flex flex-col justify-between pointer-events-none">
                <div class="border-b border-dashed border-gray-200 w-full"></div>
                <div class="border-b border-dashed border-gray-200 w-full"></div>
                <div class="border-b border-gray-300 w-full"></div>
              </div>

              <div class="relative z-10 flex items-end justify-around gap-2 h-52 px-1">
                <div *ngFor="let b of barrasCategoriasMp" class="flex-1 max-w-[85px] flex flex-col items-center h-full justify-end">
                  <span class="text-[10px] font-black text-[#000000] mb-1">{{ b.valorTexto }}</span>
                  <div class="w-full h-36 flex items-end justify-center">
                    <div
                      class="w-9 sm:w-12 rounded-t-sm transition-all duration-500 shadow-sm hover:opacity-85"
                      [style.height.%]="b.alturaPct"
                      [style.background-color]="b.color"
                      [title]="b.label + ': ' + b.valorTexto">
                    </div>
                  </div>
                  <p class="text-[10px] font-bold text-[#000000] mt-2 text-center truncate w-full" [title]="b.label">
                    {{ b.label }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Detalle con sub-filtros -->
        <div class="bg-white border border-gray-200 p-5 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b pb-3 mb-4">
            <h2 class="text-sm font-black uppercase tracking-wider">Detalle de Existencias por Insumo</h2>
            <div class="flex gap-2 text-xs">
              <button type="button" (click)="cambiarFiltroMp('todos')"
                [ngClass]="filtroMp === 'todos' ? 'bg-[#000000] text-white' : 'bg-gray-100 text-[#000000]'"
                class="px-3 py-1 font-bold uppercase cursor-pointer">
                Todos ({{ materias.length }})
              </button>
              <button type="button" (click)="cambiarFiltroMp('alerta')"
                [ngClass]="filtroMp === 'alerta' ? 'bg-red-700 text-white' : 'bg-gray-100 text-[#000000]'"
                class="px-3 py-1 font-bold uppercase cursor-pointer">
                Stock Bajo ({{ materiasEnAlerta }})
              </button>
              <button type="button" (click)="cambiarFiltroMp('optimo')"
                [ngClass]="filtroMp === 'optimo' ? 'bg-emerald-700 text-white' : 'bg-gray-100 text-[#000000]'"
                class="px-3 py-1 font-bold uppercase cursor-pointer">
                Optimo ({{ materias.length - materiasEnAlerta }})
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div *ngFor="let m of materiasFiltradas" class="border border-gray-200 p-3">
              <div class="flex justify-between items-start text-xs mb-1.5 gap-2">
                <div>
                  <p class="font-bold text-[#000000]">{{ m.nombre }}</p>
                  <p class="text-[11px] text-[#6E6E6E]">
                    {{ m.categoria || 'Insumo' }} · Costo: \${{ (m.costo_unitario || 0) | number:'1.2-2' }} / {{ m.unidad_medida }}
                  </p>
                </div>
                <span [ngClass]="esStockBajo(m) ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'"
                  class="px-2 py-0.5 text-[10px] font-bold uppercase whitespace-nowrap">
                  {{ esStockBajo(m) ? 'Reabastecer' : 'Optimo' }}
                </span>
              </div>
              <div class="w-full h-2.5 bg-gray-100 overflow-hidden mb-1">
                <div class="h-full transition-all duration-300"
                  [ngClass]="esStockBajo(m) ? 'bg-red-600' : 'bg-emerald-600'"
                  [style.width.%]="barraSaludMp(m)">
                </div>
              </div>
              <div class="flex justify-between text-[11px] text-[#6E6E6E]">
                <span>Actual: <strong class="text-[#000000]">{{ m.stock_actual }} {{ m.unidad_medida }}</strong></span>
                <span>Minimo: {{ m.stock_minimo }} {{ m.unidad_medida }}</span>
              </div>
            </div>
          </div>

          <p *ngIf="!materiasFiltradas.length" class="text-xs text-[#6E6E6E] py-6 text-center">
            No hay insumos en esta categoria de filtro.
          </p>
        </div>
      </div>

      <!-- ========================================================= -->
      <!-- VISTA 4: INVENTARIO DE PRODUCTOS TERMINADOS               -->
      <!-- ========================================================= -->
      <div *ngIf="resumen && vistaActiva === 'productos'" class="space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-white border-l-4 border-[#000000] p-4 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Modelos en Catalogo</p>
            <p class="text-2xl font-black mt-1">{{ productosCatalogo.length }}</p>
            <p class="text-[11px] text-[#6E6E6E] mt-1">Activos para venta en tienda</p>
          </div>
          <div class="bg-white border-l-4 border-[#8B5A2B] p-4 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Piezas Listas para Venta</p>
            <p class="text-2xl font-black mt-1">{{ totalStockProductos }}</p>
            <p class="text-[11px] text-[#6E6E6E] mt-1">Unidades en producto terminado</p>
          </div>
          <div class="bg-white border-l-4 border-emerald-700 p-4 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Valor Potencial de Venta</p>
            <p class="text-2xl font-black mt-1 text-emerald-800">\${{ valorStockProductos | number:'1.2-2' }}</p>
            <p class="text-[11px] text-[#6E6E6E] mt-1">Calculado a precio menudeo</p>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- ANILLO: VALOR DE INVENTARIO POR CATEGORIA -->
          <div class="bg-white border border-gray-200 p-5 shadow-sm">
            <div class="flex items-center justify-between border-b pb-2 mb-5">
              <div>
                <h2 class="text-sm font-black uppercase tracking-wider">Valor de Stock por Categoria</h2>
                <p class="text-[11px] text-[#6E6E6E]">Distribucion economica del catalogo listo</p>
              </div>
              <span class="text-[10px] font-bold uppercase px-2 py-1 bg-[#E9DCC9] text-[#000000]">Anillo</span>
            </div>

            <div *ngIf="anilloCategoriasProd.length" class="flex flex-col sm:flex-row items-center gap-6">
              <div class="relative w-44 h-44 shrink-0">
                <svg viewBox="0 0 160 160" class="w-full h-full">
                  <circle cx="80" cy="80" r="60" fill="none" stroke="#F3F4F6" stroke-width="24"></circle>
                  <circle
                    *ngFor="let seg of anilloCategoriasProd"
                    cx="80" cy="80" r="60"
                    fill="none"
                    stroke-width="24"
                    [attr.stroke]="seg.color"
                    [attr.stroke-dasharray]="seg.dashArray"
                    [attr.stroke-dashoffset]="seg.dashOffset"
                    transform="rotate(-90 80 80)"
                    class="transition-all duration-500">
                  </circle>
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span class="text-[10px] font-bold uppercase text-[#6E6E6E]">Total</span>
                  <span class="text-lg font-black text-[#000000]">\${{ (valorStockProductos / 1000) | number:'1.1-1' }}k</span>
                  <span class="text-[10px] font-bold text-[#8B5A2B]">en stock</span>
                </div>
              </div>

              <div class="flex-1 w-full space-y-2 text-xs">
                <div *ngFor="let seg of anilloCategoriasProd" class="flex items-center justify-between gap-2 border-b border-gray-100 pb-1.5">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-3 h-3 shrink-0" [style.background-color]="seg.color"></span>
                    <span class="font-bold text-[#000000] truncate">{{ seg.label }}</span>
                  </div>
                  <div class="text-right shrink-0">
                    <span class="font-black">\${{ seg.valor | number:'1.0-0' }}</span>
                    <span class="text-[10px] text-[#8B5A2B] font-bold ml-1">({{ seg.porcentaje | number:'1.0-0' }}%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- BARRAS VERTICALES: STOCK POR MODELO -->
          <div class="bg-white border border-gray-200 p-5 shadow-sm">
            <div class="flex items-center justify-between border-b pb-2 mb-5">
              <div>
                <h2 class="text-sm font-black uppercase tracking-wider">Unidades Disponibles por Producto</h2>
                <p class="text-[11px] text-[#6E6E6E]">Semaforo de existencia en almacen terminado</p>
              </div>
              <span class="text-[10px] font-bold uppercase px-2 py-1 bg-[#E9DCC9] text-[#000000]">Barras</span>
            </div>

            <div *ngIf="barrasStockProductos.length" class="relative pt-4">
              <div class="absolute inset-x-0 top-4 bottom-12 flex flex-col justify-between pointer-events-none">
                <div class="border-b border-dashed border-gray-200 w-full"></div>
                <div class="border-b border-dashed border-gray-200 w-full"></div>
                <div class="border-b border-gray-300 w-full"></div>
              </div>

              <div class="relative z-10 flex items-end justify-around gap-2 h-52 px-1">
                <div *ngFor="let b of barrasStockProductos" class="flex-1 max-w-[85px] flex flex-col items-center h-full justify-end">
                  <span class="text-[11px] font-black text-[#000000] mb-1">{{ b.valorTexto }}</span>
                  <div class="w-full h-36 flex items-end justify-center">
                    <div
                      class="w-9 sm:w-12 rounded-t-sm transition-all duration-500 shadow-sm hover:opacity-85"
                      [style.height.%]="b.alturaPct"
                      [style.background-color]="b.color"
                      [title]="b.sublabel + ': ' + b.valorTexto">
                    </div>
                  </div>
                  <p class="text-[10px] font-mono font-bold text-[#000000] mt-2 text-center truncate w-full" [title]="b.sublabel">
                    {{ b.label }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private readonly CIRCUNFERENCIA = 2 * Math.PI * 60; // r = 60 -> 376.99
  private readonly PALETA = ['#000000', '#8B5A2B', '#C68B59', '#047857', '#B45309', '#4B5563', '#991B1B'];

  resumen: any = null;
  materias: any[] = [];
  ventas: any[] = [];
  productosCatalogo: any[] = [];

  vistaActiva: VistaDashboard = 'general';
  filtroMp: FiltroMp = 'todos';
  cargando = false;
  ultimaActualizacion = '';

  constructor(private api: FalcoApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargar();
  }

  cambiarVista(vista: VistaDashboard): void {
    this.vistaActiva = vista;
    this.cdr.detectChanges();
  }

  cambiarFiltroMp(filtro: FiltroMp): void {
    this.filtroMp = filtro;
    this.cdr.detectChanges();
  }

  cargar(): void {
    this.cargando = true;
    this.cdr.detectChanges();

    this.api.getDashboardResumen().subscribe({
      next: (d) => {
        this.resumen = d;
        this.cargando = false;
        this.ultimaActualizacion = new Date().toLocaleTimeString();
        this.cdr.detectChanges();
      },
      error: () => {
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });

    this.api.getMateriasPrimas().subscribe({
      next: (m) => {
        this.materias = m || [];
        this.cdr.detectChanges();
      }
    });

    this.api.getVentas().subscribe({
      next: (v) => {
        this.ventas = v || [];
        this.cdr.detectChanges();
      }
    });

    this.api.getCatalogoPublico().subscribe({
      next: (p) => {
        this.productosCatalogo = p || [];
        this.cdr.detectChanges();
      }
    });
  }

  // ---- Helper generador de anillos SVG ----
  private construirAnillo(items: { label: string; sublabel?: string; valor: number; color?: string }[]): SegmentoAnillo[] {
    const validos = items.filter(i => i.valor > 0);
    const total = validos.reduce((acc, i) => acc + i.valor, 0);
    if (total <= 0) return [];

    let acumulado = 0;
    return validos.map((item, idx) => {
      const fraccion = item.valor / total;
      const longitud = fraccion * this.CIRCUNFERENCIA;
      const offset = -(acumulado * this.CIRCUNFERENCIA);
      acumulado += fraccion;
      return {
        label: item.label,
        sublabel: item.sublabel,
        valor: item.valor,
        porcentaje: fraccion * 100,
        color: item.color || this.PALETA[idx % this.PALETA.length],
        dashArray: `${longitud.toFixed(2)} ${this.CIRCUNFERENCIA.toFixed(2)}`,
        dashOffset: `${offset.toFixed(2)}`
      };
    });
  }

  // ---- Calculos financieros ----
  get ingresosTotales(): number {
    return Number(this.resumen?.kpis?.ingresos_totales || 0);
  }

  get costoMpConsumida(): number {
    return Number(this.resumen?.kpis?.costo_materia_prima_consumida || 0);
  }

  get gananciaEstimada(): number {
    return Math.max(0, this.ingresosTotales - this.costoMpConsumida);
  }

  get margenPorcentaje(): number {
    if (this.ingresosTotales <= 0) return 0;
    return Math.min(100, Math.max(0, (this.gananciaEstimada / this.ingresosTotales) * 100));
  }

  get ticketPromedio(): number {
    const pedidos = Number(this.resumen?.kpis?.total_pedidos || 0);
    return pedidos > 0 ? this.ingresosTotales / pedidos : 0;
  }

  // ---- GRAFICAS VISTA 1: GENERAL ----
  get anilloProductos(): SegmentoAnillo[] {
    const lista = this.resumen?.productos_mas_vendidos || [];
    return this.construirAnillo(
      lista.map((p: any) => ({
        label: p.nombre,
        sublabel: `Ingresos: $${Number(p.ingresos || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        valor: Number(p.unidades_vendidas || 0)
      }))
    );
  }

  get barrasCanales(): BarraVertical[] {
    const lista = this.resumen?.ventas_por_canal || [];
    const max = Math.max(...lista.map((c: any) => Number(c.ingresos || 0)), 1);
    return lista.map((c: any, idx: number) => {
      const val = Number(c.ingresos || 0);
      return {
        label: c.canal_venta,
        sublabel: `${c.pedidos} pedidos`,
        valor: val,
        valorTexto: `$${val.toLocaleString('es-MX', { maximumFractionDigits: 0 })}`,
        alturaPct: Math.max(val > 0 ? 10 : 0, (val / max) * 100),
        color: this.PALETA[idx % this.PALETA.length]
      };
    });
  }

  // ---- GRAFICAS VISTA 2: INGRESOS Y GANANCIAS ----
  get anilloFinanzas(): SegmentoAnillo[] {
    return this.construirAnillo([
      { label: 'Ganancia Bruta Estimada', valor: this.gananciaEstimada, color: '#047857' },
      { label: 'Costo Materia Prima', valor: this.costoMpConsumida, color: '#8B5A2B' }
    ]);
  }

  get totalMenudeo(): number {
    return this.ventas
      .filter(v => v.tipo_precio !== 'Mayoreo' && v.estado_entrega !== 'Cancelada')
      .reduce((acc, v) => acc + Number(v.total || 0), 0);
  }

  get conteoMenudeo(): number {
    return this.ventas.filter(v => v.tipo_precio !== 'Mayoreo' && v.estado_entrega !== 'Cancelada').length;
  }

  get totalMayoreo(): number {
    return this.ventas
      .filter(v => v.tipo_precio === 'Mayoreo' && v.estado_entrega !== 'Cancelada')
      .reduce((acc, v) => acc + Number(v.total || 0), 0);
  }

  get conteoMayoreo(): number {
    return this.ventas.filter(v => v.tipo_precio === 'Mayoreo' && v.estado_entrega !== 'Cancelada').length;
  }

  get barrasModalidad(): BarraVertical[] {
    const max = Math.max(this.totalMenudeo, this.totalMayoreo, 1);
    return [
      {
        label: 'Menudeo',
        sublabel: `${this.conteoMenudeo} ventas`,
        valor: this.totalMenudeo,
        valorTexto: `$${this.totalMenudeo.toLocaleString('es-MX', { maximumFractionDigits: 0 })}`,
        alturaPct: Math.max(this.totalMenudeo > 0 ? 10 : 0, (this.totalMenudeo / max) * 100),
        color: '#000000'
      },
      {
        label: 'Mayoreo',
        sublabel: `${this.conteoMayoreo} ventas`,
        valor: this.totalMayoreo,
        valorTexto: `$${this.totalMayoreo.toLocaleString('es-MX', { maximumFractionDigits: 0 })}`,
        alturaPct: Math.max(this.totalMayoreo > 0 ? 10 : 0, (this.totalMayoreo / max) * 100),
        color: '#8B5A2B'
      }
    ];
  }

  // ---- GRAFICAS VISTA 3: MATERIAS PRIMAS ----
  esStockBajo(m: any): boolean {
    return Number(m.stock_actual || 0) <= Number(m.stock_minimo || 0);
  }

  get materiasEnAlerta(): number {
    return this.materias.filter(m => this.esStockBajo(m)).length;
  }

  get valorInventarioMp(): number {
    return this.materias.reduce((acc, m) => {
      return acc + Number(m.stock_actual || 0) * Number(m.costo_unitario || 0);
    }, 0);
  }

  get materiasFiltradas(): any[] {
    if (this.filtroMp === 'alerta') return this.materias.filter(m => this.esStockBajo(m));
    if (this.filtroMp === 'optimo') return this.materias.filter(m => !this.esStockBajo(m));
    return this.materias;
  }

  get anilloSaludMp(): SegmentoAnillo[] {
    const optimos = Math.max(0, this.materias.length - this.materiasEnAlerta);
    return this.construirAnillo([
      { label: 'Stock Optimo', valor: optimos, color: '#047857' },
      { label: 'Requiere Reabastecer', valor: this.materiasEnAlerta, color: '#B91C1C' }
    ]);
  }

  get barrasCategoriasMp(): BarraVertical[] {
    const mapa = new Map<string, number>();
    for (const m of this.materias) {
      const cat = m.categoria || 'Otros';
      const val = Number(m.stock_actual || 0) * Number(m.costo_unitario || 0);
      mapa.set(cat, (mapa.get(cat) || 0) + val);
    }
    const entradas = Array.from(mapa.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const max = Math.max(...entradas.map(e => e[1]), 1);
    return entradas.map(([cat, val], idx) => ({
      label: cat,
      valor: val,
      valorTexto: `$${val.toLocaleString('es-MX', { maximumFractionDigits: 0 })}`,
      alturaPct: Math.max(val > 0 ? 10 : 0, (val / max) * 100),
      color: this.PALETA[idx % this.PALETA.length]
    }));
  }

  barraSaludMp(m: any): number {
    const actual = Number(m.stock_actual || 0);
    const min = Math.max(Number(m.stock_minimo || 1), 1);
    return Math.min(100, Math.max(4, (actual / (min * 3)) * 100));
  }

  // ---- GRAFICAS VISTA 4: PRODUCTOS TERMINADOS ----
  get totalStockProductos(): number {
    return this.productosCatalogo.reduce((acc, p) => acc + Number(p.stock_disponible || 0), 0);
  }

  get valorStockProductos(): number {
    return this.productosCatalogo.reduce((acc, p) => {
      return acc + Number(p.stock_disponible || 0) * Number(p.precio_menudeo || 0);
    }, 0);
  }

  get anilloCategoriasProd(): SegmentoAnillo[] {
    const mapa = new Map<string, number>();
    for (const p of this.productosCatalogo) {
      const cat = p.categoria || 'General';
      const val = Number(p.stock_disponible || 0) * Number(p.precio_menudeo || 0);
      mapa.set(cat, (mapa.get(cat) || 0) + val);
    }
    const entradas = Array.from(mapa.entries()).sort((a, b) => b[1] - a[1]);
    return this.construirAnillo(entradas.map(([label, valor]) => ({ label, valor })));
  }

  get barrasStockProductos(): BarraVertical[] {
    const lista = this.productosCatalogo.slice(0, 7);
    const max = Math.max(...lista.map(p => Number(p.stock_disponible || 0)), 1);
    return lista.map(p => {
      const stock = Number(p.stock_disponible || 0);
      const color = stock === 0 ? '#B91C1C' : (stock <= 3 ? '#D97706' : '#000000');
      return {
        label: p.codigo,
        sublabel: p.nombre,
        valor: stock,
        valorTexto: `${stock} pzas`,
        alturaPct: Math.max(stock > 0 ? 10 : 3, (stock / max) * 100),
        color
      };
    });
  }
}