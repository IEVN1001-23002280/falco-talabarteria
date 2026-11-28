import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FalcoApiService } from '../../services/falco-api.service';

@Component({
  selector: 'app-inventario-mp',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="border-b-2 border-[#8B5A2B] pb-3">
        <h1 class="text-2xl font-black uppercase tracking-wider">Almacen de Materia Prima</h1>
        <p class="text-xs text-[#6E6E6E]">Existencias reales de piel (dm²), hilo (m), pegamento (ml), tinta y herrajes + movimientos.</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white border border-gray-200 p-4 shadow-sm">
          <h2 class="text-sm font-black uppercase mb-3">Registrar Movimiento (Entrada / Salida / Merma)</h2>
          <form (ngSubmit)="registrarMov()" class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <select [(ngModel)]="mov.id_materia" name="id_materia" class="border p-2 sm:col-span-2">
              <option *ngFor="let m of materias" [value]="m.id_materia">
                {{ m.codigo }} - {{ m.nombre }} ({{ m.stock_actual }} {{ m.unidad_medida }})
              </option>
            </select>
            <select [(ngModel)]="mov.tipo_movimiento" name="tipo_movimiento" class="border p-2">
              <option value="ENTRADA_COMPRA">Entrada por compra (+)</option>
              <option value="ENTRADA_AJUSTE">Entrada / Ajuste (+)</option>
              <option value="ENTRADA_SOBRANTE">Sobrante aprovechable (+)</option>
              <option value="SALIDA_PRODUCCION">Salida a produccion (-)</option>
              <option value="SALIDA_MERMA">Merma / Desperdicio (-)</option>
            </select>
            <input [(ngModel)]="mov.cantidad" name="cantidad" type="number" step="0.01" min="0.01" placeholder="Cantidad *" required class="border p-2" />
            <input [(ngModel)]="mov.referencia" name="referencia" placeholder="Referencia (ej. OP-01 / OC-05)" class="border p-2" />
            <input [(ngModel)]="mov.observaciones" name="observaciones" placeholder="Observaciones" class="border p-2" />
            <button type="submit" class="sm:col-span-2 bg-[#000000] hover:bg-[#8B5A2B] text-[#F7F7F7] font-bold uppercase py-2 cursor-pointer">
              Aplicar movimiento en SQL
            </button>
          </form>
          <p *ngIf="msgMov" class="text-xs font-bold text-[#8B5A2B] mt-2">{{ msgMov }}</p>
        </div>

        <div class="bg-white border border-gray-200 p-4 shadow-sm">
          <h2 class="text-sm font-black uppercase mb-3">Alta de Nueva Materia Prima</h2>
          <form (ngSubmit)="crearMat()" class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input [(ngModel)]="nuevoMat.codigo" name="codigo" placeholder="Codigo (ej. MAT-020) *" required class="border p-2 uppercase" />
            <input [(ngModel)]="nuevoMat.nombre" name="nombre" placeholder="Nombre del insumo *" required class="border p-2" />
            <select [(ngModel)]="nuevoMat.tipo" name="tipo" class="border p-2">
              <option value="Piel">Piel</option>
              <option value="Hilo">Hilo</option>
              <option value="Adhesivo">Adhesivo</option>
              <option value="Tinta">Tinta</option>
              <option value="Herraje">Herraje</option>
              <option value="Forro">Forro</option>
              <option value="Empaque">Empaque</option>
            </select>
            <input [(ngModel)]="nuevoMat.unidad_medida" name="unidad_medida" placeholder="Unidad (dm2, m, ml, pza) *" required class="border p-2" />
            <input [(ngModel)]="nuevoMat.stock_actual" name="stock_actual" type="number" step="0.01" placeholder="Stock inicial" class="border p-2" />
            <input [(ngModel)]="nuevoMat.stock_minimo" name="stock_minimo" type="number" step="0.01" placeholder="Stock minimo" class="border p-2" />
            <input [(ngModel)]="nuevoMat.costo_unitario" name="costo_unitario" type="number" step="0.01" placeholder="Costo unitario ($)" class="border p-2 sm:col-span-2" />
            <button type="submit" class="sm:col-span-2 bg-[#8B5A2B] hover:bg-[#C68B59] text-[#F7F7F7] font-bold uppercase py-2 cursor-pointer">
              Registrar insumo
            </button>
          </form>
        </div>
      </div>

      <div class="bg-white border border-gray-200 p-4 shadow-sm overflow-x-auto">
        <h2 class="text-sm font-black uppercase mb-3">Inventario Actual de Materias Primas</h2>
        <table class="w-full text-xs">
          <thead>
            <tr class="bg-[#000000] text-[#F7F7F7] text-left">
              <th class="p-2">Codigo</th>
              <th class="p-2">Insumo</th>
              <th class="p-2">Tipo</th>
              <th class="p-2 text-right">Stock Actual</th>
              <th class="p-2 text-right">Minimo</th>
              <th class="p-2 text-right">Costo Unit.</th>
              <th class="p-2">Estado</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let m of materias" class="border-b">
              <td class="p-2 font-mono">{{ m.codigo }}</td>
              <td class="p-2 font-bold">{{ m.nombre }}</td>
              <td class="p-2">{{ m.tipo }}</td>
              <td class="p-2 text-right font-black">{{ m.stock_actual }} {{ m.unidad_medida }}</td>
              <td class="p-2 text-right">{{ m.stock_minimo }} {{ m.unidad_medida }}</td>
              <td class="p-2 text-right">\${{ m.costo_unitario }}</td>
              <td class="p-2">
                <span [ngClass]="m.estado_stock === 'Disponible' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'" class="px-2 py-0.5 font-bold">
                  {{ m.estado_stock }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="bg-white border border-gray-200 p-4 shadow-sm overflow-x-auto">
        <h2 class="text-sm font-black uppercase mb-3">Historial Reciente de Movimientos (Kardex)</h2>
        <table class="w-full text-xs">
          <thead>
            <tr class="bg-[#E9DCC9] text-[#000000] text-left">
              <th class="p-2">Insumo</th>
              <th class="p-2">Movimiento</th>
              <th class="p-2 text-right">Cantidad</th>
              <th class="p-2 text-right">Stock Anterior</th>
              <th class="p-2 text-right">Stock Final</th>
              <th class="p-2">Referencia</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let h of movimientos" class="border-b">
              <td class="p-2 font-semibold">{{ h.materia_nombre }}</td>
              <td class="p-2 font-mono">{{ h.tipo_movimiento }}</td>
              <td class="p-2 text-right font-bold">{{ h.cantidad }} {{ h.unidad_medida }}</td>
              <td class="p-2 text-right">{{ h.stock_anterior }}</td>
              <td class="p-2 text-right font-bold">{{ h.stock_resultante }}</td>
              <td class="p-2">{{ h.referencia }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class InventarioMpComponent implements OnInit {
  materias: any[] = [];
  movimientos: any[] = [];
  msgMov = '';
  mov: any = { id_materia: 1, tipo_movimiento: 'ENTRADA_COMPRA', cantidad: 10, referencia: '', observaciones: '' };
  nuevoMat: any = { codigo: '', nombre: '', tipo: 'Piel', unidad_medida: 'dm2', stock_actual: 0, stock_minimo: 10, costo_unitario: 0 };

  constructor(private api: FalcoApiService, private cdr: ChangeDetectorRef) {}
  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.api.getMateriasPrimas().subscribe({
      next: (d) => {
        this.materias = d;
        if (d.length && !this.mov.id_materia) this.mov.id_materia = d[0].id_materia;
        this.cdr.detectChanges();
      }
    });
    this.api.getMovimientosMp().subscribe({
      next: (h) => {
        this.movimientos = h;
        this.cdr.detectChanges();
      }
    });
  }

  registrarMov(): void {
    this.msgMov = '';
    const ses = this.api.getSesion();
    this.api.registrarMovimientoMp({ ...this.mov, id_usuario: ses?.id_usuario }).subscribe({
      next: (r) => {
        this.msgMov = `${r.mensaje}. Nuevo stock: ${r.stock_resultante}`;
        this.cargar();
        this.cdr.detectChanges();
      },
      error: (e) => {
        this.msgMov = e?.error?.error || 'Error en movimiento';
        this.cdr.detectChanges();
      }
    });
  }

  crearMat(): void {
    const ses = this.api.getSesion();
    this.api.crearMateriaPrima({ ...this.nuevoMat, id_usuario: ses?.id_usuario }).subscribe({
      next: () => {
        this.nuevoMat = { codigo: '', nombre: '', tipo: 'Piel', unidad_medida: 'dm2', stock_actual: 0, stock_minimo: 10, costo_unitario: 0 };
        this.cargar();
        this.cdr.detectChanges();
      }
    });
  }
}