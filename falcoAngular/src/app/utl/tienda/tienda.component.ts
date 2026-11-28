import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FalcoApiService, ItemCarrito, UsuarioSesion } from '../../services/falco-api.service';

@Component({
  selector: 'app-tienda',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="space-y-6 pb-8">
      <!-- Banner Hero Principal con Imagen de Fondo -->
      <section class="relative overflow-hidden rounded-2xl bg-[#0D0D0D] text-[#F7F7F7] border-b-4 border-[#8B5A2B] shadow-xl min-h-[340px] sm:min-h-[380px] flex items-center">
        <img
          src="/banner-falco.jpg"
          alt="FALCO Talabarteria Artesanal en Piel"
          (error)="bannerError = true"
          [class.hidden]="bannerError"
          class="absolute inset-0 w-full h-full object-cover object-center scale-102" />

        <div class="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0D0D0D]/85 to-[#0D0D0D]/35"></div>
        <div class="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/80 via-transparent to-transparent"></div>

        <div class="relative z-10 w-full p-6 sm:p-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div class="max-w-xl">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-xs border border-[#C68B59]/60 text-[10px] font-bold uppercase tracking-[0.22em] text-[#C68B59]">
              <span class="w-1.5 h-1.5 rounded-full bg-[#C68B59] animate-pulse"></span>
              Hecho a mano · Leon, Guanajuato
            </div>

            <h1 class="text-3xl sm:text-5xl font-black uppercase tracking-tight mt-4 leading-[1.02] drop-shadow">
              Piel autentica que <span class="text-[#C68B59]">dura toda la vida</span>
            </h1>

            <p class="text-xs sm:text-sm text-[#E9DCC9] mt-3 leading-relaxed max-w-lg">
              Carteras, mochilas, fundas y accesorios elaborados pieza por pieza en nuestro taller artesanal. Compra directo de fabrica o solicita un pedido personalizado con 50% de anticipo.
              <strong class="text-white block mt-1">Nota: Todos los pedidos se recogen directamente en nuestro almacen o sucursales en Leon, Gto. (sin envios a domicilio actualmente).</strong>
            </p>

            <div class="flex flex-wrap items-center gap-3 mt-5">
              <button type="button" (click)="irAlCatalogo()"
                class="px-5 py-2.5 rounded-lg bg-[#8B5A2B] hover:bg-[#C68B59] text-white text-xs font-black uppercase tracking-wider shadow-lg transition cursor-pointer">
                Explorar Catalogo
              </button>
              <button type="button" (click)="abrirModalPersonalizado()"
                class="px-4 py-2.5 rounded-lg bg-white text-[#0D0D0D] hover:bg-[#E9DCC9] text-xs font-black uppercase tracking-wider shadow-lg transition cursor-pointer">
                Pedido Personalizado (50% Anticipo)
              </button>
            </div>

            <div class="flex flex-wrap gap-x-5 gap-y-2 mt-5 text-[11px] text-[#E9DCC9]/90 font-medium">
              <span class="inline-flex items-center gap-1.5">
                <svg class="w-3.5 h-3.5 text-[#C68B59]" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                100% Piel Vacuna
              </span>
              <span class="inline-flex items-center gap-1.5">
                <svg class="w-3.5 h-3.5 text-[#C68B59]" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                Recoleccion unicamente en Almacen / Sucursales
              </span>
              <span class="inline-flex items-center gap-1.5">
                <svg class="w-3.5 h-3.5 text-[#C68B59]" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
                Pedidos Personalizados para todos (50% Anticipo)
              </span>
            </div>
          </div>

          <!-- Switch Menudeo / Mayoreo -->
          <div class="bg-black/75 backdrop-blur-md border border-[#C68B59]/40 rounded-xl p-4 flex flex-col items-start lg:items-end gap-2 shrink-0 shadow-lg">
            <span class="text-[10px] font-bold uppercase tracking-widest text-[#E9DCC9]/80">Tarifa activa</span>
            <div class="inline-flex rounded-lg bg-[#0D0D0D] p-1 border border-[#8B5A2B]/50 text-xs font-bold uppercase">
              <button type="button" (click)="cambiarTipoPrecio('Menudeo')"
                [ngClass]="tipoPrecio === 'Menudeo' ? 'bg-[#8B5A2B] text-white shadow' : 'text-[#E9DCC9]/75 hover:text-white'"
                class="px-4 py-1.5 rounded-md transition cursor-pointer">
                Menudeo
              </button>
              <button type="button" (click)="cambiarTipoPrecio('Mayoreo')"
                [ngClass]="tipoPrecio === 'Mayoreo' ? 'bg-[#8B5A2B] text-white shadow' : 'text-[#E9DCC9]/75 hover:text-white'"
                class="px-4 py-1.5 rounded-md transition cursor-pointer">
                Mayoreo (6+ pzas)
              </button>
            </div>
            <p class="text-[11px] text-[#C68B59] font-medium">
              {{ tipoPrecio === 'Mayoreo' ? 'Tarifa mayorista activa (minimo 6 piezas)' : 'Precio directo al publico sin minimo' }}
            </p>
          </div>
        </div>
      </section>

      <!-- Barra de Filtros y Buscador -->
      <div id="catalogo" class="bg-white rounded-xl border border-gray-200 p-3.5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3 scroll-mt-24">
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <button type="button" (click)="seleccionarCategoria('Todas')"
            [ngClass]="categoriaActiva === 'Todas' ? 'bg-[#0D0D0D] text-white border-[#0D0D0D] shadow-sm' : 'bg-[#FAF8F5] text-[#262626] border-gray-200 hover:border-[#8B5A2B]'"
            class="px-3.5 py-1.5 rounded-full font-bold uppercase border transition cursor-pointer">
            Todas ({{ productos.length }})
          </button>
          <button *ngFor="let cat of categorias" type="button" (click)="seleccionarCategoria(cat)"
            [ngClass]="categoriaActiva === cat ? 'bg-[#0D0D0D] text-white border-[#0D0D0D] shadow-sm' : 'bg-[#FAF8F5] text-[#262626] border-gray-200 hover:border-[#8B5A2B]'"
            class="px-3.5 py-1.5 rounded-full font-bold uppercase border transition cursor-pointer">
            {{ cat }}
          </button>
        </div>

        <div class="relative w-full md:w-72">
          <svg class="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"/>
          </svg>
          <input [(ngModel)]="busqueda" (ngModelChange)="refrescarVista()" name="busqueda"
            placeholder="Buscar mochila, cartera, funda..."
            class="w-full pl-9 pr-8 py-2 rounded-lg border border-gray-300 bg-[#FAF8F5] text-xs focus:bg-white focus:outline-none focus:border-[#8B5A2B] transition" />
          <button *ngIf="busqueda" type="button" (click)="limpiarBusqueda()"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black text-xs font-bold cursor-pointer">
            ✕
          </button>
        </div>
      </div>

      <!-- Toast de feedback rapido -->
      <div *ngIf="toastMsg" class="bg-[#0D0D0D] text-[#F7F7F7] border-l-4 border-[#C68B59] rounded-lg px-4 py-2.5 text-xs font-semibold flex items-center justify-between shadow-sm">
        <span>{{ toastMsg }}</span>
        <button type="button" (click)="toastMsg = ''; refrescarVista()" class="text-[#C68B59] font-bold ml-4 cursor-pointer">OK</button>
      </div>

      <!-- Grid Catalogo + Carrito -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <!-- Productos -->
        <div class="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <article *ngFor="let p of productosFiltrados"
            class="group bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-[#C68B59] transition-all duration-200 flex flex-col justify-between overflow-hidden">
            <div>
              <div class="h-52 bg-[#141414] relative flex items-center justify-center overflow-hidden">
                <img *ngIf="p.imagen_url" [src]="p.imagen_url" [alt]="p.nombre"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div *ngIf="!p.imagen_url" class="text-center px-4">
                  <span class="text-3xl font-black tracking-[0.2em] text-[#C68B59] block">FALCO</span>
                  <span class="text-[11px] uppercase tracking-widest text-[#E9DCC9]">{{ p.categoria }}</span>
                </div>

                <span class="absolute top-2.5 left-2.5 bg-black/80 text-[#E9DCC9] text-[10px] font-mono px-2 py-0.5 rounded">
                  {{ p.codigo }}
                </span>
                <span [ngClass]="p.stock_disponible > 0 ? 'bg-emerald-700 text-white' : 'bg-red-700 text-white'"
                  class="absolute top-2.5 right-2.5 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full shadow-sm">
                  {{ p.stock_disponible > 0 ? p.stock_disponible + ' disponibles' : 'Agotado' }}
                </span>

                <button type="button" (click)="abrirDetalle(p)"
                  class="absolute bottom-2.5 right-2.5 bg-white/95 hover:bg-[#0D0D0D] hover:text-white text-[#0D0D0D] text-[10px] font-bold uppercase px-2.5 py-1 rounded-md shadow transition cursor-pointer">
                  Ver detalle
                </button>

                <span *ngIf="cantidadEnCarrito(p.id_producto) > 0"
                  class="absolute bottom-2.5 left-2.5 bg-[#8B5A2B] text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow">
                  En tu pedido: {{ cantidadEnCarrito(p.id_producto) }}
                </span>
              </div>

              <div class="p-4">
                <p class="text-[10px] font-extrabold uppercase tracking-wider text-[#8B5A2B]">{{ p.categoria }}</p>
                <h2 class="text-base font-black text-[#0D0D0D] mt-0.5 leading-snug">{{ p.nombre }}</h2>
                <p class="text-xs text-[#6E6E6E] mt-1.5 line-clamp-2 leading-relaxed">
                  {{ p.descripcion || 'Pieza artesanal en piel vacuna autentica con acabados a mano.' }}
                </p>
              </div>
            </div>

            <div class="px-4 pb-4 pt-3 border-t border-gray-100 bg-[#FAF8F5]/60 flex items-center justify-between gap-2">
              <div>
                <p class="text-[10px] uppercase font-bold text-[#6E6E6E]">
                  {{ tipoPrecio }}
                  <span *ngIf="tipoPrecio === 'Menudeo' && p.precio_mayoreo < p.precio_menudeo" class="text-[#8B5A2B] font-semibold">
                    · May. \${{ p.precio_mayoreo | number:'1.0-0' }}
                  </span>
                </p>
                <p class="text-xl font-black text-[#0D0D0D]">
                  \${{ (tipoPrecio === 'Mayoreo' ? p.precio_mayoreo : p.precio_menudeo) | number:'1.2-2' }}
                </p>
              </div>
              <button type="button" (click)="agregarAlCarrito(p)" [disabled]="p.stock_disponible <= 0"
                [ngClass]="p.stock_disponible > 0 ? 'bg-[#0D0D0D] hover:bg-[#8B5A2B] text-white cursor-pointer shadow-sm' : 'bg-gray-200 text-gray-500 cursor-not-allowed'"
                class="px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide transition">
                {{ p.stock_disponible > 0 ? '+ Agregar' : 'Sin stock' }}
              </button>
            </div>
          </article>

          <div *ngIf="!productosFiltrados.length" class="sm:col-span-2 bg-white rounded-xl border border-gray-200 p-10 text-center space-y-2">
            <p class="text-sm font-black text-[#0D0D0D]">No encontramos productos con ese filtro</p>
            <button type="button" (click)="resetearFiltros()"
              class="mt-2 px-4 py-1.5 rounded-lg bg-[#0D0D0D] text-white text-xs font-bold uppercase cursor-pointer">
              Ver todo el catalogo
            </button>
          </div>
        </div>

        <!-- Carrito lateral con Scroll Interno, Datos, Sucursales y Forma de Pago -->
        <aside class="bg-white rounded-xl border-2 border-[#0D0D0D] p-5 shadow-md sticky top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
          <div class="flex items-center justify-between border-b-2 border-[#8B5A2B] pb-3 mb-4">
            <h2 class="text-sm font-black uppercase tracking-wider">Tu Pedido ({{ totalPiezas }})</h2>
            <button *ngIf="carrito.length" type="button" (click)="vaciarCarrito()"
              class="text-[11px] text-red-700 hover:text-red-900 font-bold underline cursor-pointer">
              Vaciar
            </button>
          </div>

          <div *ngIf="tipoPrecio === 'Mayoreo' && carrito.length" class="mb-4 p-3 rounded-lg bg-[#FAF8F5] border border-[#E9DCC9] text-xs">
            <div class="flex justify-between font-bold mb-1">
              <span class="text-[#8B5A2B]">Meta Mayoreo (6 pzas)</span>
              <span>{{ totalPiezas }} / 6</span>
            </div>
            <div class="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div class="h-full transition-all duration-300"
                [ngClass]="totalPiezas >= 6 ? 'bg-emerald-600' : 'bg-[#8B5A2B]'"
                [style.width.%]="(totalPiezas >= 6 ? 100 : (totalPiezas / 6) * 100)"></div>
            </div>
          </div>

          <div *ngIf="!carrito.length" class="py-6 text-center space-y-2">
            <p class="text-xs font-bold text-[#0D0D0D]">Tu carrito esta vacio</p>
            <p class="text-[11px] text-[#6E6E6E]">Agrega piezas del catalogo o solicita un pedido personalizado (50% de anticipo).</p>
            <button type="button" (click)="abrirModalPersonalizado()"
              class="mt-2 w-full py-2 rounded-lg border border-[#8B5A2B] text-[#8B5A2B] hover:bg-[#8B5A2B] hover:text-white text-[11px] font-bold uppercase transition cursor-pointer">
              + Solicitar Pedido Personalizado
            </button>
          </div>

          <div *ngIf="carrito.length" class="space-y-3.5">
            <div class="max-h-48 overflow-y-auto pr-1 space-y-2">
              <div *ngFor="let item of carrito" class="border border-gray-100 rounded-lg p-2.5 bg-[#FAF8F5]/70 text-xs flex justify-between items-center gap-2">
                <div class="flex-1 min-w-0">
                  <p class="font-bold text-[#0D0D0D] leading-tight truncate">{{ item.nombre }}</p>
                  <p class="text-[11px] text-[#6E6E6E]">
                    \${{ (tipoPrecio === 'Mayoreo' ? item.precio_mayoreo : item.precio_menudeo) | number:'1.2-2' }} c/u
                  </p>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <button type="button" (click)="cambiarCantidad(item, -1)"
                    class="w-6 h-6 rounded border border-gray-300 bg-white font-bold cursor-pointer">-</button>
                  <span class="w-5 text-center font-black">{{ item.cantidad }}</span>
                  <button type="button" (click)="cambiarCantidad(item, 1)"
                    class="w-6 h-6 rounded border border-gray-300 bg-white font-bold cursor-pointer">+</button>
                </div>
              </div>
            </div>

            <!-- Datos obligatorios del comprador -->
            <div class="space-y-2 pt-2 border-t border-gray-200">
              <p class="text-[10px] font-black uppercase tracking-wider text-[#8B5A2B]">1. Tus datos para recoger *</p>
              <input [(ngModel)]="nombreComprador" name="nombreComprador" placeholder="Nombre completo de quien recoge *"
                class="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:outline-none focus:border-[#8B5A2B]" />
              <input [(ngModel)]="telefonoComprador" name="telefonoComprador" placeholder="Telefono / WhatsApp de contacto *"
                class="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:outline-none focus:border-[#8B5A2B]" />
            </div>

            <!-- Seleccion de Sucursal -->
            <div class="space-y-1.5">
              <p class="text-[10px] font-black uppercase tracking-wider text-[#8B5A2B]">2. Elige almacen / sucursal de recoleccion *</p>
              <p class="text-[10px] text-[#6E6E6E]">Todos los pedidos se recogen directamente en almacen o sucursal FALCO:</p>
              <div class="space-y-1.5">
                <label *ngFor="let suc of sucursales"
                  [ngClass]="sucursalSeleccionada === suc.texto ? 'border-[#8B5A2B] bg-[#FAF8F5]' : 'border-gray-200'"
                  class="flex items-start gap-2 p-2 rounded-lg border cursor-pointer text-[11px] transition">
                  <input type="radio" name="sucursal" [value]="suc.texto" [(ngModel)]="sucursalSeleccionada" (ngModelChange)="refrescarVista()" class="mt-0.5 accent-[#8B5A2B]" />
                  <div>
                    <p class="font-bold text-[#0D0D0D] leading-tight">{{ suc.nombre }}</p>
                    <p class="text-[10px] text-[#6E6E6E]">{{ suc.direccion }}</p>
                  </div>
                </label>
              </div>
            </div>

            <!-- Forma de pago -->
            <div class="space-y-1.5">
              <p class="text-[10px] font-black uppercase tracking-wider text-[#8B5A2B]">3. Forma de pago *</p>
              <div class="grid grid-cols-2 gap-2 text-[11px] font-bold">
                <button type="button" (click)="metodoPago = 'Pagar al recoger'; refrescarVista()"
                  [ngClass]="metodoPago === 'Pagar al recoger' ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]' : 'bg-white text-[#0D0D0D] border-gray-300'"
                  class="p-2 rounded-lg border text-center cursor-pointer transition">
                  Pagar al recoger
                </button>
                <button type="button" (click)="metodoPago = 'Pagar ahora'; refrescarVista()"
                  [ngClass]="metodoPago === 'Pagar ahora' ? 'bg-[#0D0D0D] text-white border-[#0D0D0D]' : 'bg-white text-[#0D0D0D] border-gray-300'"
                  class="p-2 rounded-lg border text-center cursor-pointer transition">
                  Pagar ahora
                </button>
              </div>
            </div>

            <!-- Datos de Tarjeta (solo si elige Pagar ahora) -->
            <div *ngIf="metodoPago === 'Pagar ahora'" class="bg-[#FAF8F5] border border-[#C68B59]/60 rounded-lg p-3 space-y-2 text-xs">
              <p class="text-[10px] font-black uppercase tracking-wider text-[#8B5A2B]">Datos de tarjeta (Pago seguro)</p>
              <input [(ngModel)]="tarjetaCarrito.titular" name="tc_titular" placeholder="Nombre en la tarjeta *"
                class="w-full rounded border border-gray-300 bg-white px-2.5 py-1.5 text-xs" />
              <input [(ngModel)]="tarjetaCarrito.numero" name="tc_numero" maxlength="19" placeholder="Numero de tarjeta (16 digitos) *"
                class="w-full rounded border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-mono" />
              <div class="grid grid-cols-2 gap-2">
                <input [ngModel]="tarjetaCarrito.vencimiento" (ngModelChange)="formatearVencimiento(tarjetaCarrito, $event)" name="tc_venc" maxlength="5" placeholder="MM/AA *"
                  class="w-full rounded border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-mono" />
                <input [(ngModel)]="tarjetaCarrito.cvv" name="tc_cvv" maxlength="4" type="password" placeholder="CVV *"
                  class="w-full rounded border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-mono" />
              </div>
            </div>

            <div class="bg-[#E9DCC9]/70 rounded-lg p-3 text-xs space-y-1 border border-[#C68B59]/40">
              <div class="flex justify-between">
                <span>Modalidad:</span>
                <span class="font-bold">{{ tipoPrecio }} ({{ totalPiezas }} pzas)</span>
              </div>
              <div class="flex justify-between">
                <span>Pago:</span>
                <span class="font-bold">{{ metodoPago }}</span>
              </div>
              <div class="flex justify-between text-base font-black text-[#0D0D0D] border-t border-[#8B5A2B]/40 pt-1.5 mt-1">
                <span>Total:</span>
                <span>\${{ totalCarrito | number:'1.2-2' }}</span>
              </div>
            </div>

            <p *ngIf="errorMsg" class="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
              {{ errorMsg }}
            </p>

            <button type="button" (click)="confirmarCompra()" [disabled]="procesando"
              class="w-full rounded-lg bg-[#0D0D0D] hover:bg-[#8B5A2B] disabled:bg-gray-400 text-white font-bold uppercase py-3 text-xs tracking-wider transition cursor-pointer shadow-sm">
              {{ sesion ? (procesando ? 'Procesando pago...' : (metodoPago === 'Pagar ahora' ? 'Pagar y Confirmar Pedido' : 'Confirmar Pedido')) : 'Iniciar sesion para comprar' }}
            </button>
          </div>

          <div *ngIf="exitoMsg" class="mt-4 text-xs bg-emerald-50 border border-emerald-300 rounded-lg p-3 space-y-2">
            <p class="font-bold text-emerald-900">{{ exitoMsg }}</p>
            <a routerLink="/utl/mis-pedidos"
              class="inline-block text-[11px] font-black uppercase text-emerald-800 underline hover:text-black">
              Ver seguimiento en Mis Pedidos ->
            </a>
          </div>
        </aside>
      </div>

      <!-- Modal Vista Rapida de Producto -->
      <div *ngIf="productoDetalle" (click)="cerrarDetalle()"
        class="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div (click)="$event.stopPropagation()"
          class="bg-white rounded-xl max-w-2xl w-full overflow-hidden shadow-2xl border border-[#8B5A2B]/40 grid grid-cols-1 sm:grid-cols-2">
          <div class="h-64 sm:h-auto bg-[#141414] flex items-center justify-center relative">
            <img *ngIf="productoDetalle.imagen_url" [src]="productoDetalle.imagen_url" [alt]="productoDetalle.nombre"
              class="w-full h-full object-cover" />
            <div *ngIf="!productoDetalle.imagen_url" class="text-center p-6">
              <span class="text-4xl font-black tracking-[0.2em] text-[#C68B59] block">FALCO</span>
              <span class="text-xs uppercase tracking-widest text-[#E9DCC9]">{{ productoDetalle.categoria }}</span>
            </div>
          </div>

          <div class="p-6 flex flex-col justify-between gap-4">
            <div>
              <div class="flex items-start justify-between gap-2">
                <p class="text-[11px] font-extrabold uppercase tracking-wider text-[#8B5A2B]">{{ productoDetalle.categoria }}</p>
                <button type="button" (click)="cerrarDetalle()" class="text-gray-400 hover:text-black font-black text-sm cursor-pointer">✕</button>
              </div>
              <h3 class="text-xl font-black text-[#0D0D0D] mt-1">{{ productoDetalle.nombre }}</h3>
              <p class="text-xs text-[#6E6E6E] mt-2 leading-relaxed">
                {{ productoDetalle.descripcion || 'Pieza artesanal en piel vacuna de primera calidad fabricada en Leon, Gto.' }}
              </p>

              <div class="grid grid-cols-2 gap-2 mt-4">
                <div class="p-2.5 rounded-lg bg-[#FAF8F5] border border-gray-200">
                  <p class="text-[10px] font-bold uppercase text-[#6E6E6E]">Menudeo</p>
                  <p class="text-base font-black text-[#0D0D0D]">\${{ productoDetalle.precio_menudeo | number:'1.2-2' }}</p>
                </div>
                <div class="p-2.5 rounded-lg bg-[#FAF8F5] border border-[#E9DCC9]">
                  <p class="text-[10px] font-bold uppercase text-[#8B5A2B]">Mayoreo (6+)</p>
                  <p class="text-base font-black text-[#8B5A2B]">\${{ productoDetalle.precio_mayoreo | number:'1.2-2' }}</p>
                </div>
              </div>
            </div>

            <div class="flex gap-2">
              <button type="button" (click)="agregarAlCarrito(productoDetalle); cerrarDetalle()"
                [disabled]="productoDetalle.stock_disponible <= 0"
                class="flex-1 rounded-lg bg-[#0D0D0D] hover:bg-[#8B5A2B] disabled:bg-gray-300 text-white py-2.5 text-xs font-bold uppercase cursor-pointer transition">
                + Agregar al pedido
              </button>
              <button type="button" (click)="cerrarDetalle()"
                class="px-4 rounded-lg border border-gray-300 text-xs font-bold uppercase hover:bg-gray-100 cursor-pointer">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Pedido Personalizado (Para cualquier persona o empresa) -->
      <div *ngIf="modalPersonalizado" (click)="cerrarModalPersonalizado()"
        class="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
        <div (click)="$event.stopPropagation()"
          class="bg-white rounded-2xl max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border-2 border-[#8B5A2B]">
          <div class="bg-[#0D0D0D] text-white px-6 py-4 flex items-center justify-between border-b-2 border-[#8B5A2B] sticky top-0 z-10">
            <div>
              <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C68B59]">Para cualquier cliente o empresa</p>
              <h3 class="text-lg font-black uppercase">Pedido Personalizado FALCO</h3>
            </div>
            <button type="button" (click)="cerrarModalPersonalizado()" class="text-[#E9DCC9] hover:text-white font-black text-base cursor-pointer">✕</button>
          </div>

          <div class="p-6 space-y-4 text-xs">
            <p class="text-[#6E6E6E]">
              Cualquier persona o empresa puede armar su pedido personalizado combinando los productos que necesite: <strong>minimo 5 piezas por producto</strong> y <strong>minimo 20 piezas en total</strong> con tarifa de Mayoreo. Se requiere <strong>50% de anticipo</strong> para iniciar produccion y el <strong>50% restante al recoger en almacen/sucursal</strong>.
            </p>

            <!-- Selector para agregar productos al lote con su especificacion individual -->
            <div class="bg-[#FAF8F5] border border-gray-200 rounded-xl p-3.5 space-y-2.5">
              <p class="text-[10px] font-black uppercase tracking-wider text-[#8B5A2B]">1. Agregar productos y su personalizacion *</p>
              <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                <div class="sm:col-span-9">
                  <label class="block text-[10px] font-bold uppercase text-[#6E6E6E] mb-1">Producto</label>
                  <select [(ngModel)]="persNuevoProductoId" name="pers_prod_sel" class="w-full border border-gray-300 rounded-lg p-2 bg-white">
                    <option *ngFor="let p of productos" [value]="p.id_producto">
                      {{ p.nombre }} — \${{ p.precio_mayoreo | number:'1.2-2' }}
                    </option>
                  </select>
                </div>
                <div class="sm:col-span-3">
                  <label class="block text-[10px] font-bold uppercase text-[#6E6E6E] mb-1">Cant. (min. 5)</label>
                  <input [(ngModel)]="persNuevaCantidad" name="pers_cant_sel" type="number" min="5"
                    class="w-full border border-gray-300 rounded-lg p-2 bg-white" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                <div class="sm:col-span-9">
                  <label class="block text-[10px] font-bold uppercase text-[#6E6E6E] mb-1">Especificaciones para este producto *</label>
                  <input [(ngModel)]="persNuevaNota" name="pers_nota_sel"
                    placeholder="Ej. Grabado laser en la solapa, color miel, cierre dorado..."
                    class="w-full border border-gray-300 rounded-lg p-2 bg-white" />
                </div>
                <div class="sm:col-span-3">
                  <button type="button" (click)="agregarProductoPersonalizado()"
                    class="w-full py-2 rounded-lg bg-[#0D0D0D] hover:bg-[#8B5A2B] text-white font-bold uppercase cursor-pointer transition">
                    + Add
                  </button>
                </div>
              </div>

              <!-- Lista de productos agregados con su nota individual -->
              <div *ngIf="persItems.length" class="space-y-1.5 pt-2 border-t border-gray-200">
                <div *ngFor="let it of persItems" class="flex items-start justify-between gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
                  <div class="min-w-0 flex-1">
                    <p class="font-bold text-[#0D0D0D] truncate">{{ it.nombre }}</p>
                    <p class="text-[10px] text-[#6E6E6E]">\${{ it.precio_mayoreo | number:'1.2-2' }} c/u · Subtotal: \${{ (it.precio_mayoreo * it.cantidad) | number:'1.2-2' }}</p>
                    <p class="text-[10px] text-[#8B5A2B] italic mt-0.5">Personalizacion: "{{ it.nota }}"</p>
                  </div>
                  <div class="flex items-center gap-1 shrink-0 pt-0.5">
                    <button type="button" (click)="cambiarCantidadPers(it, -1)" [disabled]="it.cantidad <= 5"
                      class="w-6 h-6 rounded border border-gray-300 bg-white font-bold disabled:opacity-40 cursor-pointer">-</button>
                    <span class="w-7 text-center font-black">{{ it.cantidad }}</span>
                    <button type="button" (click)="cambiarCantidadPers(it, 1)"
                      class="w-6 h-6 rounded border border-gray-300 bg-white font-bold cursor-pointer">+</button>
                    <button type="button" (click)="quitarProductoPersonalizado(it.id_producto)"
                      class="ml-1 text-red-700 hover:text-red-900 font-black px-1 cursor-pointer">✕</button>
                  </div>
                </div>
              </div>

              <!-- Barra de progreso meta 20 piezas -->
              <div class="pt-1">
                <div class="flex justify-between text-[11px] font-bold mb-1">
                  <span [ngClass]="totalPiezasPersonalizado >= 20 ? 'text-emerald-700' : 'text-[#8B5A2B]'">
                    {{ totalPiezasPersonalizado >= 20 ? 'Meta de 20 piezas cumplida!' : 'Faltan ' + (20 - totalPiezasPersonalizado) + ' pieza(s) para el minimo de 20' }}
                  </span>
                  <span>{{ totalPiezasPersonalizado }} / 20 pzas</span>
                </div>
                <div class="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div class="h-full transition-all duration-300"
                    [ngClass]="totalPiezasPersonalizado >= 20 ? 'bg-emerald-600' : 'bg-[#8B5A2B]'"
                    [style.width.%]="totalPiezasPersonalizado >= 20 ? 100 : (totalPiezasPersonalizado / 20) * 100"></div>
                </div>
              </div>
            </div>

            <!-- Datos de contacto y sucursal -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-[10px] font-bold uppercase text-[#6E6E6E] mb-1">Nombre completo o Empresa *</label>
                <input [(ngModel)]="persForm.empresa" name="pers_emp" placeholder="Ej. Juan Perez / Hotel Leon"
                  class="w-full border border-gray-300 rounded-lg p-2" />
              </div>

              <div>
                <label class="block text-[10px] font-bold uppercase text-[#6E6E6E] mb-1">Telefono / WhatsApp *</label>
                <input [(ngModel)]="persForm.telefono" name="pers_tel" placeholder="477-000-0000"
                  class="w-full border border-gray-300 rounded-lg p-2" />
              </div>

              <div class="sm:col-span-2">
                <label class="block text-[10px] font-bold uppercase text-[#6E6E6E] mb-1">Almacen / Sucursal de recoleccion *</label>
                <select [(ngModel)]="persForm.sucursal" name="pers_suc" class="w-full border border-gray-300 rounded-lg p-2 bg-white">
                  <option *ngFor="let s of sucursales" [value]="s.texto">{{ s.nombre }} — {{ s.direccion }}</option>
                </select>
              </div>
            </div>

            <!-- Datos de Tarjeta para Anticipo 50% -->
            <div class="bg-[#FAF8F5] border border-[#C68B59]/60 rounded-xl p-3.5 space-y-2.5">
              <p class="text-[10px] font-black uppercase tracking-wider text-[#8B5A2B]">2. Pago de Anticipo (50%) con Tarjeta *</p>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input [(ngModel)]="tarjetaPers.titular" name="tp_titular" placeholder="Nombre del titular *"
                  class="w-full border border-gray-300 bg-white rounded-lg p-2" />
                <input [(ngModel)]="tarjetaPers.numero" name="tp_numero" maxlength="19" placeholder="Numero de tarjeta (16 digitos) *"
                  class="w-full border border-gray-300 bg-white rounded-lg p-2 font-mono" />
                <input [ngModel]="tarjetaPers.vencimiento" (ngModelChange)="formatearVencimiento(tarjetaPers, $event)" name="tp_venc" maxlength="5" placeholder="Vencimiento MM/AA *"
                  class="w-full border border-gray-300 bg-white rounded-lg p-2 font-mono" />
                <input [(ngModel)]="tarjetaPers.cvv" name="tp_cvv" maxlength="4" type="password" placeholder="CVV (3 o 4 digitos) *"
                  class="w-full border border-gray-300 bg-white rounded-lg p-2 font-mono" />
              </div>
            </div>

            <!-- Desglose 50% Anticipo / 50% Entrega -->
            <div class="bg-[#E9DCC9]/50 border border-[#C68B59]/50 rounded-xl p-3.5 space-y-1">
              <div class="flex justify-between">
                <span>Total estimado ({{ totalPiezasPersonalizado }} pzas):</span>
                <span class="font-black">\${{ totalPersonalizado | number:'1.2-2' }}</span>
              </div>
              <div class="flex justify-between text-[#8B5A2B] font-bold">
                <span>Anticipo a cobrar ahora (50%):</span>
                <span>\${{ anticipoPersonalizado | number:'1.2-2' }}</span>
              </div>
              <div class="flex justify-between text-[#6E6E6E]">
                <span>Restante al entregar en almacen/sucursal (50%):</span>
                <span class="font-bold">\${{ anticipoPersonalizado | number:'1.2-2' }}</span>
              </div>
            </div>

            <p *ngIf="persError" class="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
              {{ persError }}
            </p>

            <div class="flex gap-2 pt-1">
              <button type="button" (click)="enviarPedidoPersonalizado()" [disabled]="persProcesando"
                class="flex-1 rounded-lg bg-[#0D0D0D] hover:bg-[#8B5A2B] disabled:bg-gray-400 text-white py-3 font-black uppercase tracking-wider cursor-pointer transition">
                {{ sesion ? (persProcesando ? 'Procesando pago...' : 'Pagar Anticipo 50% y Enviar Pedido') : 'Iniciar sesion para solicitar' }}
              </button>
              <button type="button" (click)="cerrarModalPersonalizado()"
                class="px-4 rounded-lg border border-gray-300 font-bold uppercase hover:bg-gray-100 cursor-pointer">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class TiendaComponent implements OnInit {
  productos: any[] = [];
  carrito: ItemCarrito[] = [];
  sesion: UsuarioSesion | null = null;
  tipoPrecio: 'Menudeo' | 'Mayoreo' = 'Menudeo';
  categoriaActiva = 'Todas';
  busqueda = '';
  errorMsg = '';
  exitoMsg = '';
  toastMsg = '';
  procesando = false;
  productoDetalle: any = null;
  bannerError = false;

  // Sucursales FALCO (Leon, Gto.)
  sucursales = [
    {
      nombre: 'Taller Matriz Zona Piel (Almacen)',
      direccion: 'Blvd. Hilario Medina #412, Col. Zona Piel, Leon, Gto.',
      texto: 'Taller Matriz Zona Piel - Blvd. Hilario Medina #412, Zona Piel, Leon, Gto.'
    },
    {
      nombre: 'Sucursal Centro Historico',
      direccion: 'Calle Francisco I. Madero #218, Zona Centro, Leon, Gto.',
      texto: 'Sucursal Centro Historico - Calle Madero #218, Zona Centro, Leon, Gto.'
    },
    {
      nombre: 'Sucursal Norte / Plaza Mayor',
      direccion: 'Blvd. Juan Alonso de Torres #2002 Local 14, Leon, Gto.',
      texto: 'Sucursal Norte - Blvd. Juan Alonso de Torres #2002 Local 14, Leon, Gto.'
    }
  ];

  nombreComprador = '';
  telefonoComprador = '';
  sucursalSeleccionada = 'Taller Matriz Zona Piel - Blvd. Hilario Medina #412, Zona Piel, Leon, Gto.';
  metodoPago: 'Pagar al recoger' | 'Pagar ahora' = 'Pagar al recoger';

  tarjetaCarrito = { titular: '', numero: '', vencimiento: '', cvv: '' };
  tarjetaPers = { titular: '', numero: '', vencimiento: '', cvv: '' };

  // Modal Pedido Personalizado (Multi-producto con nota individual)
  modalPersonalizado = false;
  persProcesando = false;
  persError = '';
  persNuevoProductoId = 0;
  persNuevaCantidad = 5;
  persNuevaNota = '';
  persItems: { id_producto: number; nombre: string; precio_mayoreo: number; cantidad: number; nota: string }[] = [];
  persForm = {
    empresa: '',
    telefono: '',
    sucursal: 'Taller Matriz Zona Piel - Blvd. Hilario Medina #412, Zona Piel, Leon, Gto.'
  };

  constructor(
    private api: FalcoApiService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.sesion = this.api.getSesion();
    if (this.sesion) {
      this.nombreComprador = this.sesion.nombre_completo || '';
      this.telefonoComprador = this.sesion.telefono || '';
      this.persForm.empresa = this.sesion.nombre_completo || '';
      this.persForm.telefono = this.sesion.telefono || '';
      this.tarjetaCarrito.titular = this.sesion.nombre_completo || '';
      this.tarjetaPers.titular = this.sesion.nombre_completo || '';
    }
    this.carrito = this.api.getCarrito();
    this.cargarCatalogo();
  }

  cargarCatalogo(): void {
    this.api.getCatalogoPublico().subscribe({
      next: (d) => {
        this.productos = d || [];
        if (this.productos.length && !this.persNuevoProductoId) {
          this.persNuevoProductoId = this.productos[0].id_producto;
        }
        this.cdr.detectChanges();
      }
    });
  }

  irAlCatalogo(): void {
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
  }

  abrirModalPersonalizado(): void {
    this.persError = '';
    this.persNuevaNota = '';
    if (this.productos.length && !this.persNuevoProductoId) {
      this.persNuevoProductoId = this.productos[0].id_producto;
    }
    this.modalPersonalizado = true;
    this.cdr.detectChanges();
  }

  cerrarModalPersonalizado(): void {
    this.modalPersonalizado = false;
    this.cdr.detectChanges();
  }

  formatearVencimiento(tarjeta: { vencimiento: string }, valor: string): void {
    const soloNumeros = (valor || '').replace(/\D/g, '').slice(0, 4);
    if (soloNumeros.length > 2) {
      tarjeta.vencimiento = `${soloNumeros.slice(0, 2)}/${soloNumeros.slice(2)}`;
    } else {
      tarjeta.vencimiento = soloNumeros;
    }
    this.cdr.detectChanges();
  }

  agregarProductoPersonalizado(): void {
    this.persError = '';
    const cant = Number(this.persNuevaCantidad || 0);
    const nota = this.persNuevaNota.trim();

    if (cant < 5) {
      this.persError = 'Cada producto debe tener minimo 5 piezas.';
      this.cdr.detectChanges();
      return;
    }

    if (!nota) {
      this.persError = 'Escribe las especificaciones de personalizacion para este producto antes de agregarlo.';
      this.cdr.detectChanges();
      return;
    }

    const prod = this.productos.find(p => Number(p.id_producto) === Number(this.persNuevoProductoId));
    if (!prod) return;

    const existente = this.persItems.find(x => x.id_producto === prod.id_producto);
    if (existente) {
      existente.cantidad += cant;
      if (!existente.nota.includes(nota)) {
        existente.nota = `${existente.nota} / ${nota}`;
      }
    } else {
      this.persItems.push({
        id_producto: prod.id_producto,
        nombre: prod.nombre,
        precio_mayoreo: Number(prod.precio_mayoreo || 0),
        cantidad: cant,
        nota
      });
    }

    this.persNuevaCantidad = 5;
    this.persNuevaNota = '';
    this.cdr.detectChanges();
  }

  cambiarCantidadPers(it: any, delta: number): void {
    const nueva = it.cantidad + delta;
    if (nueva >= 5) {
      it.cantidad = nueva;
    }
    this.cdr.detectChanges();
  }

  quitarProductoPersonalizado(idProducto: number): void {
    this.persItems = this.persItems.filter(x => x.id_producto !== idProducto);
    this.cdr.detectChanges();
  }

  get totalPiezasPersonalizado(): number {
    return this.persItems.reduce((acc, it) => acc + it.cantidad, 0);
  }

  get totalPersonalizado(): number {
    return this.persItems.reduce((acc, it) => acc + it.precio_mayoreo * it.cantidad, 0);
  }

  get anticipoPersonalizado(): number {
    return this.totalPersonalizado * 0.5;
  }

  private validarTarjeta(t: { titular: string; numero: string; vencimiento: string; cvv: string }): string | null {
    const digitos = (t.numero || '').replace(/\D/g, '');
    if (!t.titular.trim()) return 'Ingresa el nombre del titular de la tarjeta.';
    if (digitos.length < 12) return 'Ingresa un numero de tarjeta valido (al menos 12 digitos para prueba).';
    if (!t.vencimiento.trim()) return 'Ingresa la fecha de vencimiento (MM/AA).';
    if ((t.cvv || '').trim().length < 3) return 'Ingresa el CVV de la tarjeta (3 o 4 digitos).';
    return null;
  }

  enviarPedidoPersonalizado(): void {
    this.persError = '';
    this.sesion = this.api.getSesion();

    if (!this.sesion) {
      this.cerrarModalPersonalizado();
      this.router.navigate(['/utl/auth'], { queryParams: { from: 'checkout' } });
      return;
    }

    if (!this.persItems.length) {
      this.persError = 'Agrega al menos un producto usando el boton "+ Add".';
      this.cdr.detectChanges();
      return;
    }

    if (this.persItems.some(it => it.cantidad < 5)) {
      this.persError = 'Cada producto debe tener minimo 5 piezas.';
      this.cdr.detectChanges();
      return;
    }

    if (this.totalPiezasPersonalizado < 20) {
      this.persError = `Debes juntar minimo 20 piezas en total para un pedido al mayoreo (llevas ${this.totalPiezasPersonalizado}).`;
      this.cdr.detectChanges();
      return;
    }

    if (!this.persForm.empresa.trim() || !this.persForm.telefono.trim()) {
      this.persError = 'Completa el nombre/empresa y el telefono de contacto.';
      this.cdr.detectChanges();
      return;
    }

    const errTarjeta = this.validarTarjeta(this.tarjetaPers);
    if (errTarjeta) {
      this.persError = errTarjeta;
      this.cdr.detectChanges();
      return;
    }

    const ultimos4 = this.tarjetaPers.numero.replace(/\D/g, '').slice(-4);
    const notasCombinadas = this.persItems
      .map(i => `${i.nombre} (${i.cantidad} pzas): ${i.nota}`)
      .join(' | ');

    this.persProcesando = true;
    this.cdr.detectChanges();
    this.api.crearPedidoPersonalizado({
      id_usuario: this.sesion.id_usuario,
      items: this.persItems.map(i => ({ id_producto: i.id_producto, cantidad: i.cantidad })),
      datos_comprador: `${this.persForm.empresa.trim()} · Tel: ${this.persForm.telefono.trim()}`,
      sucursal_recoleccion: this.persForm.sucursal,
      notas_personalizacion: notasCombinadas,
      ultimos_4: ultimos4
    }).subscribe({
      next: () => {
        this.persProcesando = false;
        this.persItems = [];
        this.persNuevaNota = '';
        this.tarjetaPers.numero = '';
        this.tarjetaPers.vencimiento = '';
        this.tarjetaPers.cvv = '';
        this.modalPersonalizado = false;
        this.cdr.detectChanges();
        this.router.navigate(['/utl/mis-pedidos']);
      },
      error: (err) => {
        this.persProcesando = false;
        this.persError = err?.error?.error || 'No se pudo registrar el pedido personalizado.';
        this.cdr.detectChanges();
      }
    });
  }

  seleccionarCategoria(cat: string): void {
    this.categoriaActiva = cat;
    this.cdr.detectChanges();
  }

  cambiarTipoPrecio(tipo: 'Menudeo' | 'Mayoreo'): void {
    this.tipoPrecio = tipo;
    this.cdr.detectChanges();
  }

  limpiarBusqueda(): void {
    this.busqueda = '';
    this.cdr.detectChanges();
  }

  resetearFiltros(): void {
    this.categoriaActiva = 'Todas';
    this.busqueda = '';
    this.cdr.detectChanges();
  }

  abrirDetalle(p: any): void {
    this.productoDetalle = p;
    this.cdr.detectChanges();
  }

  cerrarDetalle(): void {
    this.productoDetalle = null;
    this.cdr.detectChanges();
  }

  refrescarVista(): void {
    this.cdr.detectChanges();
  }

  cantidadEnCarrito(idProducto: number): number {
    const it = this.carrito.find(x => x.id_producto === idProducto);
    return it ? it.cantidad : 0;
  }

  get categorias(): string[] {
    return Array.from(new Set(this.productos.map(p => p.categoria).filter(Boolean)));
  }

  get productosFiltrados(): any[] {
    return this.productos.filter(p => {
      const okCat = this.categoriaActiva === 'Todas' || p.categoria === this.categoriaActiva;
      const q = this.busqueda.trim().toLowerCase();
      const okBusq = !q || p.nombre.toLowerCase().includes(q) || (p.descripcion || '').toLowerCase().includes(q) || (p.categoria || '').toLowerCase().includes(q);
      return okCat && okBusq;
    });
  }

  get totalPiezas(): number {
    return this.carrito.reduce((acc, it) => acc + it.cantidad, 0);
  }

  get totalCarrito(): number {
    return this.carrito.reduce((acc, it) => {
      const precio = this.tipoPrecio === 'Mayoreo' ? it.precio_mayoreo : it.precio_menudeo;
      return acc + precio * it.cantidad;
    }, 0);
  }

  agregarAlCarrito(p: any): void {
    this.errorMsg = '';
    this.exitoMsg = '';
    const existente = this.carrito.find(x => x.id_producto === p.id_producto);
    if (existente) {
      if (existente.cantidad < p.stock_disponible) {
        existente.cantidad++;
        this.toastMsg = `Agregaste otra unidad de "${p.nombre}" a tu pedido.`;
      } else {
        this.errorMsg = `Solo hay ${p.stock_disponible} piezas disponibles de ${p.nombre}.`;
      }
    } else {
      this.carrito.push({
        id_producto: p.id_producto,
        codigo: p.codigo,
        nombre: p.nombre,
        imagen_url: p.imagen_url,
        precio_menudeo: Number(p.precio_menudeo),
        precio_mayoreo: Number(p.precio_mayoreo),
        stock_disponible: Number(p.stock_disponible),
        cantidad: 1
      });
      this.toastMsg = `"${p.nombre}" agregado a tu pedido.`;
    }
    this.api.setCarrito(this.carrito);
    this.cdr.detectChanges();
  }

  cambiarCantidad(item: ItemCarrito, delta: number): void {
    this.errorMsg = '';
    const nueva = item.cantidad + delta;
    if (nueva <= 0) {
      this.carrito = this.carrito.filter(x => x.id_producto !== item.id_producto);
    } else if (nueva <= item.stock_disponible) {
      item.cantidad = nueva;
    } else {
      this.errorMsg = `Maximo disponible de ${item.nombre}: ${item.stock_disponible} pzas.`;
    }
    this.api.setCarrito(this.carrito);
    this.cdr.detectChanges();
  }

  vaciarCarrito(): void {
    this.carrito = [];
    this.toastMsg = '';
    this.api.limpiarCarrito();
    this.cdr.detectChanges();
  }

  confirmarCompra(): void {
    this.errorMsg = '';
    this.exitoMsg = '';
    this.toastMsg = '';
    this.sesion = this.api.getSesion();

    if (!this.sesion) {
      this.api.setCarrito(this.carrito);
      this.router.navigate(['/utl/auth'], { queryParams: { from: 'checkout' } });
      return;
    }

    if (!this.nombreComprador.trim() || !this.telefonoComprador.trim()) {
      this.errorMsg = 'Ingresa el nombre y telefono de quien recogera el pedido.';
      this.cdr.detectChanges();
      return;
    }

    if (this.tipoPrecio === 'Mayoreo' && this.totalPiezas < 6) {
      this.errorMsg = 'Para precio de Mayoreo necesitas al menos 6 piezas en total en tu pedido.';
      this.cdr.detectChanges();
      return;
    }

    let ultimos4 = '';
    if (this.metodoPago === 'Pagar ahora') {
      const errTarjeta = this.validarTarjeta(this.tarjetaCarrito);
      if (errTarjeta) {
        this.errorMsg = errTarjeta;
        this.cdr.detectChanges();
        return;
      }
      ultimos4 = this.tarjetaCarrito.numero.replace(/\D/g, '').slice(-4);
    }

    this.procesando = true;
    this.cdr.detectChanges();
    this.api.crearPedidoCliente({
      id_usuario: this.sesion.id_usuario,
      tipo_precio: this.tipoPrecio,
      sucursal_recoleccion: this.sucursalSeleccionada,
      datos_comprador: `${this.nombreComprador.trim()} · Tel: ${this.telefonoComprador.trim()}`,
      metodo_pago: this.metodoPago,
      ultimos_4: ultimos4,
      items: this.carrito.map(i => ({ id_producto: i.id_producto, cantidad: i.cantidad }))
    }).subscribe({
      next: (res) => {
        this.procesando = false;
        this.exitoMsg = this.metodoPago === 'Pagar ahora'
          ? `Pago aprobado (****${ultimos4})! Folio: ${res.folio_nota} · Total: $${res.total}`
          : `Pedido confirmado! Folio: ${res.folio_nota} · Total: $${res.total} (Pagar al recoger)`;
        this.carrito = [];
        this.tarjetaCarrito.numero = '';
        this.tarjetaCarrito.vencimiento = '';
        this.tarjetaCarrito.cvv = '';
        this.api.limpiarCarrito();
        this.cargarCatalogo();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.procesando = false;
        this.errorMsg = err?.error?.error || 'No se pudo procesar tu pedido.';
        this.cdr.detectChanges();
      }
    });
  }
}