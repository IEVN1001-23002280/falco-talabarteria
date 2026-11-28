import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FalcoApiService } from '../../services/falco-api.service';

type FiltroPedido = 'todos' | 'activos' | 'entregados' | 'cancelados';

@Component({
  selector: 'app-mis-pedidos',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-6 pb-8">
      <!-- Banner Superior -->
      <section class="rounded-xl bg-[#0D0D0D] text-[#F7F7F7] border-b-4 border-[#8B5A2B] p-6 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-[0.22em] text-[#C68B59]">Area de Cliente · FALCO</p>
          <h1 class="text-2xl sm:text-3xl font-black uppercase tracking-wider mt-1">Mis Pedidos</h1>
          <p class="text-xs text-[#E9DCC9]/90 mt-1">
            Sigue en tiempo real el avance de tus compras, pedidos personalizados, anticipos y sucursal de recoleccion.
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" (click)="cargar()"
            class="px-3.5 py-2 rounded-lg border border-[#8B5A2B] text-xs font-bold uppercase text-[#E9DCC9] hover:bg-[#8B5A2B] hover:text-white transition cursor-pointer">
            Actualizar
          </button>
          <a routerLink="/utl/tienda"
            class="px-4 py-2 rounded-lg bg-[#8B5A2B] hover:bg-[#C68B59] text-white text-xs font-bold uppercase transition">
            Seguir comprando
          </a>
        </div>
      </section>

      <!-- Tarjetas de Resumen Rapido -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Total de Pedidos</p>
          <p class="text-2xl font-black text-[#0D0D0D] mt-1">{{ pedidos.length }}</p>
          <p class="text-[11px] text-[#8B5A2B] font-semibold mt-0.5">{{ pedidosActivos }} activos / en proceso</p>
        </div>
        <div class="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Pedidos Entregados</p>
          <p class="text-2xl font-black text-emerald-700 mt-1">{{ pedidosEntregados }}</p>
          <p class="text-[11px] text-[#6E6E6E] mt-0.5">Completados satisfactoriamente</p>
        </div>
        <div class="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p class="text-[11px] font-bold uppercase text-[#6E6E6E]">Inversion Acumulada</p>
          <p class="text-2xl font-black text-[#0D0D0D] mt-1">\${{ totalGastado | number:'1.2-2' }}</p>
          <p class="text-[11px] text-[#6E6E6E] mt-0.5">En compras activas y entregadas</p>
        </div>
      </div>

      <!-- Filtros por Estado -->
      <div class="flex flex-wrap gap-2 text-xs">
        <button type="button" (click)="cambiarFiltro('todos')"
          [ngClass]="filtro === 'todos' ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]' : 'bg-white text-[#0D0D0D] border-gray-300 hover:border-[#8B5A2B]'"
          class="px-4 py-1.5 rounded-full font-bold uppercase border transition cursor-pointer">
          Todos ({{ pedidos.length }})
        </button>
        <button type="button" (click)="cambiarFiltro('activos')"
          [ngClass]="filtro === 'activos' ? 'bg-[#8B5A2B] text-white border-[#8B5A2B]' : 'bg-white text-[#0D0D0D] border-gray-300 hover:border-[#8B5A2B]'"
          class="px-4 py-1.5 rounded-full font-bold uppercase border transition cursor-pointer">
          En proceso ({{ pedidosActivos }})
        </button>
        <button type="button" (click)="cambiarFiltro('entregados')"
          [ngClass]="filtro === 'entregados' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-[#0D0D0D] border-gray-300 hover:border-emerald-700'"
          class="px-4 py-1.5 rounded-full font-bold uppercase border transition cursor-pointer">
          Entregados ({{ pedidosEntregados }})
        </button>
        <button type="button" (click)="cambiarFiltro('cancelados')"
          [ngClass]="filtro === 'cancelados' ? 'bg-red-700 text-white border-red-700' : 'bg-white text-[#0D0D0D] border-gray-300 hover:border-red-700'"
          class="px-4 py-1.5 rounded-full font-bold uppercase border transition cursor-pointer">
          Cancelados ({{ pedidosCancelados }})
        </button>
      </div>

      <!-- Lista de Tarjetas de Pedido -->
      <div *ngIf="pedidosFiltrados.length" class="space-y-4">
        <article *ngFor="let p of pedidosFiltrados"
          class="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition overflow-hidden">
          <!-- Cabecera -->
          <div class="bg-[#FAF8F5] border-b border-gray-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2.5">
              <span class="font-mono text-xs font-black bg-[#0D0D0D] text-[#E9DCC9] px-2.5 py-1 rounded">
                {{ p.folio_nota }}
              </span>
              <span *ngIf="p.es_personalizado == 1"
                class="px-2.5 py-0.5 rounded bg-[#8B5A2B] text-white text-[10px] font-black uppercase">
                Pedido Personalizado
              </span>
              <span class="text-xs font-semibold text-[#6E6E6E]">
                {{ p.tipo_precio }} · {{ p.canal_venta }}
              </span>
            </div>

            <div class="flex items-center gap-3">
              <span
                [ngClass]="{
                  'bg-emerald-100 text-emerald-800 border-emerald-200': esEntregado(p),
                  'bg-red-100 text-red-800 border-red-200': esCancelado(p),
                  'bg-blue-100 text-blue-800 border-blue-200': esEnProceso(p),
                  'bg-amber-100 text-amber-900 border-amber-200': !esEntregado(p) && !esCancelado(p) && !esEnProceso(p)
                }"
                class="px-3 py-1 rounded-full text-[11px] font-black uppercase border">
                {{ p.estado_entrega || 'Pendiente' }}
              </span>
              <span class="text-lg font-black text-[#0D0D0D]">\${{ p.total | number:'1.2-2' }}</span>
            </div>
          </div>

          <!-- Cuerpo -->
          <div class="p-5 space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div class="bg-[#FAF8F5]/70 rounded-lg p-3.5 border border-gray-100">
                <p class="text-[10px] font-extrabold uppercase tracking-wider text-[#8B5A2B] mb-1">Productos incluidos</p>
                <p class="text-sm font-bold text-[#0D0D0D] leading-snug">
                  {{ p.productos_detalle || 'Detalle de productos no disponible' }}
                </p>
                <p *ngIf="p.notas_personalizacion" class="text-[11px] text-[#6E6E6E] italic mt-1.5">
                  Personalizacion: "{{ p.notas_personalizacion }}"
                </p>
              </div>

              <div class="bg-[#FAF8F5]/70 rounded-lg p-3.5 border border-gray-100">
                <p class="text-[10px] font-extrabold uppercase tracking-wider text-[#8B5A2B] mb-1">Recoleccion en Sucursal</p>
                <p class="text-xs font-bold text-[#0D0D0D]">
                  {{ p.sucursal_recoleccion || p.guia_envio || 'Taller Matriz Zona Piel' }}
                </p>
                <p *ngIf="p.datos_comprador" class="text-[11px] text-[#6E6E6E] mt-1">
                  Recoge: {{ p.datos_comprador }}
                </p>
              </div>

              <div class="bg-[#FAF8F5]/70 rounded-lg p-3.5 border border-gray-100 space-y-1">
                <p class="text-[10px] font-extrabold uppercase tracking-wider text-[#8B5A2B]">Resumen de Pago</p>
                <p class="text-[11px] text-[#6E6E6E]">{{ p.metodo_pago || 'Pago al recoger' }}</p>
                <p class="text-xs font-bold text-emerald-700">
                  Pagado / Anticipo: \${{ (p.anticipo_monto || 0) | number:'1.2-2' }}
                </p>
                <p *ngIf="(p.saldo_pendiente || 0) > 0 && !esCancelado(p)" class="text-xs font-black text-[#8B5A2B]">
                  Resta al recoger: \${{ p.saldo_pendiente | number:'1.2-2' }}
                </p>
                <p *ngIf="(p.saldo_pendiente || 0) <= 0 && !esCancelado(p)" class="text-[11px] font-bold text-emerald-800">
                  Liquidado al 100%
                </p>
              </div>
            </div>

            <!-- Barra de progreso estilo Mercado Libre -->
            <div *ngIf="!esCancelado(p)" class="pt-1">
              <div class="grid grid-cols-3 gap-2 text-[11px] font-bold">
                <div class="flex items-center gap-2">
                  <span class="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">✓</span>
                  <span class="text-[#0D0D0D]">Pedido recibido</span>
                </div>

                <div class="flex items-center gap-2">
                  <span class="w-5 h-5 rounded-full flex items-center justify-center text-[10px]"
                    [ngClass]="pasoActual(p) >= 2 ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-500'">
                    {{ pasoActual(p) >= 2 ? '✓' : '2' }}
                  </span>
                  <span [ngClass]="pasoActual(p) >= 2 ? 'text-[#0D0D0D]' : 'text-gray-400'">
                    {{ p.es_personalizado == 1 ? 'En proceso (Taller)' : 'En proceso' }}
                  </span>
                </div>

                <div class="flex items-center gap-2">
                  <span class="w-5 h-5 rounded-full flex items-center justify-center text-[10px]"
                    [ngClass]="pasoActual(p) >= 3 ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-500'">
                    {{ pasoActual(p) >= 3 ? '✓' : '3' }}
                  </span>
                  <span [ngClass]="pasoActual(p) >= 3 ? 'text-emerald-700' : 'text-gray-400'">Entregado</span>
                </div>
              </div>

              <div class="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-2">
                <div class="h-full transition-all duration-300"
                  [ngClass]="pasoActual(p) >= 3 ? 'bg-emerald-600' : (pasoActual(p) === 2 ? 'bg-blue-600' : 'bg-[#8B5A2B]')"
                  [style.width.%]="pasoActual(p) === 3 ? 100 : (pasoActual(p) === 2 ? 66 : 33)">
                </div>
              </div>
            </div>

            <!-- Motivo de cancelacion si fue cancelado -->
            <div *ngIf="esCancelado(p)" class="text-xs font-semibold text-red-800 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              <p class="font-black uppercase text-[10px] text-red-700 mb-0.5">Pedido cancelado</p>
              <p>{{ p.motivo_cancelacion || 'Este pedido fue cancelado por administracion. Contacta al taller FALCO para mas informacion.' }}</p>
            </div>
          </div>
        </article>
      </div>

      <!-- Estado vacio -->
      <div *ngIf="!pedidosFiltrados.length" class="bg-white rounded-xl border border-gray-200 p-12 text-center space-y-3 shadow-sm">
        <h2 class="text-base font-black text-[#0D0D0D]">
          {{ pedidos.length ? 'No hay pedidos en esta categoria' : 'Aun no tienes pedidos registrados' }}
        </h2>
        <p class="text-xs text-[#6E6E6E] max-w-sm mx-auto">
          {{ pedidos.length ? 'Prueba seleccionando otro filtro arriba.' : 'Explora nuestro catalogo artesanal en piel y realiza tu primera compra.' }}
        </p>
        <a routerLink="/utl/tienda"
          class="inline-block mt-2 px-5 py-2.5 rounded-lg bg-[#0D0D0D] hover:bg-[#8B5A2B] text-white text-xs font-bold uppercase transition">
          Ir a la tienda
        </a>
      </div>
    </div>
  `
})
export class MisPedidosComponent implements OnInit {
  pedidos: any[] = [];
  filtro: FiltroPedido = 'todos';

  constructor(private api: FalcoApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    const ses = this.api.getSesion();
    if (ses) {
      this.api.getMisPedidos(ses.id_usuario).subscribe({
        next: (d) => {
          this.pedidos = d || [];
          this.cdr.detectChanges();
        }
      });
    }
  }

  cambiarFiltro(f: FiltroPedido): void {
    this.filtro = f;
    this.cdr.detectChanges();
  }

  esEntregado(p: any): boolean {
    return p.estado_entrega === 'Entregada' || p.estado_entrega === 'Entregado';
  }

  esCancelado(p: any): boolean {
    return p.estado_entrega === 'Cancelada' || p.estado_entrega === 'Cancelado';
  }

  esEnProceso(p: any): boolean {
    return p.estado_entrega === 'En proceso' || p.estado_entrega === 'En preparacion';
  }

  pasoActual(p: any): number {
    if (this.esEntregado(p)) return 3;
    if (this.esEnProceso(p)) return 2;
    return 1;
  }

  get pedidosActivos(): number {
    return this.pedidos.filter(p => !this.esEntregado(p) && !this.esCancelado(p)).length;
  }

  get pedidosEntregados(): number {
    return this.pedidos.filter(p => this.esEntregado(p)).length;
  }

  get pedidosCancelados(): number {
    return this.pedidos.filter(p => this.esCancelado(p)).length;
  }

  get totalGastado(): number {
    return this.pedidos
      .filter(p => !this.esCancelado(p))
      .reduce((acc, p) => acc + Number(p.total || 0), 0);
  }

  get pedidosFiltrados(): any[] {
    if (this.filtro === 'activos') return this.pedidos.filter(p => !this.esEntregado(p) && !this.esCancelado(p));
    if (this.filtro === 'entregados') return this.pedidos.filter(p => this.esEntregado(p));
    if (this.filtro === 'cancelados') return this.pedidos.filter(p => this.esCancelado(p));
    return this.pedidos;
  }
}