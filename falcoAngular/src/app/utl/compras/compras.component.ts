import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FalcoApiService } from '../../services/falco-api.service';

@Component({
  selector: 'app-compras',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="border-b-2 border-[#8B5A2B] pb-3">
        <h1 class="text-2xl font-black uppercase tracking-wider">Compras y Recepcion de Insumos</h1>
        <p class="text-xs text-[#6E6E6E]">
          Registra pedidos a proveedores. El stock en almacen solo aumenta cuando confirmas que la orden fue <strong>Recibida</strong>.
        </p>
      </div>

      <div class="bg-white border border-gray-200 p-5 shadow-sm">
        <h2 class="text-sm font-black uppercase mb-4">Nueva Orden de Compra</h2>
        <form (ngSubmit)="crear()" class="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs items-end">
          <div>
            <label class="block text-[11px] font-bold uppercase text-[#6E6E6E] mb-1">Proveedor *</label>
            <select [(ngModel)]="form.id_proveedor" name="id_proveedor" class="w-full border border-gray-300 p-2 bg-white">
              <option *ngFor="let p of proveedores" [value]="p.id_proveedor">{{ p.razon_social }}</option>
            </select>
          </div>

          <div>
            <label class="block text-[11px] font-bold uppercase text-[#6E6E6E] mb-1">Insumo / Materia prima *</label>
            <select [(ngModel)]="item.id_materia" (ngModelChange)="alCambiarMateria($event)" name="id_materia" class="w-full border border-gray-300 p-2 bg-white">
              <option *ngFor="let m of materias" [value]="m.id_materia">{{ m.nombre }} ({{ m.unidad_medida }})</option>
            </select>
          </div>

          <div>
            <label class="block text-[11px] font-bold uppercase text-[#6E6E6E] mb-1">
              Cantidad ({{ unidadActual }}) *
            </label>
            <input
              [(ngModel)]="item.cantidad"
              (ngModelChange)="refrescar()"
              name="cantidad"
              type="number"
              step="0.01"
              min="0.01"
              required
              class="w-full border border-gray-300 p-2" />
          </div>

          <div>
            <label class="block text-[11px] font-bold uppercase text-[#6E6E6E] mb-1">
              Costo unitario automatico ($ / {{ unidadActual }})
            </label>
            <input
              [ngModel]="item.costo_unitario"
              name="costo_unitario"
              type="number"
              readonly
              class="w-full border border-gray-300 p-2 bg-gray-100 text-[#6E6E6E] font-bold cursor-not-allowed" />
          </div>

          <div class="md:col-span-3">
            <label class="block text-[11px] font-bold uppercase text-[#6E6E6E] mb-1">Notas del pedido</label>
            <input
              [(ngModel)]="form.observaciones"
              name="observaciones"
              placeholder="Ej. tiempo estimado de entrega, folio de factura o comentarios"
              class="w-full border border-gray-300 p-2" />
          </div>

          <button type="submit" class="bg-[#000000] hover:bg-[#8B5A2B] text-[#F7F7F7] font-bold uppercase py-2.5 px-3 cursor-pointer transition">
            Generar pedido
          </button>
        </form>

        <div class="mt-3 text-[11px] text-[#6E6E6E]">
          Total estimado de esta orden:
          <strong class="text-[#000000] text-xs">\${{ totalEstimado | number:'1.2-2' }}</strong>
          ({{ item.cantidad || 0 }} {{ unidadActual }} x \${{ item.costo_unitario || 0 | number:'1.2-2' }})
        </div>

        <p *ngIf="mensaje" class="text-xs font-bold text-[#8B5A2B] mt-3">{{ mensaje }}</p>
      </div>

      <div class="bg-white border border-gray-200 p-4 shadow-sm overflow-x-auto">
        <table class="w-full text-xs">
          <thead>
            <tr class="bg-[#000000] text-[#F7F7F7] text-left">
              <th class="p-2">Folio</th>
              <th class="p-2">Proveedor</th>
              <th class="p-2">Fecha</th>
              <th class="p-2 text-right">Total</th>
              <th class="p-2">Estado</th>
              <th class="p-2 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of compras" class="border-b">
              <td class="p-2 font-mono font-bold">{{ c.folio }}</td>
              <td class="p-2">{{ c.proveedor }}</td>
              <td class="p-2">{{ c.fecha_solicitud }}</td>
              <td class="p-2 text-right font-bold">\${{ c.total | number:'1.2-2' }}</td>
              <td class="p-2">
                <span
                  [ngClass]="{
                    'bg-yellow-100 text-yellow-800': c.estado === 'Pendiente',
                    'bg-green-100 text-green-800': c.estado === 'Recibida',
                    'bg-red-100 text-red-800': c.estado === 'Cancelada'
                  }"
                  class="px-2 py-0.5 font-bold uppercase">
                  {{ c.estado }}
                </span>
              </td>
              <td class="p-2 text-right space-x-2">
                <ng-container *ngIf="c.estado === 'Pendiente'">
                  <button (click)="recibir(c.id_compra)"
                    class="bg-green-700 hover:bg-green-800 text-white px-2.5 py-1 font-bold uppercase cursor-pointer">
                    Recibida
                  </button>
                  <button (click)="cancelar(c.id_compra)"
                    class="bg-red-700 hover:bg-red-800 text-white px-2.5 py-1 font-bold uppercase cursor-pointer">
                    Cancelar
                  </button>
                </ng-container>
                <span *ngIf="c.estado !== 'Pendiente'" class="text-[#6E6E6E] italic">Cerrada</span>
              </td>
            </tr>
            <tr *ngIf="!compras.length">
              <td colspan="6" class="p-6 text-center text-[#6E6E6E]">
                Aun no hay ordenes de compra registradas.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ComprasComponent implements OnInit {
  proveedores: any[] = [];
  materias: any[] = [];
  compras: any[] = [];
  mensaje = '';
  form: any = { id_proveedor: 1, observaciones: '' };
  item: any = { id_materia: 1, cantidad: 50, costo_unitario: 3.5 };

  constructor(private api: FalcoApiService, private cdr: ChangeDetectorRef) {}
  ngOnInit(): void { this.cargar(); }

  get materiaSeleccionada(): any {
    return this.materias.find(m => Number(m.id_materia) === Number(this.item.id_materia));
  }

  get unidadActual(): string {
    return this.materiaSeleccionada?.unidad_medida || 'u';
  }

  get totalEstimado(): number {
    return Number(this.item.cantidad || 0) * Number(this.item.costo_unitario || 0);
  }

  cargar(): void {
    this.api.getProveedores(true).subscribe({
      next: (p) => {
        this.proveedores = p;
        if (p.length) this.form.id_proveedor = p[0].id_proveedor;
        this.cdr.detectChanges();
      }
    });
    this.api.getMateriasPrimas().subscribe({
      next: (m) => {
        this.materias = m;
        if (m.length) {
          this.item.id_materia = m[0].id_materia;
          if (m[0].costo_unitario) this.item.costo_unitario = Number(m[0].costo_unitario);
        }
        this.cdr.detectChanges();
      }
    });
    this.api.getCompras().subscribe({
      next: (c) => {
        this.compras = c;
        this.cdr.detectChanges();
      }
    });
  }

  alCambiarMateria(idMateria: any): void {
    const m = this.materias.find(x => Number(x.id_materia) === Number(idMateria));
    if (m && m.costo_unitario) {
      this.item.costo_unitario = Number(m.costo_unitario);
    }
    this.cdr.detectChanges();
  }

  refrescar(): void {
    this.cdr.detectChanges();
  }

  crear(): void {
    this.mensaje = '';
    const ses = this.api.getSesion();
    this.api.crearCompra({
      ...this.form,
      estado: 'Pendiente',
      id_usuario: ses?.id_usuario,
      items: [this.item]
    }).subscribe({
      next: (r) => {
        this.mensaje = `Pedido generado en estado Pendiente (${r.folio}). Confirma cuando llegue para sumar al stock.`;
        this.form.observaciones = '';
        this.cargar();
        this.cdr.detectChanges();
      },
      error: (e) => {
        this.mensaje = e?.error?.error || 'Error al registrar compra';
        this.cdr.detectChanges();
      }
    });
  }

  recibir(idCompra: number): void {
    this.mensaje = '';
    const ses = this.api.getSesion();
    this.api.recibirCompra(idCompra, ses?.id_usuario).subscribe({
      next: (r) => {
        this.mensaje = r.mensaje || 'Pedido recibido y sumado al stock.';
        this.cargar();
        this.cdr.detectChanges();
      },
      error: (e) => {
        this.mensaje = e?.error?.error || 'Error al recibir compra';
        this.cdr.detectChanges();
      }
    });
  }

  cancelar(idCompra: number): void {
    this.mensaje = '';
    this.api.cancelarCompra(idCompra).subscribe({
      next: (r) => {
        this.mensaje = r.mensaje || 'Orden de compra cancelada.';
        this.cargar();
        this.cdr.detectChanges();
      },
      error: (e) => {
        this.mensaje = e?.error?.error || 'Error al cancelar compra';
        this.cdr.detectChanges();
      }
    });
  }
}