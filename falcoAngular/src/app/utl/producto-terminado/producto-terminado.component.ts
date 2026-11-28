import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FalcoApiService } from '../../services/falco-api.service';

@Component({
  selector: 'app-producto-terminado',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <div class="border-b-2 border-[#8B5A2B] pb-3">
        <h1 class="text-2xl font-black uppercase tracking-wider">Inventario de Producto Terminado</h1>
        <p class="text-xs text-[#6E6E6E]">Piezas listas para venta por menudeo o mayoreo.</p>
      </div>

      <div class="bg-white border border-gray-200 p-4 shadow-sm overflow-x-auto">
        <table class="w-full text-xs">
          <thead>
            <tr class="bg-[#000000] text-[#F7F7F7] text-left">
              <th class="p-2">Codigo</th>
              <th class="p-2">Producto</th>
              <th class="p-2">Categoria</th>
              <th class="p-2 text-right">Stock Disponible</th>
              <th class="p-2 text-right">Precio Menudeo</th>
              <th class="p-2 text-right">Precio Mayoreo</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of items" class="border-b">
              <td class="p-2 font-mono">{{ item.codigo }}</td>
              <td class="p-2 font-bold">{{ item.nombre }}</td>
              <td class="p-2">{{ item.categoria }}</td>
              <td class="p-2 text-right font-black text-base">{{ item.stock_disponible }}</td>
              <td class="p-2 text-right">\${{ item.precio_menudeo | number:'1.2-2' }}</td>
              <td class="p-2 text-right">\${{ item.precio_mayoreo | number:'1.2-2' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ProductoTerminadoComponent implements OnInit {
  items: any[] = [];
  constructor(private api: FalcoApiService, private cdr: ChangeDetectorRef) {}
  ngOnInit(): void {
    this.api.getProductoTerminado().subscribe({
      next: (d) => {
        this.items = d;
        this.cdr.detectChanges();
      }
    });
  }
}