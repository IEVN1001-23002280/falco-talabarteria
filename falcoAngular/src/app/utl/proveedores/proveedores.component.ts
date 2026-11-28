import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FalcoApiService } from '../../services/falco-api.service';

@Component({
  selector: 'app-proveedores',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="border-b-2 border-[#8B5A2B] pb-3">
        <h1 class="text-2xl font-black uppercase tracking-wider">Gestion de Proveedores</h1>
        <p class="text-xs text-[#6E6E6E]">Alta, consulta, edicion y baja logica de tenerias, curtidurias y distribuidores.</p>
      </div>

      <div class="bg-white border border-gray-200 p-5 shadow-sm">
        <h2 class="text-sm font-black uppercase mb-4">{{ editId ? 'Editar Proveedor' : 'Nuevo Proveedor' }}</h2>
        <form (ngSubmit)="guardar()" class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <input [(ngModel)]="form.razon_social" name="razon_social" placeholder="Razon social *" required class="border p-2" />
          <input [(ngModel)]="form.rfc" name="rfc" placeholder="RFC (12-13 chars) *" required class="border p-2 uppercase" />
          <select [(ngModel)]="form.tipo_proveedor" name="tipo_proveedor" class="border p-2">
            <option value="Teneria">Teneria</option>
            <option value="Curtiduria">Curtiduria</option>
            <option value="Distribuidor comercial">Distribuidor comercial</option>
          </select>
          <input [(ngModel)]="form.nombre_contacto" name="nombre_contacto" placeholder="Contacto *" required class="border p-2" />
          <input [(ngModel)]="form.telefono" name="telefono" placeholder="Telefono *" required class="border p-2" />
          <input [(ngModel)]="form.correo" name="correo" placeholder="Correo *" required class="border p-2" />
          <input [(ngModel)]="form.tiempo_entrega_dias" name="tiempo_entrega_dias" type="number" placeholder="Dias entrega" class="border p-2" />
          <select [(ngModel)]="form.condiciones_credito" name="condiciones_credito" class="border p-2">
            <option value="Contado">Contado</option>
            <option value="15 dias">15 dias</option>
            <option value="30 dias">30 dias</option>
            <option value="60 dias">60 dias</option>
          </select>
          <input [(ngModel)]="form.materiales_surte" name="materiales_surte" placeholder="Materiales que surte *" required class="border p-2" />
          <div class="md:col-span-3 flex gap-2">
            <button type="submit" class="bg-[#000000] hover:bg-[#8B5A2B] text-[#F7F7F7] font-bold uppercase px-4 py-2 cursor-pointer">
              {{ editId ? 'Actualizar' : 'Registrar proveedor' }}
            </button>
            <button *ngIf="editId" type="button" (click)="resetForm()" class="border px-4 py-2 font-bold uppercase cursor-pointer">
              Cancelar
            </button>
          </div>
        </form>
        <p *ngIf="mensaje" class="text-xs font-bold text-[#8B5A2B] mt-3">{{ mensaje }}</p>
      </div>

      <div class="bg-white border border-gray-200 p-4 shadow-sm overflow-x-auto">
        <table class="w-full text-xs">
          <thead>
            <tr class="bg-[#000000] text-[#F7F7F7] text-left">
              <th class="p-2">Razon Social</th>
              <th class="p-2">RFC</th>
              <th class="p-2">Tipo</th>
              <th class="p-2">Materiales</th>
              <th class="p-2">Estado</th>
              <th class="p-2 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let p of proveedores" class="border-b">
              <td class="p-2 font-bold">{{ p.razon_social }}</td>
              <td class="p-2">{{ p.rfc }}</td>
              <td class="p-2">{{ p.tipo_proveedor }}</td>
              <td class="p-2">{{ p.materiales_surte }}</td>
              <td class="p-2">
                <span [ngClass]="p.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'" class="px-2 py-0.5 font-bold">
                  {{ p.activo ? 'Activo' : 'Inactivo' }}
                </span>
              </td>
              <td class="p-2 text-right space-x-2">
                <button (click)="editar(p)" class="underline font-bold text-[#8B5A2B] cursor-pointer">Editar</button>
                <button (click)="toggleActivo(p)" class="underline font-bold cursor-pointer">
                  {{ p.activo ? 'Dar baja' : 'Reactivar' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ProveedoresComponent implements OnInit {
  proveedores: any[] = [];
  editId: number | null = null;
  mensaje = '';
  form: any = this.emptyForm();

  constructor(private api: FalcoApiService, private cdr: ChangeDetectorRef) {}
  ngOnInit(): void { this.cargar(); }

  emptyForm() {
    return {
      razon_social: '', rfc: '', tipo_proveedor: 'Curtiduria',
      nombre_contacto: '', telefono: '', correo: '',
      tiempo_entrega_dias: 3, condiciones_credito: 'Contado', materiales_surte: ''
    };
  }

  cargar(): void {
    this.api.getProveedores().subscribe({
      next: (d) => {
        this.proveedores = d;
        this.cdr.detectChanges();
      }
    });
  }

  editar(p: any): void {
    this.editId = p.id_proveedor;
    this.form = { ...p };
  }

  resetForm(): void {
    this.editId = null;
    this.form = this.emptyForm();
  }

  guardar(): void {
    this.mensaje = '';
    const req$ = this.editId
      ? this.api.actualizarProveedor(this.editId, this.form)
      : this.api.crearProveedor(this.form);

    req$.subscribe({
      next: (r) => {
        this.mensaje = r.mensaje || 'Guardado';
        this.resetForm();
        this.cargar();
        this.cdr.detectChanges();
      },
      error: (e) => {
        this.mensaje = e?.error?.error || 'Error al guardar';
        this.cdr.detectChanges();
      }
    });
  }

  toggleActivo(p: any): void {
    this.api.bajaProveedor(p.id_proveedor, !p.activo).subscribe({
      next: () => this.cargar()
    });
  }
}