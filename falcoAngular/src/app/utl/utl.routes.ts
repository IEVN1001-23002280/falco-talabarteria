import { Routes } from '@angular/router';
import { TiendaComponent } from './tienda/tienda.component';
import { MisPedidosComponent } from './mis-pedidos/mis-pedidos.component';
import { AuthComponent } from './auth/auth.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ProveedoresComponent } from './proveedores/proveedores.component';
import { ComprasComponent } from './compras/compras.component';
import { InventarioMpComponent } from './inventario-mp/inventario-mp.component';
import { CatalogoRecetasComponent } from './catalogo-recetas/catalogo-recetas.component';
import { ProduccionComponent } from './produccion/produccion.component';
import { CalidadComponent } from './calidad/calidad.component';
import { ProductoTerminadoComponent } from './producto-terminado/producto-terminado.component';
import { VentasComponent } from './ventas/ventas.component';
import { ClientesComponent } from './clientes/clientes.component';
import { UsuariosComponent } from './usuarios/usuarios.component';

export const UTL_ROUTES: Routes = [
  { path: 'tienda', component: TiendaComponent },
  { path: 'mis-pedidos', component: MisPedidosComponent },
  { path: 'auth', component: AuthComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'proveedores', component: ProveedoresComponent },
  { path: 'compras', component: ComprasComponent },
  { path: 'inventario-mp', component: InventarioMpComponent },
  { path: 'catalogo-recetas', component: CatalogoRecetasComponent },
  { path: 'produccion', component: ProduccionComponent },
  { path: 'calidad', component: CalidadComponent },
  { path: 'producto-terminado', component: ProductoTerminadoComponent },
  { path: 'ventas', component: VentasComponent },
  { path: 'clientes', component: ClientesComponent },
  { path: 'usuarios', component: UsuariosComponent },
  { path: '', redirectTo: 'tienda', pathMatch: 'full' }
];