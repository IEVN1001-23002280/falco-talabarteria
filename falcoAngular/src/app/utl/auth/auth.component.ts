import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FalcoApiService } from '../../services/falco-api.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-[75vh] flex items-center justify-center py-8 px-4">
      <div class="bg-white border-2 border-[#0D0D0D] w-full max-w-md p-6 sm:p-8 shadow-md relative">
        <!-- Boton cerrar / volver a tienda -->
        <button type="button" (click)="volverTienda()" title="Volver a la tienda"
          class="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-md border border-gray-300 text-gray-500 hover:bg-[#0D0D0D] hover:text-white font-black text-sm transition cursor-pointer">
          ✕
        </button>

        <p class="text-[11px] font-black uppercase tracking-[0.2em] text-[#8B5A2B]">FALCO Talabarteria</p>
        <h1 class="text-2xl font-black uppercase tracking-tight text-[#0D0D0D] mt-1 pb-3 border-b-2 border-[#8B5A2B]">
          {{ modo === 'login' ? 'Iniciar Sesion' : 'Crear Perfil de Cliente' }}
        </h1>

        <!-- Tabs -->
        <div class="grid grid-cols-2 border border-[#0D0D0D] mt-5 mb-5 text-xs font-bold">
          <button type="button" (click)="cambiarModo('login')"
            [ngClass]="modo === 'login' ? 'bg-[#0D0D0D] text-white' : 'bg-white text-[#0D0D0D] hover:bg-gray-100'"
            class="py-2.5 transition cursor-pointer">
            Ya tengo cuenta
          </button>
          <button type="button" (click)="cambiarModo('registro')"
            [ngClass]="modo === 'registro' ? 'bg-[#0D0D0D] text-white' : 'bg-white text-[#0D0D0D] hover:bg-gray-100'"
            class="py-2.5 transition cursor-pointer">
            Soy cliente nuevo
          </button>
        </div>

        <!-- Formulario Login -->
        <form *ngIf="modo === 'login'" (ngSubmit)="iniciarSesion()" class="space-y-4 text-xs">
          <div>
            <label class="block text-[10px] font-black uppercase text-[#0D0D0D] mb-1">Correo Electronico</label>
            <input [(ngModel)]="loginForm.correo" name="login_correo" type="email" required
              placeholder="correo@ejemplo.com"
              class="w-full border border-gray-400 p-2.5 focus:outline-none focus:border-[#8B5A2B]" />
          </div>

          <div>
            <label class="block text-[10px] font-black uppercase text-[#0D0D0D] mb-1">Contrasena</label>
            <input [(ngModel)]="loginForm.password" name="login_password" type="password" required
              placeholder="••••••••"
              class="w-full border border-gray-400 p-2.5 focus:outline-none focus:border-[#8B5A2B]" />
          </div>

          <p *ngIf="errorMsg" class="text-xs font-bold text-red-700 bg-red-50 border border-red-200 p-2.5">
            {{ errorMsg }}
          </p>

          <button type="submit" [disabled]="cargando"
            class="w-full bg-[#0D0D0D] hover:bg-[#8B5A2B] disabled:bg-gray-400 text-white font-black uppercase py-3 tracking-wider transition cursor-pointer">
            {{ cargando ? 'Entrando...' : 'Entrar' }}
          </button>
        </form>

        <!-- Formulario Registro (sin direccion de envio) -->
        <form *ngIf="modo === 'registro'" (ngSubmit)="registrar()" class="space-y-3.5 text-xs">
          <div>
            <label class="block text-[10px] font-black uppercase text-[#0D0D0D] mb-1">Nombre Completo o Empresa *</label>
            <input [(ngModel)]="regForm.nombre_completo" name="reg_nombre" required
              placeholder="Ej. Juan Perez"
              class="w-full border border-gray-400 p-2.5 focus:outline-none focus:border-[#8B5A2B]" />
          </div>

          <div>
            <label class="block text-[10px] font-black uppercase text-[#0D0D0D] mb-1">Tipo de Comprador</label>
            <select [(ngModel)]="regForm.tipo_cliente" name="reg_tipo"
              class="w-full border border-gray-400 p-2.5 bg-white focus:outline-none focus:border-[#8B5A2B]">
              <option value="Consumidor final">Comprador minorista (Consumidor final)</option>
              <option value="Mayorista">Comprador mayorista / Negocio</option>
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-[10px] font-black uppercase text-[#0D0D0D] mb-1">Correo *</label>
              <input [(ngModel)]="regForm.correo" name="reg_correo" type="email" required
                placeholder="correo@ejemplo.com"
                class="w-full border border-gray-400 p-2.5 focus:outline-none focus:border-[#8B5A2B]" />
            </div>
            <div>
              <label class="block text-[10px] font-black uppercase text-[#0D0D0D] mb-1">Telefono</label>
              <input [(ngModel)]="regForm.telefono" name="reg_telefono"
                placeholder="477-000-0000"
                class="w-full border border-gray-400 p-2.5 focus:outline-none focus:border-[#8B5A2B]" />
            </div>
          </div>

          <div>
            <label class="block text-[10px] font-black uppercase text-[#0D0D0D] mb-1">Contrasena *</label>
            <input [(ngModel)]="regForm.password" name="reg_password" type="password" minlength="6" required
              placeholder="Minimo 6 caracteres"
              class="w-full border border-gray-400 p-2.5 focus:outline-none focus:border-[#8B5A2B]" />
          </div>

          <p *ngIf="errorMsg" class="text-xs font-bold text-red-700 bg-red-50 border border-red-200 p-2.5">
            {{ errorMsg }}
          </p>

          <button type="submit" [disabled]="cargando"
            class="w-full bg-[#8B5A2B] hover:bg-[#0D0D0D] disabled:bg-gray-400 text-white font-black uppercase py-3 tracking-wider transition cursor-pointer">
            {{ cargando ? 'Creando cuenta...' : 'Crear Cuenta y Continuar' }}
          </button>
        </form>

        <div class="mt-5 pt-4 border-t border-gray-200 text-center">
          <a routerLink="/utl/tienda" class="text-xs font-bold text-[#6E6E6E] hover:text-[#0D0D0D] underline">
            ← Volver a la tienda sin iniciar sesion
          </a>
        </div>
      </div>
    </div>
  `
})
export class AuthComponent implements OnInit {
  modo: 'login' | 'registro' = 'login';
  cargando = false;
  errorMsg = '';
  fromCheckout = false;

  loginForm = { correo: '', password: '' };
  regForm = {
    nombre_completo: '',
    tipo_cliente: 'Consumidor final',
    correo: '',
    telefono: '',
    password: ''
  };

  constructor(
    private api: FalcoApiService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.fromCheckout = this.route.snapshot.queryParamMap.get('from') === 'checkout';
  }

  cambiarModo(nuevo: 'login' | 'registro'): void {
    this.modo = nuevo;
    this.errorMsg = '';
    this.cdr.detectChanges();
  }

  volverTienda(): void {
    this.router.navigate(['/utl/tienda']);
  }

  iniciarSesion(): void {
    this.errorMsg = '';
    this.cargando = true;
    this.cdr.detectChanges();

    this.api.login(this.loginForm.correo.trim(), this.loginForm.password).subscribe({
      next: (res) => {
        this.cargando = false;
        const usuario = res.usuario || res;
        this.api.setSesion(usuario);
        if (usuario.rol === 'Cliente' || this.fromCheckout) {
          this.router.navigate(['/utl/tienda']);
        } else {
          this.router.navigate(['/utl/dashboard']);
        }
      },
      error: (err) => {
        this.cargando = false;
        this.errorMsg = err?.error?.error || 'Correo o contrasena incorrectos.';
        this.cdr.detectChanges();
      }
    });
  }

  registrar(): void {
    this.errorMsg = '';
    if (!this.regForm.nombre_completo.trim() || !this.regForm.correo.trim() || this.regForm.password.length < 6) {
      this.errorMsg = 'Completa tu nombre, correo y una contrasena de al menos 6 caracteres.';
      this.cdr.detectChanges();
      return;
    }

    this.cargando = true;
    this.cdr.detectChanges();

    this.api.registroCliente({
      nombre_completo: this.regForm.nombre_completo.trim(),
      tipo_cliente: this.regForm.tipo_cliente,
      correo: this.regForm.correo.trim(),
      telefono: this.regForm.telefono.trim(),
      direccion: 'Recoleccion en almacen / sucursal',
      password: this.regForm.password
    }).subscribe({
      next: (res) => {
        this.cargando = false;
        const usuario = res.usuario || res;
        this.api.setSesion(usuario);
        this.router.navigate(['/utl/tienda']);
      },
      error: (err) => {
        this.cargando = false;
        this.errorMsg = err?.error?.error || 'No se pudo crear la cuenta.';
        this.cdr.detectChanges();
      }
    });
  }
}