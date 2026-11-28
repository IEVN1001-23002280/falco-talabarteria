import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FalcoApiService } from '../../services/falco-api.service';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="border-b-2 border-[#8B5A2B] pb-3">
        <h1 class="text-2xl font-black uppercase tracking-wider">Clientes</h1>
        <p class="text-xs text-[#6E6E6E]">Registro y consulta de clientes minoristas, mayoristas, corporativos y consumidor final.</p>
      </div>

      <div class="bg-white border border-gray-200 p-4 shadow-sm">
        <form (ngSubmit)="guardar()" class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <input [(ngModel)]="form.nombre_razon_social" name="nombre_razon_social" placeholder="Nombre o razon social *" required class="border p-2" />
          <select [(ngModel)]="form.tipo_cliente" name="tipo_cliente" class="border p-2">
            <option value="Consumidor final">Consumidor final</option>
            <option value="Comercio minorista">Comercio minorista</option>
            <option value="Mayorista">Mayorista</option>
            <option value="Corporativo">Corporativo</option>
          </select>
          <input [(ngModel)]="form.telefono" name="telefono" placeholder="Telefono" class="border p-2" />
          <input [(ngModel)]="form.correo" name="correo" placeholder="Correo" class="border p-2" />
          <input [(ngModel)]="form.direccion" name="direccion" placeholder="Direccion" class="border p-2" />
          <button type="submit" class="bg-[#000000] hover:bg-[#8B5A2B] text-[#F7F7F7] font-bold uppercase py-2 cursor-pointer">
            Agregar cliente
          </button>
        </form>
      </div>

      <div class="bg-white border border-gray-200 p-4 shadow-sm overflow-x-auto">
        <table class="w-full text-xs">
          <thead>
            <tr class="bg-[#000000] text-[#F7F7F7] text-left">
              <th class="p-2">Cliente</th>
              <th class="p-2">Tipo</th>
              <th class="p-2">Telefono</th>
              <th class="p-2">Correo</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of clientes" class="border-b">
              <td class="p-2 font-bold">{{ c.nombre_razon_social }}</td>
              <td class="p-2">{{ c.tipo_cliente }}</td>
              <td class="p-2">{{ c.telefono }}</td>
              <td class="p-2">{{ c.correo }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ClientesComponent implements OnInit {
  clientes: any[] = [];
  form: any = { nombre_razon_social: '', tipo_cliente: 'Consumidor final', telefono: '', correo: '', direccion: '' };
  constructor(private api: FalcoApiService, private cdr: ChangeDetectorRef) {}
  ngOnInit(): void { this.cargar(); }
  cargar(): void {
    this.api.getClientes().subscribe({
      next: (d) => {
        this.clientes = d;
        this.cdr.detectChanges();
      }
    });
  }
  guardar(): void {
    this.api.crearCliente(this.form).subscribe({
      next: () => {
        this.form = { nombre_razon_social: '', tipo_cliente: 'Consumidor final', telefono: '', correo: '', direccion: '' };
        this.cargar();
        this.cdr.detectChanges();
      }
    });
  }
}