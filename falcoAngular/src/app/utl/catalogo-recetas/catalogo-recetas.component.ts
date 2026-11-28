import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FalcoApiService } from '../../services/falco-api.service';

@Component({
  selector: 'app-catalogo-recetas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Encabezado -->
      <div class="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#8B5A2B] pb-3">
        <div>
          <h1 class="text-2xl font-black uppercase tracking-wider">Catalogo de Productos y Recetas</h1>
          <p class="text-xs text-[#6E6E6E]">
            Crea nuevos productos, sube su foto y arma su receta de materiales. Todo se refleja al instante en la Tienda y en Produccion.
          </p>
        </div>
        <button *ngIf="puedeEditar" type="button" (click)="nuevoProducto()"
          class="bg-[#000000] hover:bg-[#8B5A2B] text-[#F7F7F7] px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer transition">
          + Nuevo Producto
        </button>
      </div>

      <!-- PANEL AGIL: PASO 1 (PRODUCTO) Y PASO 2 (RECETA) -->
      <div *ngIf="puedeEditar && mostrarEditor" class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <!-- PASO 1: DATOS DEL PRODUCTO Y FOTO -->
        <div class="bg-white border-2 border-[#000000] p-5 shadow-sm space-y-4">
          <div class="flex items-center justify-between border-b-2 border-[#8B5A2B] pb-2">
            <div>
              <span class="text-[10px] font-bold uppercase tracking-widest text-[#8B5A2B]">Paso 1</span>
              <h2 class="text-base font-black uppercase">
                {{ editId ? 'Editar Producto #' + editId : 'Registrar Nuevo Producto' }}
              </h2>
            </div>
            <button type="button" (click)="cerrarEditor()" class="text-xs font-bold underline text-[#6E6E6E] cursor-pointer">
              Cerrar
            </button>
          </div>

          <form (ngSubmit)="guardarProducto()" class="space-y-3 text-xs">
            <!-- Foto del producto -->
            <div class="bg-[#F7F7F7] border border-dashed border-[#8B5A2B] p-3 flex flex-col sm:flex-row items-center gap-3">
              <div class="w-24 h-24 bg-[#141414] flex items-center justify-center overflow-hidden shrink-0 border border-[#000000]">
                <img *ngIf="form.imagen_url" [src]="form.imagen_url" alt="Vista previa" class="w-full h-full object-cover" />
                <span *ngIf="!form.imagen_url" class="text-[10px] text-[#C68B59] font-bold uppercase text-center px-1">Sin foto</span>
              </div>
              <div class="flex-1 w-full space-y-1.5">
                <label class="block font-bold uppercase text-[#000000]">Foto del producto (JPG, PNG o WEBP)</label>
                <input type="file" accept="image/png,image/jpeg,image/webp" (change)="onSeleccionarFoto($event)"
                  class="block w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:border-0 file:bg-[#000000] file:text-[#F7F7F7] file:font-bold file:uppercase file:cursor-pointer" />
                <p *ngIf="subiendoFoto" class="text-[11px] font-bold text-[#8B5A2B]">Subiendo imagen al servidor...</p>
                <p *ngIf="form.imagen_url && !subiendoFoto" class="text-[11px] text-green-700 font-semibold">Imagen cargada y lista.</p>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-bold uppercase mb-1">Codigo SKU *</label>
                <input [(ngModel)]="form.codigo" name="codigo" required placeholder="Ej. FN-001"
                  class="w-full border border-[#6E6E6E] p-2 uppercase" />
              </div>
              <div>
                <label class="block font-bold uppercase mb-1">Categoria *</label>
                <input [(ngModel)]="form.categoria" name="categoria" required list="categorias-sugeridas" placeholder="Ej. Fundas"
                  class="w-full border border-[#6E6E6E] p-2" />
                <datalist id="categorias-sugeridas">
                  <option value="Fundas"></option>
                  <option value="Carteras"></option>
                  <option value="Cinturones"></option>
                  <option value="Bolsos"></option>
                  <option value="Accesorios"></option>
                  <option value="Marroquineria"></option>
                </datalist>
              </div>
            </div>

            <div>
              <label class="block font-bold uppercase mb-1">Nombre del producto *</label>
              <input [(ngModel)]="form.nombre" name="nombre" required placeholder="Ej. Funda para navajas en piel vacuna"
                class="w-full border border-[#6E6E6E] p-2" />
            </div>

            <div>
              <label class="block font-bold uppercase mb-1">Descripcion para la tienda</label>
              <textarea [(ngModel)]="form.descripcion" name="descripcion" rows="2"
                placeholder="Ej. Funda artesanal cosida a mano con broche metalico para cinto."
                class="w-full border border-[#6E6E6E] p-2"></textarea>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-bold uppercase mb-1">Precio Menudeo ($) *</label>
                <input [(ngModel)]="form.precio_menudeo" name="precio_menudeo" type="number" step="0.01" min="1" required
                  class="w-full border border-[#6E6E6E] p-2 font-bold" />
              </div>
              <div>
                <label class="block font-bold uppercase mb-1">Precio Mayoreo ($) *</label>
                <input [(ngModel)]="form.precio_mayoreo" name="precio_mayoreo" type="number" step="0.01" min="1" required
                  class="w-full border border-[#6E6E6E] p-2 font-bold" />
              </div>
            </div>

            <div class="grid grid-cols-3 gap-2">
              <div>
                <label class="block font-bold uppercase mb-1 text-[10px]">Mano de obra ($)</label>
                <input [(ngModel)]="form.costo_mano_obra" name="costo_mano_obra" type="number" step="0.01" min="0"
                  class="w-full border border-[#6E6E6E] p-2" />
              </div>
              <div>
                <label class="block font-bold uppercase mb-1 text-[10px]">Gastos ind. ($)</label>
                <input [(ngModel)]="form.gastos_indirectos" name="gastos_indirectos" type="number" step="0.01" min="0"
                  class="w-full border border-[#6E6E6E] p-2" />
              </div>
              <div>
                <label class="block font-bold uppercase mb-1 text-[10px]">Merma piel (%)</label>
                <input [(ngModel)]="form.porcentaje_merma_esperada" name="porcentaje_merma_esperada" type="number" step="1" min="0" max="100"
                  class="w-full border border-[#6E6E6E] p-2" />
              </div>
            </div>

            <div *ngIf="!editId">
              <label class="block font-bold uppercase mb-1">Stock inicial en tienda (piezas)</label>
              <input [(ngModel)]="form.stock_inicial" name="stock_inicial" type="number" min="0"
                class="w-full border border-[#6E6E6E] p-2" />
              <p class="text-[11px] text-[#6E6E6E] mt-0.5">
                Deja en 0 si primero lo vas a fabricar en Produccion, o pon piezas si ya tienes listas para vender.
              </p>
            </div>

            <p *ngIf="msgProducto" class="text-xs font-bold p-2 bg-[#E9DCC9] border-l-4 border-[#8B5A2B]">
              {{ msgProducto }}
            </p>

            <button type="submit" [disabled]="guardandoProd"
              class="w-full bg-[#000000] hover:bg-[#8B5A2B] text-[#F7F7F7] font-bold uppercase py-2.5 tracking-wider transition cursor-pointer">
              {{ guardandoProd ? 'Guardando...' : (editId ? 'Actualizar datos del producto' : 'Guardar producto y armar receta ->') }}
            </button>
          </form>
        </div>

        <!-- PASO 2: CONSTRUCTOR DE RECETA (MATERIALES POR 1 PIEZA) -->
        <div class="bg-white border-2 border-[#8B5A2B] p-5 shadow-sm space-y-4">
          <div class="border-b-2 border-[#000000] pb-2">
            <span class="text-[10px] font-bold uppercase tracking-widest text-[#8B5A2B]">Paso 2 · Ficha Tecnica</span>
            <h2 class="text-base font-black uppercase">
              {{ productoSeleccionado ? 'Receta de: ' + productoSeleccionado.nombre : 'Receta de Materiales' }}
            </h2>
          </div>

          <div *ngIf="!productoSeleccionado" class="py-10 text-center text-xs text-[#6E6E6E] space-y-2">
            <p class="font-bold text-[#000000]">Primero guarda el producto en el Paso 1</p>
            <p>O da clic en <strong>"Editar receta"</strong> en cualquiera de los productos de abajo para agregar o quitar insumos.</p>
          </div>

          <div *ngIf="productoSeleccionado" class="space-y-4">
            <form (ngSubmit)="agregarInsumoReceta()" class="bg-[#F7F7F7] border border-gray-200 p-3 space-y-3 text-xs">
              <div>
                <label class="block font-bold uppercase mb-1">1. Elige el material del almacen</label>
                <select [(ngModel)]="recetaForm.id_materia" name="id_materia" class="w-full border border-[#6E6E6E] p-2 bg-white">
                  <option *ngFor="let m of materias" [value]="m.id_materia">
                    {{ m.nombre }} ({{ m.tipo }}) — Unidad: {{ m.unidad_medida }} · Costo: \${{ m.costo_unitario }}
                  </option>
                </select>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label class="block font-bold uppercase mb-1">
                    2. Cantidad por 1 pieza ({{ unidadMateriaSeleccionada }}) *
                  </label>
                  <input [(ngModel)]="recetaForm.cantidad_por_unidad" name="cantidad_por_unidad"
                    type="number" step="0.01" min="0.01" required placeholder="Ej. 3.5"
                    class="w-full border border-[#6E6E6E] p-2 bg-white font-bold" />
                </div>
                <div>
                  <label class="block font-bold uppercase mb-1">Nota opcional</label>
                  <input [(ngModel)]="recetaForm.notas" name="notas" placeholder="Ej. Corte exterior o broche"
                    class="w-full border border-[#6E6E6E] p-2 bg-white" />
                </div>
              </div>

              <button type="submit"
                class="w-full bg-[#8B5A2B] hover:bg-[#000000] text-[#F7F7F7] font-bold uppercase py-2 tracking-wider transition cursor-pointer">
                + Agregar material a la receta
              </button>
              <p *ngIf="msgReceta" class="text-xs font-bold text-[#8B5A2B]">{{ msgReceta }}</p>
            </form>

            <!-- Tabla de materiales actuales -->
            <div class="overflow-x-auto">
              <table *ngIf="productoSeleccionado.receta?.length" class="w-full text-xs">
                <thead>
                  <tr class="bg-[#000000] text-[#F7F7F7] text-left">
                    <th class="p-2">Material</th>
                    <th class="p-2 text-right">Cantidad</th>
                    <th class="p-2 text-right">Costo</th>
                    <th class="p-2 text-right">Quitar</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let r of productoSeleccionado.receta" class="border-b">
                    <td class="p-2">
                      <span class="font-bold block">{{ r.insumo_nombre }}</span>
                      <span *ngIf="r.notas" class="text-[10px] text-[#6E6E6E]">{{ r.notas }}</span>
                    </td>
                    <td class="p-2 text-right font-semibold">{{ r.cantidad_por_unidad }} {{ r.unidad_medida }}</td>
                    <td class="p-2 text-right">\${{ (r.cantidad_por_unidad * r.costo_unitario) | number:'1.2-2' }}</td>
                    <td class="p-2 text-right">
                      <button type="button" (click)="quitarInsumo(r.id_materia)"
                        class="text-red-700 font-bold underline cursor-pointer">
                        Quitar
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>

              <p *ngIf="!productoSeleccionado.receta?.length" class="text-xs text-center text-[#6E6E6E] py-4 border border-dashed">
                Este producto aun no tiene materiales. Agrega piel, hilo, pegamento o herrajes arriba.
              </p>
            </div>

            <!-- Resumen de rentabilidad automatico -->
            <div class="bg-[#E9DCC9] p-3 text-xs space-y-1 border-l-4 border-[#000000]">
              <div class="flex justify-between">
                <span>Costo de materiales:</span>
                <span class="font-bold">\${{ productoSeleccionado.costo_insumos_estimado | number:'1.2-2' }}</span>
              </div>
              <div class="flex justify-between">
                <span>Mano de obra + Indirectos:</span>
                <span class="font-bold">\${{ (+productoSeleccionado.costo_mano_obra + +productoSeleccionado.gastos_indirectos) | number:'1.2-2' }}</span>
              </div>
              <div class="flex justify-between text-sm font-black border-t border-[#8B5A2B] pt-1">
                <span>Costo Total Unitario:</span>
                <span>\${{ productoSeleccionado.costo_unitario_total | number:'1.2-2' }}</span>
              </div>
              <div class="grid grid-cols-2 gap-2 pt-2 text-[11px]">
                <div class="bg-white p-2 border border-gray-200">
                  <span class="text-[#6E6E6E] block uppercase font-bold">Utilidad Menudeo</span>
                  <span class="font-black text-green-800">
                    \${{ (productoSeleccionado.precio_menudeo - productoSeleccionado.costo_unitario_total) | number:'1.2-2' }}
                  </span>
                </div>
                <div class="bg-white p-2 border border-gray-200">
                  <span class="text-[#6E6E6E] block uppercase font-bold">Utilidad Mayoreo</span>
                  <span class="font-black text-[#8B5A2B]">
                    \${{ (productoSeleccionado.precio_mayoreo - productoSeleccionado.costo_unitario_total) | number:'1.2-2' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- CATALOGO COMPLETO -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div *ngFor="let p of productos" class="bg-white border border-gray-200 shadow-sm flex flex-col justify-between overflow-hidden">
          <div>
            <div class="h-40 bg-[#141414] relative flex items-center justify-center overflow-hidden border-b-2 border-[#8B5A2B]">
              <img *ngIf="p.imagen_url" [src]="p.imagen_url" [alt]="p.nombre" class="w-full h-full object-cover" />
              <div *ngIf="!p.imagen_url" class="text-center">
                <span class="text-2xl font-black tracking-[0.2em] text-[#C68B59] block">FALCO</span>
                <span class="text-[10px] uppercase text-[#E9DCC9]">{{ p.categoria }}</span>
              </div>
              <span class="absolute top-2 left-2 bg-[#000000] text-[#E9DCC9] text-[10px] font-mono px-2 py-0.5">{{ p.codigo }}</span>
              <span class="absolute top-2 right-2 bg-[#8B5A2B] text-[#F7F7F7] text-[10px] font-bold px-2 py-0.5">
                Stock: {{ p.stock_disponible }}
              </span>
            </div>

            <div class="p-4">
              <div class="flex justify-between items-start gap-2">
                <h3 class="text-base font-black leading-tight">{{ p.nombre }}</h3>
                <span class="text-xs font-black text-[#8B5A2B] shrink-0">\${{ p.precio_menudeo }}</span>
              </div>
              <p class="text-xs text-[#6E6E6E] mt-1">{{ p.descripcion }}</p>
              <p class="text-xs font-semibold mt-2">
                Costo unitario: <span class="text-[#000000] font-black">\${{ p.costo_unitario_total }}</span>
                <span class="text-[#6E6E6E]"> · Mayoreo \${{ p.precio_mayoreo }}</span>
              </p>

              <div class="mt-3 border-t pt-2">
                <p class="text-[11px] font-bold uppercase text-[#6E6E6E] mb-1">
                  Receta ({{ p.receta?.length || 0 }} materiales):
                </p>
                <ul *ngIf="p.receta?.length" class="space-y-1 text-xs">
                  <li *ngFor="let r of p.receta" class="flex justify-between border-b border-dashed pb-1">
                    <span>{{ r.insumo_nombre }}</span>
                    <span class="font-bold">{{ r.cantidad_por_unidad }} {{ r.unidad_medida }}</span>
                  </li>
                </ul>
                <p *ngIf="!p.receta?.length" class="text-[11px] italic text-red-700">Sin receta configurada</p>
              </div>
            </div>
          </div>

          <div *ngIf="puedeEditar" class="px-4 py-3 bg-[#F7F7F7] border-t flex gap-2 text-xs">
            <button type="button" (click)="editarProducto(p)"
              class="flex-1 bg-[#000000] hover:bg-[#8B5A2B] text-[#F7F7F7] font-bold uppercase py-1.5 cursor-pointer transition">
              Editar / Foto
            </button>
            <button type="button" (click)="seleccionarSoloReceta(p)"
              class="flex-1 border border-[#8B5A2B] text-[#000000] hover:bg-[#E9DCC9] font-bold uppercase py-1.5 cursor-pointer transition">
              Editar receta
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CatalogoRecetasComponent implements OnInit {
  productos: any[] = [];
  materias: any[] = [];
  puedeEditar = false;
  mostrarEditor = false;

  editId: number | null = null;
  productoSeleccionado: any = null;
  guardandoProd = false;
  subiendoFoto = false;
  msgProducto = '';
  msgReceta = '';

  form: any = this.emptyForm();
  recetaForm: any = { id_materia: 1, cantidad_por_unidad: 1, notas: '' };

  constructor(private api: FalcoApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    const ses = this.api.getSesion();
    this.puedeEditar = !!ses && ['Administrador General', 'Maestro Talabartero'].includes(ses.rol);
    this.cargarTodo();
  }

  emptyForm() {
    return {
      codigo: '',
      nombre: '',
      categoria: 'Fundas',
      descripcion: '',
      imagen_url: '',
      precio_menudeo: 350,
      precio_mayoreo: 260,
      costo_mano_obra: 60,
      gastos_indirectos: 20,
      porcentaje_merma_esperada: 20,
      stock_inicial: 0
    };
  }

  get unidadMateriaSeleccionada(): string {
    const mat = this.materias.find(m => Number(m.id_materia) === Number(this.recetaForm.id_materia));
    return mat ? mat.unidad_medida : 'unidad';
  }

  cargarTodo(mantenerSeleccionId?: number): void {
    this.api.getProductos().subscribe({
      next: (d) => {
        this.productos = d;
        const targetId = mantenerSeleccionId ?? this.productoSeleccionado?.id_producto;
        if (targetId) {
          this.productoSeleccionado = d.find(p => Number(p.id_producto) === Number(targetId)) || null;
        }
        this.cdr.detectChanges();
      }
    });

    this.api.getMateriasPrimas().subscribe({
      next: (m) => {
        this.materias = m;
        if (m.length && !this.materias.some(x => Number(x.id_materia) === Number(this.recetaForm.id_materia))) {
          this.recetaForm.id_materia = m[0].id_materia;
        }
        this.cdr.detectChanges();
      }
    });
  }

  nuevoProducto(): void {
    this.mostrarEditor = true;
    this.editId = null;
    this.productoSeleccionado = null;
    this.msgProducto = '';
    this.msgReceta = '';
    this.form = this.emptyForm();
    this.cdr.detectChanges();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  editarProducto(p: any): void {
    this.mostrarEditor = true;
    this.editId = p.id_producto;
    this.productoSeleccionado = p;
    this.msgProducto = '';
    this.msgReceta = '';
    this.form = {
      codigo: p.codigo,
      nombre: p.nombre,
      categoria: p.categoria,
      descripcion: p.descripcion || '',
      imagen_url: p.imagen_url || '',
      precio_menudeo: p.precio_menudeo,
      precio_mayoreo: p.precio_mayoreo,
      costo_mano_obra: p.costo_mano_obra,
      gastos_indirectos: p.gastos_indirectos,
      porcentaje_merma_esperada: p.porcentaje_merma_esperada,
      stock_inicial: 0
    };
    this.cdr.detectChanges();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  seleccionarSoloReceta(p: any): void {
    this.editarProducto(p);
  }

  cerrarEditor(): void {
    this.mostrarEditor = false;
    this.editId = null;
    this.productoSeleccionado = null;
    this.msgProducto = '';
    this.msgReceta = '';
    this.cdr.detectChanges();
  }

  onSeleccionarFoto(event: Event): void {
    const input = event.target as HTMLInputElement;
    const archivo = input.files?.[0];
    if (!archivo) return;

    this.subiendoFoto = true;
    this.msgProducto = '';
    this.cdr.detectChanges();

    this.api.subirImagenProducto(archivo).subscribe({
      next: (res) => {
        this.subiendoFoto = false;
        this.form.imagen_url = res.imagen_url;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.subiendoFoto = false;
        this.msgProducto = err?.error?.error || 'Error al subir la imagen';
        this.cdr.detectChanges();
      }
    });
  }

  guardarProducto(): void {
    this.msgProducto = '';
    this.guardandoProd = true;

    const req$ = this.editId
      ? this.api.actualizarProducto(this.editId, this.form)
      : this.api.crearProducto(this.form);

    req$.subscribe({
      next: (res) => {
        this.guardandoProd = false;
        const idGuardado = this.editId ?? res.id_producto;
        this.editId = idGuardado;
        this.msgProducto = this.editId
          ? 'Producto guardado en MySQL. Ya puedes armar o ajustar su receta en el Paso 2.'
          : 'Producto creado.';
        this.cargarTodo(idGuardado);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.guardandoProd = false;
        this.msgProducto = err?.error?.error || 'No se pudo guardar el producto';
        this.cdr.detectChanges();
      }
    });
  }

  agregarInsumoReceta(): void {
    if (!this.productoSeleccionado) return;
    this.msgReceta = '';

    this.api.guardarItemReceta(this.productoSeleccionado.id_producto, {
      id_materia: Number(this.recetaForm.id_materia),
      cantidad_por_unidad: Number(this.recetaForm.cantidad_por_unidad),
      notas: this.recetaForm.notas
    }).subscribe({
      next: () => {
        this.msgReceta = 'Material agregado a la receta.';
        this.recetaForm.notas = '';
        this.cargarTodo(this.productoSeleccionado.id_producto);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.msgReceta = err?.error?.error || 'Error al agregar insumo';
        this.cdr.detectChanges();
      }
    });
  }

  quitarInsumo(idMateria: number): void {
    if (!this.productoSeleccionado) return;
    this.api.eliminarItemReceta(this.productoSeleccionado.id_producto, idMateria).subscribe({
      next: () => {
        this.msgReceta = 'Material eliminado de la receta.';
        this.cargarTodo(this.productoSeleccionado.id_producto);
        this.cdr.detectChanges();
      }
    });
  }
}