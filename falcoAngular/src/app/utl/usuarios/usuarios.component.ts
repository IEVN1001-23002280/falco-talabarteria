import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FalcoApiService } from '../../services/falco-api.service';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="border-b-2 border-[#8B5A2B] pb-3">
        <h1 class="text-2xl font-black uppercase tracking-wider">Usuarios y Roles</h1>
        <p class="text-xs text-[#6E6E6E]">Administracion de cuentas y perfiles operativos del taller y ventas.</p>
      </div>

      <div class="bg-white border border-gray-200 p-5 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-sm font-black uppercase">
            {{ editandoId ? 'Editar Usuario #' + editandoId : 'Nuevo Usuario' }}
          </h2>
          <button *ngIf="editandoId" type="button" (click)="cancelarEdicion()"
            class="text-xs font-bold text-red-700 underline cursor-pointer">
            Cancelar edicion
          </button>
        </div>

        <form (ngSubmit)="guardar()" class="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs items-end">
          <div>
            <label class="block text-[11px] font-bold uppercase text-[#6E6E6E] mb-1">Nombre completo *</label>
            <input [(ngModel)]="form.nombre_completo" name="nombre_completo" placeholder="Ej. Juan Perez" required class="w-full border border-gray-300 p-2" />
          </div>

          <div>
            <label class="block text-[11px] font-bold uppercase text-[#6E6E6E] mb-1">Correo *</label>
            <input [(ngModel)]="form.correo" name="correo" type="email" placeholder="correo@falco.com" required class="w-full border border-gray-300 p-2" />
          </div>

          <div>
            <label class="block text-[11px] font-bold uppercase text-[#6E6E6E] mb-1">
              {{ editandoId ? 'Nueva contrasena (opcional)' : 'Contrasena *' }}
            </label>
            <input [(ngModel)]="form.password" name="password" type="password"
              [placeholder]="editandoId ? 'Dejar vacio para no cambiar' : 'Contrasena *'"
              [required]="!editandoId"
              class="w-full border border-gray-300 p-2" />
          </div>

          <div>
            <label class="block text-[11px] font-bold uppercase text-[#6E6E6E] mb-1">Rol *</label>
            <select [(ngModel)]="form.id_rol" name="id_rol" class="w-full border border-gray-300 p-2 bg-white">
              <option *ngFor="let r of roles" [value]="r.id_rol">{{ r.nombre }}</option>
            </select>
          </div>

          <div class="md:col-span-4 flex gap-2">
            <button type="submit" class="flex-1 bg-[#000000] hover:bg-[#8B5A2B] text-[#F7F7F7] font-bold uppercase py-2.5 cursor-pointer transition">
              {{ editandoId ? 'Guardar cambios' : 'Crear usuario' }}
            </button>
            <button *ngIf="editandoId" type="button" (click)="cancelarEdicion()"
              class="px-5 border border-gray-300 hover:bg-gray-100 font-bold uppercase py-2.5 cursor-pointer">
              Cancelar
            </button>
          </div>
        </form>

        <div *ngIf="mensaje"
          [ngClass]="esError ? 'bg-red-50 border-red-700 text-red-900' : 'bg-green-50 border-green-700 text-green-900'"
          class="mt-4 p-3 border-l-4 text-xs font-bold">
          {{ mensaje }}
        </div>
      </div>

      <div class="bg-white border border-gray-200 p-4 shadow-sm overflow-x-auto">
        <table class="w-full text-xs">
          <thead>
            <tr class="bg-[#000000] text-[#F7F7F7] text-left">
              <th class="p-2">Nombre</th>
              <th class="p-2">Correo</th>
              <th class="p-2">Rol</th>
              <th class="p-2">Estado</th>
              <th class="p-2 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let u of usuarios" class="border-b">
              <td class="p-2 font-bold">{{ u.nombre_completo }}</td>
              <td class="p-2">{{ u.correo }}</td>
              <td class="p-2">{{ u.rol }}</td>
              <td class="p-2">
                <span
                  [ngClass]="u.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                  class="px-2 py-0.5 font-bold uppercase text-[10px]">
                  {{ u.activo ? 'Activo' : 'Inactivo' }}
                </span>
              </td>
              <td class="p-2 text-right space-x-1.5 whitespace-nowrap">
                <button type="button" (click)="editar(u)"
                  class="border border-[#8B5A2B] text-[#000000] hover:bg-[#E9DCC9] px-2.5 py-1 font-bold uppercase cursor-pointer">
                  Editar
                </button>
                <button type="button" (click)="toggleEstado(u)"
                  class="border border-gray-400 hover:bg-gray-100 px-2.5 py-1 font-bold uppercase cursor-pointer">
                  {{ u.activo ? 'Desactivar' : 'Activar' }}
                </button>
                <button type="button" (click)="eliminar(u)"
                  class="bg-red-700 hover:bg-red-800 text-white px-2.5 py-1 font-bold uppercase cursor-pointer">
                  Eliminar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class UsuariosComponent implements OnInit {
  usuarios: any[] = [];
  roles: any[] = [];
  editandoId: number | null = null;
  mensaje = '';
  esError = false;
  form: any = { nombre_completo: '', correo: '', password: '', id_rol: 2 };

  constructor(private api: FalcoApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.api.getUsuarios().subscribe({
      next: (u) => {
        this.usuarios = u || [];
        this.cdr.detectChanges();
      }
    });
    this.api.getRoles().subscribe({
      next: (r) => {
        this.roles = r || [];
        if (r.length && !this.editandoId) this.form.id_rol = r[0].id_rol;
        this.cdr.detectChanges();
      }
    });
  }

  editar(u: any): void {
    this.mensaje = '';
    this.esError = false;
    this.editandoId = u.id_usuario;
    this.form = {
      nombre_completo: u.nombre_completo,
      correo: u.correo,
      password: '',
      id_rol: u.id_rol
    };
    this.cdr.detectChanges();
  }

  cancelarEdicion(): void {
    this.editandoId = null;
    this.form = { nombre_completo: '', correo: '', password: '', id_rol: this.roles[0]?.id_rol || 2 };
    this.cdr.detectChanges();
  }

  guardar(): void {
    this.mensaje = '';
    this.esError = false;

    if (this.editandoId) {
      this.api.actualizarUsuario(this.editandoId, this.form).subscribe({
        next: (r) => {
          this.mensaje = r.mensaje || 'Usuario actualizado.';
          this.cancelarEdicion();
          this.cargar();
        },
        error: (e) => {
          this.esError = true;
          this.mensaje = e?.error?.error || 'Error al actualizar usuario.';
          this.cdr.detectChanges();
        }
      });
    } else {
      this.api.crearUsuario(this.form).subscribe({
        next: (r) => {
          this.mensaje = r.mensaje || 'Usuario creado.';
          this.form = { nombre_completo: '', correo: '', password: '', id_rol: this.roles[0]?.id_rol || 2 };
          this.cargar();
        },
        error: (e) => {
          this.esError = true;
          this.mensaje = e?.error?.error || 'Error al crear usuario.';
          this.cdr.detectChanges();
        }
      });
    }
  }

  toggleEstado(u: any): void {
    this.mensaje = '';
    this.esError = false;
    const ses = this.api.getSesion();
    if (ses && ses.id_usuario === u.id_usuario && u.activo) {
      this.esError = true;
      this.mensaje = 'No puedes desactivar tu propio usuario con la sesion abierta.';
      this.cdr.detectChanges();
      return;
    }

    this.api.cambiarEstadoUsuario(u.id_usuario, !u.activo).subscribe({
      next: () => {
        this.mensaje = `Usuario ${u.nombre_completo} ${!u.activo ? 'activado' : 'desactivado'}.`;
        this.cargar();
      },
      error: (e) => {
        this.esError = true;
        this.mensaje = e?.error?.error || 'Error al cambiar estado.';
        this.cdr.detectChanges();
      }
    });
  }

  eliminar(u: any): void {
    this.mensaje = '';
    this.esError = false;
    const ses = this.api.getSesion();
    if (ses && ses.id_usuario === u.id_usuario) {
      this.esError = true;
      this.mensaje = 'No puedes eliminar tu propio usuario mientras tienes la sesion abierta.';
      this.cdr.detectChanges();
      return;
    }

    if (!confirm(`¿Seguro que deseas eliminar a ${u.nombre_completo}?`)) return;

    this.api.eliminarUsuario(u.id_usuario).subscribe({
      next: (r) => {
        this.mensaje = r.mensaje || 'Usuario eliminado.';
        if (this.editandoId === u.id_usuario) this.cancelarEdicion();
        this.cargar();
      },
      error: (e) => {
        this.esError = true;
        this.mensaje = e?.error?.error || 'No se pudo eliminar el usuario.';
        this.cdr.detectChanges();
      }
    });
  }
}