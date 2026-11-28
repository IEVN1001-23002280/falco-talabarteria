import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UsuarioSesion {
  id_usuario: number;
  id_cliente?: number;
  nombre_completo: string;
  correo: string;
  telefono?: string;
  activo: number;
  id_rol: number;
  rol: string;
}

export interface ItemCarrito {
  id_producto: number;
  codigo: string;
  nombre: string;
  imagen_url?: string;
  precio_menudeo: number;
  precio_mayoreo: number;
  stock_disponible: number;
  cantidad: number;
}

@Injectable({
  providedIn: 'root'
})
export class FalcoApiService {
  private readonly baseUrl = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  // Sesion
  getSesion(): UsuarioSesion | null {
    const raw = localStorage.getItem('falco_sesion');
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UsuarioSesion;
    } catch {
      return null;
    }
  }

  setSesion(usuario: UsuarioSesion): void {
    localStorage.setItem('falco_sesion', JSON.stringify(usuario));
  }

  cerrarSesion(): void {
    localStorage.removeItem('falco_sesion');
    this.limpiarCarrito();
  }

  // Carrito persistente
  getCarrito(): ItemCarrito[] {
    const raw = localStorage.getItem('falco_carrito');
    if (!raw) return [];
    try {
      return JSON.parse(raw) as ItemCarrito[];
    } catch {
      return [];
    }
  }

  setCarrito(items: ItemCarrito[]): void {
    localStorage.setItem('falco_carrito', JSON.stringify(items));
  }

  limpiarCarrito(): void {
    localStorage.removeItem('falco_carrito');
  }

  // Auth & Usuarios
  login(correo: string, password: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/login`, { correo, password });
  }

  registroCliente(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/registro`, payload);
  }

  getUsuarios(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/auth/usuarios`);
  }

  getRoles(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/auth/roles`);
  }

  crearUsuario(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/usuarios`, payload);
  }

  actualizarUsuario(idUsuario: number, payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/auth/usuarios/${idUsuario}`, payload);
  }

  eliminarUsuario(idUsuario: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/auth/usuarios/${idUsuario}`);
  }

  cambiarEstadoUsuario(idUsuario: number, activo: boolean): Observable<any> {
    return this.http.patch(`${this.baseUrl}/auth/usuarios/${idUsuario}/estado`, { activo });
  }

  // Tienda Publica y Pedidos de Clientes
  getCatalogoPublico(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/ventas/catalogo-publico`);
  }

  crearPedidoCliente(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/ventas/pedido-cliente`, payload);
  }

  crearPedidoPersonalizado(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/ventas/pedido-personalizado`, payload);
  }

  getMisPedidos(idUsuario: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/ventas/mis-pedidos/${idUsuario}`);
  }

  // Dashboard
  getDashboardResumen(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/dashboard/resumen`);
  }

  // Proveedores
  getProveedores(soloActivos = false): Observable<any[]> {
    const params = soloActivos ? new HttpParams().set('activos', '1') : undefined;
    return this.http.get<any[]>(`${this.baseUrl}/proveedores`, { params });
  }

  crearProveedor(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/proveedores`, payload);
  }

  actualizarProveedor(id: number, payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/proveedores/${id}`, payload);
  }

  bajaProveedor(id: number, activo: boolean): Observable<any> {
    return this.http.patch(`${this.baseUrl}/proveedores/${id}/baja`, { activo });
  }

  // Compras
  getCompras(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/compras`);
  }

  crearCompra(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/compras`, payload);
  }

  recibirCompra(idCompra: number, idUsuario?: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/compras/${idCompra}/recibir`, { id_usuario: idUsuario });
  }

  cancelarCompra(idCompra: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/compras/${idCompra}/cancelar`, {});
  }

  // Inventario Materia Prima & Producto Terminado
  getMateriasPrimas(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/inventario/materias-primas`);
  }

  crearMateriaPrima(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/inventario/materias-primas`, payload);
  }

  registrarMovimientoMp(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/inventario/materias-primas/movimiento`, payload);
  }

  getMovimientosMp(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/inventario/movimientos-mp`);
  }

  getProductoTerminado(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/inventario/producto-terminado`);
  }

  // Catalogo, Recetas, Imagenes, Produccion y Calidad
  getProductos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/produccion/productos`);
  }

  crearProducto(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/produccion/productos`, payload);
  }

  actualizarProducto(idProducto: number, payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/produccion/productos/${idProducto}`, payload);
  }

  guardarItemReceta(idProducto: number, payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/produccion/productos/${idProducto}/receta`, payload);
  }

  eliminarItemReceta(idProducto: number, idMateria: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/produccion/productos/${idProducto}/receta/${idMateria}`);
  }

  subirImagenProducto(archivo: File): Observable<any> {
    const formData = new FormData();
    formData.append('imagen', archivo);
    return this.http.post(`${this.baseUrl}/produccion/upload-imagen`, formData);
  }

  getOrdenesProduccion(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/produccion/ordenes`);
  }

  crearOrdenProduccion(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/produccion/ordenes`, payload);
  }

  actualizarEtapaOrden(idOrden: number, payload: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/produccion/ordenes/${idOrden}/etapa`, payload);
  }

  getInspeccionesCalidad(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/produccion/calidad`);
  }

  registrarInspeccionCalidad(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/produccion/calidad`, payload);
  }

  // Clientes y Ventas
  getClientes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/ventas/clientes`);
  }

  crearCliente(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/ventas/clientes`, payload);
  }

  getVentas(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/ventas`);
  }

  registrarVenta(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/ventas`, payload);
  }

  actualizarEstadoVenta(idVenta: number, estadoEntrega: string, motivoCancelacion?: string): Observable<any> {
    return this.http.patch(`${this.baseUrl}/ventas/${idVenta}/estado`, {
      estado_entrega: estadoEntrega,
      motivo_cancelacion: motivoCancelacion || ''
    });
  }
}