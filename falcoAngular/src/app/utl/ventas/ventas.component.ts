import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FalcoApiService } from '../../services/falco-api.service';

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="border-b-2 border-[#8B5A2B] pb-3">
        <h1 class="text-2xl font-black uppercase tracking-wider">Ventas y Pedidos</h1>
        <p class="text-xs text-[#6E6E6E]">
          Administra pedidos de tienda, pedidos personalizados de empresas (envio a produccion, validacion completa en Control de Calidad y liquidacion) y ventas directas.
        </p>
      </div>

      <!-- Formulario de Venta Directa -->
      <div class="bg-white border border-gray-200 p-5 shadow-sm">
        <h2 class="text-sm font-black uppercase mb-3">Registrar Venta Directa en Caja</h2>
        <form (ngSubmit)="vender()" class="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <select [(ngModel)]="form.id_cliente" name="id_cliente" class="border p-2 bg-white">
            <option *ngFor="let c of clientes" [value]="c.id_cliente">{{ c.nombre_razon_social }}</option>
          </select>
          <select [(ngModel)]="form.canal_venta" name="canal_venta" class="border p-2 bg-white">
            <option value="Taller / Punto de venta">Taller / Punto de venta</option>
            <option value="Tienda PWA">Tienda PWA</option>
            <option value="Redes y WhatsApp">Redes y WhatsApp</option>
            <option value="Bazares y ferias">Bazares y ferias</option>
            <option value="Mayoreo B2B">Mayoreo B2B</option>
            <option value="Corporativo">Corporativo</option>
          </select>
          <select [(ngModel)]="form.tipo_precio" name="tipo_precio" class="border p-2 bg-white">
            <option value="Menudeo">Precio Menudeo</option>
            <option value="Mayoreo">Precio Mayoreo</option>
          </select>
          <input [(ngModel)]="form.porcentaje_descuento" name="porcentaje_descuento" type="number" min="0" max="100" placeholder="Descuento %" class="border p-2" />

          <select [(ngModel)]="linea.id_producto" name="id_producto" class="border p-2 md:col-span-2 bg-white">
            <option *ngFor="let p of productos" [value]="p.id_producto">{{ p.codigo }} - {{ p.nombre }}</option>
          </select>
          <input [(ngModel)]="linea.cantidad" name="cantidad" type="number" min="1" placeholder="Cantidad *" required class="border p-2" />
          <button type="submit" class="bg-[#000000] hover:bg-[#8B5A2B] text-[#F7F7F7] font-bold uppercase py-2 cursor-pointer transition">
            Registrar venta
          </button>
        </form>
      </div>

      <!-- Mensajes / Alertas de Materiales Faltantes -->
      <div *ngIf="msg"
        [ngClass]="esError ? 'bg-red-50 border-red-700 text-red-900' : 'bg-emerald-50 border-emerald-700 text-emerald-900'"
        class="p-4 border-l-4 text-xs font-bold space-y-2 shadow-sm">
        <p>{{ msg }}</p>
        <ul *ngIf="faltantes.length" class="list-disc pl-5 font-normal text-red-800 space-y-0.5">
          <li *ngFor="let f of faltantes">{{ f }}</li>
        </ul>
      </div>

      <!-- Tabla de Ventas y Pedidos -->
      <div class="bg-white border border-gray-200 p-4 shadow-sm overflow-x-auto">
        <table class="w-full text-xs">
          <thead>
            <tr class="bg-[#000000] text-[#F7F7F7] text-left">
              <th class="p-2.5">Folio / Tipo</th>
              <th class="p-2.5">Cliente y Sucursal</th>
              <th class="p-2.5">Productos / Especificaciones</th>
              <th class="p-2.5 text-right">Total y Pagos</th>
              <th class="p-2.5">Estado</th>
              <th class="p-2.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let v of ventas" class="border-b hover:bg-[#FAF8F5]/60 align-top">
              <td class="p-2.5">
                <p class="font-mono font-bold text-[#0D0D0D]">{{ v.folio_nota }}</p>
                <span *ngIf="v.es_personalizado == 1"
                  class="inline-block mt-1 px-2 py-0.5 rounded bg-[#8B5A2B] text-white text-[10px] font-black uppercase">
                  Personalizado
                </span>
                <p class="text-[10px] text-[#6E6E6E] mt-1">{{ v.canal_venta }} · {{ v.tipo_precio }}</p>
              </td>

              <td class="p-2.5">
                <p class="font-bold text-[#0D0D0D]">{{ v.cliente_nombre }}</p>
                <p *ngIf="v.datos_comprador" class="text-[11px] text-[#262626]">{{ v.datos_comprador }}</p>
                <p *ngIf="v.sucursal_recoleccion" class="text-[10px] text-[#8B5A2B] font-semibold mt-0.5">
                  Recoger en: {{ v.sucursal_recoleccion }}
                </p>
              </td>

              <td class="p-2.5 max-w-xs">
                <p class="font-semibold text-[#0D0D0D]">{{ v.productos_detalle || 'Sin detalle' }}</p>
                <p *ngIf="v.notas_personalizacion" class="text-[11px] text-[#6E6E6E] italic mt-1 bg-[#FAF8F5] p-1.5 rounded border border-gray-200">
                  "{{ v.notas_personalizacion }}"
                </p>
                <p *ngIf="v.estado_entrega === 'Cancelada' && v.motivo_cancelacion" class="text-[11px] text-red-700 font-bold mt-1">
                  Motivo: {{ v.motivo_cancelacion }}
                </p>
              </td>

              <td class="p-2.5 text-right whitespace-nowrap">
                <p class="font-black text-sm text-[#0D0D0D]">\${{ v.total | number:'1.2-2' }}</p>
                <p class="text-[10px] text-emerald-700 font-bold">
                  Pagado: \${{ (v.anticipo_monto || 0) | number:'1.2-2' }}
                </p>
                <p *ngIf="(v.saldo_pendiente || 0) > 0 && v.estado_entrega !== 'Cancelada'" class="text-[10px] text-[#8B5A2B] font-bold">
                  Resta: \${{ v.saldo_pendiente | number:'1.2-2' }}
                </p>
                <p class="text-[10px] text-[#6E6E6E]">{{ v.metodo_pago }}</p>
              </td>

              <td class="p-2.5">
                <span
                  [ngClass]="{
                    'bg-yellow-100 text-yellow-800': !v.estado_entrega || v.estado_entrega === 'Pendiente',
                    'bg-blue-100 text-blue-800': v.estado_entrega === 'En proceso' || v.estado_entrega === 'En preparacion',
                    'bg-green-100 text-green-800': v.estado_entrega === 'Entregada',
                    'bg-red-100 text-red-800': v.estado_entrega === 'Cancelada'
                  }"
                  class="px-2.5 py-1 rounded-full font-bold uppercase text-[10px] whitespace-nowrap">
                  {{ v.estado_entrega || 'Pendiente' }}
                </span>

                <ng-container *ngIf="v.id_orden_produccion">
                  <p class="text-[10px] text-blue-800 font-bold mt-1">
                    Orden Prod. #{{ v.id_orden_produccion }}
                  </p>
                  <p *ngIf="calidadCompleta(v)" class="text-[10px] text-emerald-700 font-black">
                    ✓ Calidad Completa ({{ v.piezas_aprobadas_calidad }}/{{ v.total_piezas_pedido }})
                  </p>
                  <p *ngIf="!calidadCompleta(v)" class="text-[10px] text-amber-700 font-bold">
                    Calidad: {{ v.piezas_aprobadas_calidad || 0 }} / {{ v.total_piezas_pedido || 0 }} pzas
                  </p>
                </ng-container>
              </td>

              <td class="p-2.5 text-right space-y-1.5 whitespace-nowrap">
                <ng-container *ngIf="v.estado_entrega !== 'Entregada' && v.estado_entrega !== 'Cancelada'">
                  <!-- Si es personalizado y aun no esta en produccion -->
                  <div *ngIf="v.es_personalizado == 1 && !v.id_orden_produccion">
                    <button type="button" (click)="enviarAProduccion(v)"
                      class="w-full bg-[#8B5A2B] hover:bg-[#0D0D0D] text-white px-2.5 py-1.5 rounded font-bold uppercase text-[10px] cursor-pointer transition">
                      Mandar a Produccion
                    </button>
                  </div>

                  <!-- Si es personalizado en produccion pero faltan piezas aprobadas en Calidad -->
                  <div *ngIf="v.es_personalizado == 1 && v.id_orden_produccion && !calidadCompleta(v)"
                    class="px-2.5 py-1.5 rounded bg-amber-50 border border-amber-300 text-amber-900 font-bold text-[10px] text-center">
                    Faltan {{ (v.total_piezas_pedido || 0) - (v.piezas_aprobadas_calidad || 0) }} pzas en Calidad
                  </div>

                  <!-- Si es pedido normal en Pendiente: pasar a En proceso -->
                  <div *ngIf="v.es_personalizado != 1 && (!v.estado_entrega || v.estado_entrega === 'Pendiente')">
                    <button type="button" (click)="cambiarEstado(v.id_venta, 'En proceso')"
                      class="w-full bg-blue-700 hover:bg-blue-800 text-white px-2.5 py-1.5 rounded font-bold uppercase text-[10px] cursor-pointer transition">
                      Poner En Proceso
                    </button>
                  </div>

                  <!-- Entregar: pedido normal, O personalizado con TODAS sus piezas aprobadas en Calidad -->
                  <div *ngIf="v.es_personalizado != 1 || calidadCompleta(v)">
                    <button type="button" (click)="cambiarEstado(v.id_venta, 'Entregada')"
                      class="w-full bg-green-700 hover:bg-green-800 text-white px-2.5 py-1.5 rounded font-bold uppercase text-[10px] cursor-pointer transition">
                      {{ (v.saldo_pendiente || 0) > 0 ? 'Entregar y Cobrar Resto' : 'Marcar Entregada' }}
                    </button>
                  </div>

                  <!-- Cancelar con motivo -->
                  <div>
                    <button type="button" (click)="abrirModalCancelar(v)"
                      class="w-full bg-red-700 hover:bg-red-800 text-white px-2.5 py-1.5 rounded font-bold uppercase text-[10px] cursor-pointer transition">
                      Cancelar
                    </button>
                  </div>
                </ng-container>

                <span *ngIf="v.estado_entrega === 'Entregada' || v.estado_entrega === 'Cancelada'" class="text-[#6E6E6E] italic text-[11px]">
                  Cerrada
                </span>
              </td>
            </tr>

            <tr *ngIf="!ventas.length">
              <td colspan="6" class="p-6 text-center text-[#6E6E6E]">
                Aun no hay ventas o pedidos registrados.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Modal para Cancelar Pedido con Motivo -->
      <div *ngIf="ventaACancelar" (click)="cerrarModalCancelar()"
        class="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
        <div (click)="$event.stopPropagation()" class="bg-white rounded-xl max-w-md w-full p-5 shadow-2xl border-2 border-red-700 space-y-4 text-xs">
          <div class="flex items-center justify-between border-b pb-2">
            <h3 class="text-sm font-black uppercase text-red-800">Cancelar Pedido {{ ventaACancelar.folio_nota }}</h3>
            <button type="button" (click)="cerrarModalCancelar()" class="font-black text-gray-500 hover:text-black cursor-pointer">✕</button>
          </div>

          <div class="space-y-3">
            <div>
              <label class="block text-[11px] font-bold uppercase text-[#6E6E6E] mb-1">Motivo de cancelacion *</label>
              <select [(ngModel)]="motivoSeleccionado" name="motivoSel" class="w-full border border-gray-300 rounded-lg p-2 bg-white">
                <option value="Falta de materiales en almacen">Falta de materiales en almacen</option>
                <option value="Cancelado a solicitud del cliente">Cancelado a solicitud del cliente</option>
                <option value="Error en especificaciones de personalizacion">Error en especificaciones de personalizacion</option>
                <option value="Tiempo de entrega no acordado">Tiempo de entrega no acordado</option>
                <option value="Otro motivo">Otro motivo</option>
              </select>
            </div>

            <div>
              <label class="block text-[11px] font-bold uppercase text-[#6E6E6E] mb-1">Detalle adicional (opcional)</label>
              <input [(ngModel)]="motivoDetalle" name="motivoDet" placeholder="Ej. No hay vaqueta suficiente para 50 piezas"
                class="w-full border border-gray-300 rounded-lg p-2" />
            </div>
          </div>

          <div class="flex gap-2 pt-2">
            <button type="button" (click)="confirmarCancelacion()"
              class="flex-1 bg-red-700 hover:bg-red-800 text-white py-2.5 rounded-lg font-bold uppercase cursor-pointer">
              Confirmar Cancelacion
            </button>
            <button type="button" (click)="cerrarModalCancelar()"
              class="px-4 border border-gray-300 rounded-lg font-bold uppercase hover:bg-gray-100 cursor-pointer">
              Volver
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class VentasComponent implements OnInit {
  clientes: any[] = [];
  productos: any[] = [];
  ventas: any[] = [];
  msg = '';
  esError = false;
  faltantes: string[] = [];

  form: any = { id_cliente: 1, canal_venta: 'Taller / Punto de venta', tipo_precio: 'Menudeo', porcentaje_descuento: 0 };
  linea: any = { id_producto: 1, cantidad: 1 };

  ventaACancelar: any = null;
  motivoSeleccionado = 'Falta de materiales en almacen';
  motivoDetalle = '';

  constructor(private api: FalcoApiService, private cdr: ChangeDetectorRef) {}
  ngOnInit(): void { this.cargar(); }

  calidadCompleta(v: any): boolean {
    const pedidas = Number(v.total_piezas_pedido || 0);
    const aprobadas = Number(v.piezas_aprobadas_calidad || 0);
    return pedidas > 0 && aprobadas >= pedidas;
  }

  cargar(): void {
    this.api.getClientes().subscribe({
      next: (c) => {
        this.clientes = c || [];
        if (c.length) this.form.id_cliente = c[0].id_cliente;
        this.cdr.detectChanges();
      }
    });
    this.api.getProductos().subscribe({
      next: (p) => {
        this.productos = p || [];
        if (p.length) this.linea.id_producto = p[0].id_producto;
        this.cdr.detectChanges();
      }
    });
    this.api.getVentas().subscribe({
      next: (v) => {
        this.ventas = v || [];
        this.cdr.detectChanges();
      }
    });
  }

  vender(): void {
    this.msg = '';
    this.esError = false;
    this.faltantes = [];
    const ses = this.api.getSesion();
    this.api.registrarVenta({
      ...this.form,
      id_vendedor: ses?.id_usuario,
      items: [this.linea]
    }).subscribe({
      next: (r) => {
        this.msg = `${r.mensaje} (${r.folio_nota}) - Total: $${r.total}`;
        this.cargar();
      },
      error: (e) => {
        this.esError = true;
        this.msg = e?.error?.error || 'Error al registrar venta';
        this.cdr.detectChanges();
      }
    });
  }

  enviarAProduccion(v: any): void {
    this.msg = '';
    this.esError = false;
    this.faltantes = [];
    const ses = this.api.getSesion();

    if (!v.primer_id_producto || !v.primera_cantidad) {
      this.esError = true;
      this.msg = 'Este pedido no tiene producto o cantidad registrados.';
      this.cdr.detectChanges();
      return;
    }

    this.api.crearOrdenProduccion({
      id_producto: Number(v.primer_id_producto),
      cantidad_producir: Number(v.primera_cantidad),
      id_venta: v.id_venta,
      id_responsable: ses?.id_usuario,
      sobrante_aprovechable_dm2: 0,
      notas: `Pedido Personalizado ${v.folio_nota}: ${v.notas_personalizacion || ''}`
    }).subscribe({
      next: (r) => {
        this.msg = `Orden de produccion creada (${r.folio_orden || 'OK'}). El pedido ${v.folio_nota} paso a En Proceso.`;
        this.api.actualizarEstadoVenta(v.id_venta, 'En proceso').subscribe({
          next: () => this.cargar(),
          error: () => this.cargar()
        });
      },
      error: (e) => {
        this.esError = true;
        this.msg = e?.error?.error || 'No hay material suficiente en almacen para iniciar la produccion de este pedido.';
        this.faltantes = e?.error?.faltantes || [];
        this.cdr.detectChanges();
      }
    });
  }

  cambiarEstado(idVenta: number, estado: string): void {
    this.msg = '';
    this.esError = false;
    this.faltantes = [];
    this.api.actualizarEstadoVenta(idVenta, estado).subscribe({
      next: (r) => {
        this.msg = r.mensaje || `Pedido actualizado a ${estado}`;
        this.cargar();
      },
      error: (e) => {
        this.esError = true;
        this.msg = e?.error?.error || 'Error al actualizar estado';
        this.cdr.detectChanges();
      }
    });
  }

  abrirModalCancelar(v: any): void {
    this.ventaACancelar = v;
    this.motivoSeleccionado = 'Falta de materiales en almacen';
    this.motivoDetalle = '';
    this.cdr.detectChanges();
  }

  cerrarModalCancelar(): void {
    this.ventaACancelar = null;
    this.cdr.detectChanges();
  }

  confirmarCancelacion(): void {
    if (!this.ventaACancelar) return;
    const motivoFinal = this.motivoDetalle.trim()
      ? `${this.motivoSeleccionado} — ${this.motivoDetalle.trim()}`
      : this.motivoSeleccionado;

    this.api.actualizarEstadoVenta(this.ventaACancelar.id_venta, 'Cancelada', motivoFinal).subscribe({
      next: (r) => {
        this.esError = false;
        this.msg = r.mensaje || 'Pedido cancelado.';
        this.cerrarModalCancelar();
        this.cargar();
      },
      error: (e) => {
        this.esError = true;
        this.msg = e?.error?.error || 'Error al cancelar pedido.';
        this.cerrarModalCancelar();
        this.cdr.detectChanges();
      }
    });
  }
}