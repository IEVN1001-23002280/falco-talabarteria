import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FalcoApiService } from '../../services/falco-api.service';

@Component({
  selector: 'app-calidad',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="border-b-2 border-[#8B5A2B] pb-3">
        <h1 class="text-2xl font-black uppercase tracking-wider">Control de Calidad</h1>
        <p class="text-xs text-[#6E6E6E]">
          Al aprobar unidades de almacen pasan a Producto Terminado; los pedidos personalizados pasan directo a entrega en Ventas.
        </p>
      </div>

      <!-- Registrar Inspeccion -->
      <div class="bg-white border border-gray-200 p-5 shadow-sm space-y-4">
        <h2 class="text-sm font-black uppercase">Registrar Inspeccion de Lote</h2>

        <div *ngIf="!ordenesPendientes.length"
          class="bg-[#E9DCC9]/70 border-l-4 border-[#8B5A2B] p-4 text-xs font-bold text-[#0D0D0D]">
          Todas las ordenes de produccion ya fueron inspeccionadas. Crea una nueva orden en el modulo de Produccion para habilitar otro lote.
        </div>

        <form *ngIf="ordenesPendientes.length" (ngSubmit)="registrar()" class="space-y-3 text-xs">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div class="md:col-span-2">
              <label class="block text-[10px] font-bold uppercase text-[#6E6E6E] mb-1">Orden / Lote Pendiente *</label>
              <select [(ngModel)]="form.id_orden" (ngModelChange)="alCambiarOrden()" name="id_orden"
                class="w-full border border-gray-300 p-2 bg-white">
                <option *ngFor="let o of ordenesPendientes" [value]="o.id_orden">
                  {{ o.folio }} - {{ o.producto_nombre }} ({{ o.cantidad_producir }} pzas){{ o.id_venta ? ' [Pedido]' : '' }}
                </option>
              </select>
            </div>

            <div>
              <label class="block text-[10px] font-bold uppercase text-[#6E6E6E] mb-1">Piezas Inspeccionadas *</label>
              <input [(ngModel)]="form.cantidad_inspeccionada" name="cantidad_inspeccionada" type="number" min="1" required
                class="w-full border border-gray-300 p-2" />
            </div>

            <div>
              <label class="block text-[10px] font-bold uppercase text-[#6E6E6E] mb-1">
                {{ ordenSeleccionada?.id_venta ? 'Aprobadas (Para Entrega) *' : 'Aprobadas (Suben a Stock) *' }}
              </label>
              <input [(ngModel)]="form.cantidad_aprobada" name="cantidad_aprobada" type="number" min="0" [max]="form.cantidad_inspeccionada" required
                class="w-full border border-gray-300 p-2" />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div class="md:col-span-3">
              <label class="block text-[10px] font-bold uppercase text-[#6E6E6E] mb-1">Observaciones de costura, cantos o herrajes</label>
              <input [(ngModel)]="form.observaciones" name="observaciones"
                placeholder="Ej. Lote sin defectos o 1 pieza con detalle en costura"
                class="w-full border border-gray-300 p-2" />
            </div>

            <button type="submit"
              class="bg-[#000000] hover:bg-[#8B5A2B] text-[#F7F7F7] font-bold uppercase py-2.5 px-4 cursor-pointer transition">
              {{ ordenSeleccionada?.id_venta ? 'Aprobar para Entrega' : 'Aprobar y Enviar a PT' }}
            </button>
          </div>

          <p class="text-[11px] text-[#6E6E6E]">
            Resumen rapido:
            <span class="font-bold text-emerald-700">{{ form.cantidad_aprobada || 0 }} aprobadas</span> ·
            <span class="font-bold text-red-700">{{ rechazadasCalc }} rechazadas</span>
          </p>
        </form>

        <div *ngIf="msg"
          [ngClass]="esError ? 'bg-red-50 border-red-700 text-red-900' : 'bg-emerald-50 border-emerald-700 text-emerald-900'"
          class="p-3 border-l-4 text-xs font-bold">
          {{ msg }}
        </div>
      </div>

      <!-- Historial de Inspecciones -->
      <div class="bg-white border border-gray-200 p-5 shadow-sm overflow-x-auto">
        <h2 class="text-sm font-black uppercase mb-3">Historial de Inspecciones</h2>
        <table class="w-full text-xs">
          <thead>
            <tr class="bg-[#000000] text-[#F7F7F7] text-left">
              <th class="p-2.5">Lote</th>
              <th class="p-2.5">Orden</th>
              <th class="p-2.5">Producto</th>
              <th class="p-2.5 text-right">Aprobadas</th>
              <th class="p-2.5 text-right">Rechazadas</th>
              <th class="p-2.5">Resultado</th>
              <th class="p-2.5 text-right">Siguiente fase</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let i of inspecciones" class="border-b hover:bg-[#FAF8F5]/60">
              <td class="p-2.5 font-mono font-bold">{{ i.folio_lote }}</td>
              <td class="p-2.5 font-mono">{{ i.folio_orden }}</td>
              <td class="p-2.5 font-semibold">{{ i.producto_nombre }}</td>
              <td class="p-2.5 text-right font-bold text-emerald-700">{{ i.cantidad_aprobada }}</td>
              <td class="p-2.5 text-right font-bold text-red-700">{{ i.cantidad_rechazada }}</td>
              <td class="p-2.5 font-bold">{{ i.resultado }}</td>
              <td class="p-2.5 text-right">
                <span *ngIf="i.id_venta"
                  class="px-2.5 py-1 rounded bg-[#E9DCC9] text-[#8B5A2B] font-bold text-[10px] uppercase whitespace-nowrap">
                  Listo para entrega (Pedido)
                </span>
                <span *ngIf="!i.id_venta"
                  class="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px] uppercase whitespace-nowrap">
                  Paso a Producto Terminado (Stock)
                </span>
              </td>
            </tr>
            <tr *ngIf="!inspecciones.length">
              <td colspan="7" class="p-6 text-center text-[#6E6E6E]">Aun no hay inspecciones registradas.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class CalidadComponent implements OnInit {
  ordenes: any[] = [];
  inspecciones: any[] = [];
  msg = '';
  esError = false;

  form: any = {
    id_orden: 0,
    cantidad_inspeccionada: 1,
    cantidad_aprobada: 1,
    observaciones: ''
  };

  constructor(private api: FalcoApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargar();
  }

  get ordenesPendientes(): any[] {
    return this.ordenes.filter(o => o.estado !== 'Completada');
  }

  get ordenSeleccionada(): any {
    return this.ordenesPendientes.find(o => Number(o.id_orden) === Number(this.form.id_orden));
  }

  get rechazadasCalc(): number {
    const insp = Number(this.form.cantidad_inspeccionada || 0);
    const aprob = Number(this.form.cantidad_aprobada || 0);
    return Math.max(0, insp - aprob);
  }

  cargar(): void {
    this.api.getOrdenesProduccion().subscribe({
      next: (o) => {
        this.ordenes = o || [];
        if (this.ordenesPendientes.length) {
          this.form.id_orden = this.ordenesPendientes[0].id_orden;
          this.alCambiarOrden();
        }
        this.cdr.detectChanges();
      }
    });
    this.api.getInspeccionesCalidad().subscribe({
      next: (i) => {
        this.inspecciones = i || [];
        this.cdr.detectChanges();
      }
    });
  }

  alCambiarOrden(): void {
    const sel = this.ordenSeleccionada;
    if (sel) {
      this.form.cantidad_inspeccionada = Number(sel.cantidad_producir || 1);
      this.form.cantidad_aprobada = Number(sel.cantidad_producir || 1);
    }
    this.cdr.detectChanges();
  }

  registrar(): void {
    this.msg = '';
    this.esError = false;
    const ses = this.api.getSesion();

    this.api.registrarInspeccionCalidad({
      id_orden: Number(this.form.id_orden),
      cantidad_inspeccionada: Number(this.form.cantidad_inspeccionada),
      cantidad_aprobada: Number(this.form.cantidad_aprobada),
      cantidad_rechazada: this.rechazadasCalc,
      observaciones: this.form.observaciones,
      id_inspector: ses?.id_usuario
    }).subscribe({
      next: (r) => {
        this.msg = r.mensaje || 'Inspeccion registrada';
        this.form.observaciones = '';
        this.cargar();
      },
      error: (e) => {
        this.esError = true;
        this.msg = e?.error?.error || 'Error al registrar inspeccion';
        this.cdr.detectChanges();
      }
    });
  }
}