import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FalcoApiService, UsuarioSesion } from './services/falco-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {
  sesion: UsuarioSesion | null = null;
  menuAbierto = false;

  navItems = [
    { label: 'Tienda', route: '/utl/tienda', roles: ['Cliente', 'Administrador General', 'Maestro Talabartero', 'Encargado de Almacen', 'Vendedor'] },
    { label: 'Mis Pedidos', route: '/utl/mis-pedidos', roles: ['Cliente'] },
    { label: 'Dashboard', route: '/utl/dashboard', roles: ['Administrador General', 'Maestro Talabartero', 'Encargado de Almacen', 'Vendedor'] },
    { label: 'Proveedores', route: '/utl/proveedores', roles: ['Administrador General', 'Encargado de Almacen'] },
    { label: 'Compras MP', route: '/utl/compras', roles: ['Administrador General', 'Encargado de Almacen'] },
    { label: 'Almacen MP', route: '/utl/inventario-mp', roles: ['Administrador General', 'Encargado de Almacen', 'Maestro Talabartero'] },
    { label: 'Catalogo y Recetas', route: '/utl/catalogo-recetas', roles: ['Administrador General', 'Maestro Talabartero', 'Vendedor'] },
    { label: 'Produccion', route: '/utl/produccion', roles: ['Administrador General', 'Maestro Talabartero'] },
    { label: 'Control Calidad', route: '/utl/calidad', roles: ['Administrador General', 'Maestro Talabartero'] },
    { label: 'Producto Terminado', route: '/utl/producto-terminado', roles: ['Administrador General', 'Encargado de Almacen', 'Vendedor'] },
    { label: 'Ventas', route: '/utl/ventas', roles: ['Administrador General', 'Vendedor'] },
    { label: 'Clientes', route: '/utl/clientes', roles: ['Administrador General', 'Vendedor'] },
    { label: 'Usuarios y Roles', route: '/utl/usuarios', roles: ['Administrador General'] },
  ];

  constructor(
    private api: FalcoApiService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.refrescarSesion();
    this.router.events.subscribe(() => {
      this.menuAbierto = false;
      this.refrescarSesion();
    });
  }

  refrescarSesion(): void {
    this.sesion = this.api.getSesion();
    this.cdr.detectChanges();
  }

  get esAdmin(): boolean {
    return !!this.sesion && this.sesion.rol !== 'Cliente';
  }

  get itemsPermitidos() {
    if (!this.sesion) return [];
    return this.navItems.filter(i => i.roles.includes(this.sesion!.rol));
  }

  toggleMenu(): void {
    this.menuAbierto = !this.menuAbierto;
    this.cdr.detectChanges();
  }

  salir(): void {
    this.api.cerrarSesion();
    this.sesion = null;
    this.menuAbierto = false;
    this.cdr.detectChanges();
    window.location.href = '/utl/tienda';
  }
}