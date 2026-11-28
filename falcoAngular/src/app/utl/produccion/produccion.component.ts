import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FalcoApiService } from '../../services/falco-api.service';

@Component({
  selector: 'app-produccion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="border-b-2 border-[#8B5A2B] pb-3">
        <h1 class="text-2xl font-black uppercase tracking-wider">Ordenes de Produccion</h1>
        <p class="text-xs text-[#6E6E6E]">Al generar una orden, se descuentan automaticamente piel, hilo, pegamento, tinta y herrajes segun su receta.</p>
      </div>

      <div class="bg-white border border-gray-200 p-5 shadow-sm">
        <h2 class="text-sm font-black uppercase mb-4">Nueva Orden de Produccion</h2>
        <form (ngSubmit)="crearOrden()" class="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs items-end">
          <div class="md:col-span-3">
            <label class="block text-[11px] font-bold uppercase text-[#6E6E6E] mb-1">Producto a fabricar *</label>
            <select [(ngModel)]="ordenForm.id_producto" name="id_producto" class="w-full border border-gray-300 p-2 bg-white">
              <option *ngFor="let p of productos" [value]="p.id_producto">{{ p.codigo }} - {{ p.nombre }}</option>
            </select>
          </div>

          <div>
            <label class="block text-[11px] font-bold uppercase text-[#6E6E6E] mb-1">Cantidad a fabricar (pzas) *</label>
            <input [(ngModel)]="ordenForm.cantidad_producir" name="cantidad_producir" type="number" min="1" required class="w-full border border-gray-300 p-2" />
          </div>

          <div class="md:col-span-3">
            <label class="block text-[11px] font-bold uppercase text-[#6E6E6E] mb-1">Observaciones de taller</label>
            <input [(ngModel)]="ordenForm.observaciones" name="observaciones" placeholder="Ej. Lote para pedido mayorista o notas de taller" class="w-full border border-gray-300 p-2" />
          </div>

          <button type="submit" class="bg-[#000000] hover:bg-[#8B5A2B] text-[#F7F7F7] font-bold uppercase py-2.5 px-3 cursor-pointer transition">
            Producir y descontar insumos
          </button>
        </form>

        <div *ngIf="resultadoMsg" class="mt-4 p-3 bg-[#E9DCC9] border-l-4 border-[#8B5A2B] text-xs">
          <p class="font-black">{{ resultadoMsg }}</p>
          <ul *ngIf="faltantes.length" class="list-disc pl-5 text-red-800 font-bold mt-1">
            <li *ngFor="let f of faltantes">{{ f }}</li>
          </ul>
          <ul *ngIf="insumosDescontados.length" class="mt-2 space-y-0.5 text-[#000000]">
            <li *ngFor="let d of insumosDescontados">
              - {{ d.nombre }}: <strong>{{ d.cantidad_consumida }} {{ d.unidad_medida }}</strong> descontados
            </li>
          </ul>
        </div>
      </div>

      <div class="bg-white border border-gray-200 p-4 shadow-sm overflow-x-auto">
        <h2 class="text-sm font-black uppercase mb-3">Ordenes Registradas</h2>

        <div *ngIf="etapaMsg"
          [ngClass]="pasoACalidad ? 'bg-green-50 border-green-700 text-green-900' : 'bg-[#E9DCC9] border-[#8B5A2B] text-[#000000]'"
          class="mb-3 p-3 border-l-4 text-xs font-bold">
          {{ etapaMsg }}
        </div>

        <table class="w-full text-xs">
          <thead>
            <tr class="bg-[#000000] text-[#F7F7F7] text-left">
              <th class="p-2">Folio</th>
              <th class="p-2">Producto</th>
              <th class="p-2">Cantidad</th>
              <th class="p-2">Etapa</th>
              <th class="p-2">Estado</th>
              <th class="p-2 text-right">Avanzar etapa</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let o of ordenes" class="border-b">
              <td class="p-2 font-mono font-bold">{{ o.folio }}</td>
              <td class="p-2 font-semibold">{{ o.producto_nombre }}</td>
              <td class="p-2">{{ o.cantidad_producir }} pzas</td>
              <td class="p-2">{{ o.etapa_actual }}</td>
              <td class="p-2">
                <span
                  [ngClass]="o.estado === 'Completada' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'"
                  class="px-2 py-0.5 font-bold uppercase text-[10px]">
                  {{ o.estado }}
                </span>
              </td>
              <td class="p-2 text-right">
                <button *ngIf="o.estado !== 'Completada'" (click)="siguienteEtapa(o)"
                  class="border border-[#8B5A2B] px-2 py-1 font-bold hover:bg-[#E9DCC9] cursor-pointer">
                  Siguiente etapa
                </button>
                <span *ngIf="o.estado === 'Completada'"
                  class="inline-block bg-green-100 text-green-800 px-2.5 py-1 font-bold uppercase text-[10px]">
                  Paso a Control de Calidad
                </span>
              </td>
            </tr>
            <tr *ngIf="!ordenes.length">
              <td colspan="6" class="p-6 text-center text-[#6E6E6E]">
                Aun no hay ordenes de produccion registradas.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ProduccionComponent implements OnInit {
  productos: any[] = [];
  ordenes: any[] = [];
  resultadoMsg = '';
  etapaMsg = '';
  pasoACalidad = false;
  faltantes: string[] = [];
  insumosDescontados: any[] = [];
  ordenForm: any = { id_producto: 1, cantidad_producir: 2, sobrante_aprovechable_dm2: 0, observaciones: '' };

  etapas = ['Corte', 'Rebajado', 'Costura', 'Armado', 'Pintado de cantos', 'Acabado', 'Finalizada'];

  constructor(private api: FalcoApiService, private cdr: ChangeDetectorRef) {}
  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.api.getProductos().subscribe({
      next: (p) => {
        this.productos = p;
        if (p.length && !this.ordenForm.id_producto) this.ordenForm.id_producto = p[0].id_producto;
        this.cdr.detectChanges();
      }
    });
    this.api.getOrdenesProduccion().subscribe({
      next: (o) => {
        this.ordenes = o;
        this.cdr.detectChanges();
      }
    });
  }

  crearOrden(): void {
    this.resultadoMsg = '';
    this.etapaMsg = '';
    this.pasoACalidad = false;
    this.faltantes = [];
    this.insumosDescontados = [];
    const ses = this.api.getSesion();

    this.api.crearOrdenProduccion({ ...this.ordenForm, sobrante_aprovechable_dm2: 0, id_responsable: ses?.id_usuario }).subscribe({
      next: (r) => {
        this.resultadoMsg = `${r.mensaje} (${r.folio})`;
        this.insumosDescontados = r.insumos_descontados || [];
        this.ordenForm.observaciones = '';
        this.cargar();
        this.cdr.detectChanges();
      },
      error: (e) => {
        this.resultadoMsg = e?.error?.error || 'Error al crear orden';
        this.faltantes = e?.error?.faltantes || [];
        this.cdr.detectChanges();
      }
    });
  }

  siguienteEtapa(o: any): void {
    this.etapaMsg = '';
    this.pasoACalidad = false;
    const idx = this.etapas.indexOf(o.etapa_actual);
    const sig = idx >= 0 && idx < this.etapas.length - 1 ? this.etapas[idx + 1] : 'Finalizada';
    const estado = sig === 'Finalizada' ? 'Completada' : 'En proceso';

    this.api.actualizarEtapaOrden(o.id_orden, { etapa_actual: sig, estado }).subscribe({
      next: () => {
        if (estado === 'Completada') {
          this.pasoACalidad = true;
          this.etapaMsg = `Produccion finalizada: la orden ${o.folio} (${o.producto_nombre}) paso a la fase de Control de Calidad.`;
        } else {
          this.pasoACalidad = false;
          this.etapaMsg = `Orden ${o.folio} avanzada a la etapa: ${sig}.`;
        }
        this.cargar();
        this.cdr.detectChanges();
      },
      error: (e) => {
        this.pasoACalidad = false;
        this.etapaMsg = e?.error?.error || 'Error al avanzar de etapa.';
        this.cdr.detectChanges();
      }
    });
  }
}