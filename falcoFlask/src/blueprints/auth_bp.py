from flask import Blueprint, request, jsonify
from db import fetch_all, fetch_one, get_db_connection

auth_bp = Blueprint("auth_bp", __name__)

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    correo = (data.get("correo") or "").strip().lower()
    password = data.get("password") or ""

    if not correo or not password:
        return jsonify({"error": "Correo y contrasena obligatorios"}), 400

    user = fetch_one(
        """SELECT u.id_usuario, u.nombre_completo, u.correo, u.password_hash,
                  u.telefono, u.activo, r.id_rol, r.nombre AS rol
           FROM usuarios u
           JOIN roles r ON u.id_rol = r.id_rol
           WHERE LOWER(u.correo) = %s""",
        (correo,)
    )

    if not user or user["password_hash"] != password:
        return jsonify({"error": "Credenciales incorrectas"}), 401

    if not user["activo"]:
        return jsonify({"error": "Usuario desactivado"}), 403

    user.pop("password_hash", None)
    return jsonify({"mensaje": "Inicio de sesion exitoso", "usuario": user})

@auth_bp.route("/usuarios", methods=["GET"])
def listar_usuarios():
    rows = fetch_all(
        """SELECT u.id_usuario, u.nombre_completo, u.correo, u.telefono,
                  u.activo, u.fecha_registro, r.id_rol, r.nombre AS rol
           FROM usuarios u
           JOIN roles r ON u.id_rol = r.id_rol
           ORDER BY u.id_usuario ASC"""
    )
    return jsonify(rows)

@auth_bp.route("/roles", methods=["GET"])
def listar_roles():
    return jsonify(fetch_all("SELECT * FROM roles ORDER BY id_rol ASC"))

@auth_bp.route("/usuarios", methods=["POST"])
def crear_usuario():
    data = request.get_json() or {}
    required = ["nombre_completo", "correo", "password", "id_rol"]
    if not all(data.get(k) for k in required):
        return jsonify({"error": "Faltan campos obligatorios"}), 400

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            """INSERT INTO usuarios (nombre_completo, correo, password_hash, telefono, id_rol, activo)
               VALUES (%s, %s, %s, %s, %s, 1)""",
            (
                data["nombre_completo"].strip(),
                data["correo"].strip().lower(),
                data["password"],
                data.get("telefono", ""),
                int(data["id_rol"])
            )
        )
        conn.commit()
        nuevo_id = cur.lastrowid
        cur.close()
        return jsonify({"mensaje": "Usuario creado", "id_usuario": nuevo_id}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@auth_bp.route("/usuarios/<int:id_usuario>", methods=["PUT"])
def actualizar_usuario(id_usuario):
    data = request.get_json() or {}
    nombre = (data.get("nombre_completo") or "").strip()
    correo = (data.get("correo") or "").strip().lower()
    password = (data.get("password") or "").strip()
    telefono = (data.get("telefono") or "").strip()
    id_rol = data.get("id_rol")

    if not nombre or not correo or not id_rol:
        return jsonify({"error": "Nombre, correo y rol son obligatorios"}), 400

    existe = fetch_one(
        "SELECT id_usuario FROM usuarios WHERE LOWER(correo) = %s AND id_usuario != %s",
        (correo, id_usuario)
    )
    if existe:
        return jsonify({"error": "Ya existe otro usuario con ese correo"}), 400

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        if password:
            cur.execute(
                """UPDATE usuarios
                   SET nombre_completo = %s, correo = %s, password_hash = %s, telefono = %s, id_rol = %s
                   WHERE id_usuario = %s""",
                (nombre, correo, password, telefono, int(id_rol), id_usuario)
            )
        else:
            cur.execute(
                """UPDATE usuarios
                   SET nombre_completo = %s, correo = %s, telefono = %s, id_rol = %s
                   WHERE id_usuario = %s""",
                (nombre, correo, telefono, int(id_rol), id_usuario)
            )
        conn.commit()
        cur.close()
        return jsonify({"mensaje": "Usuario actualizado correctamente"})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@auth_bp.route("/usuarios/<int:id_usuario>", methods=["DELETE"])
def eliminar_usuario(id_usuario):
    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("DELETE FROM usuarios WHERE id_usuario = %s", (id_usuario,))
        conn.commit()
        eliminados = cur.rowcount
        cur.close()
        if eliminados == 0:
            return jsonify({"error": "Usuario no encontrado"}), 404
        return jsonify({"mensaje": "Usuario eliminado correctamente"})
    except Exception as e:
        conn.rollback()
        msg = str(e)
        if "1451" in msg or "foreign key" in msg.lower():
            return jsonify({
                "error": "No se puede eliminar porque tiene registros ligados (ventas, compras u ordenes). Mejor desactivalo."
            }), 400
        return jsonify({"error": msg}), 400
    finally:
        conn.close()

@auth_bp.route("/usuarios/<int:id_usuario>/estado", methods=["PATCH"])
def cambiar_estado_usuario(id_usuario):
    data = request.get_json() or {}
    activo = 1 if data.get("activo") else 0
    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("UPDATE usuarios SET activo = %s WHERE id_usuario = %s", (activo, id_usuario))
        conn.commit()
        cur.close()
        return jsonify({"mensaje": "Estado actualizado", "activo": activo})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@auth_bp.route("/registro", methods=["POST"])
def registrar_cliente_publico():
    """Registra un cliente nuevo desde la tienda y crea su perfil en usuarios + clientes."""
    data = request.get_json() or {}
    nombre = (data.get("nombre_completo") or "").strip()
    correo = (data.get("correo") or "").strip().lower()
    password = data.get("password") or ""
    telefono = (data.get("telefono") or "").strip()
    direccion = (data.get("direccion") or "").strip()
    tipo_cliente = data.get("tipo_cliente", "Consumidor final")

    if not nombre or not correo or not password:
        return jsonify({"error": "Nombre, correo y contrasena son obligatorios"}), 400

    rol_cliente = fetch_one("SELECT id_rol, nombre FROM roles WHERE nombre = 'Cliente'")
    if not rol_cliente:
        return jsonify({"error": "El rol Cliente no existe en la base de datos"}), 500

    existe = fetch_one("SELECT id_usuario FROM usuarios WHERE LOWER(correo) = %s", (correo,))
    if existe:
        return jsonify({"error": "Ya existe una cuenta registrada con ese correo"}), 400

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            """INSERT INTO usuarios (nombre_completo, correo, password_hash, telefono, id_rol, activo)
               VALUES (%s, %s, %s, %s, %s, 1)""",
            (nombre, correo, password, telefono, rol_cliente["id_rol"])
        )
        id_usuario = cur.lastrowid

        cur.execute(
            """INSERT INTO clientes (id_usuario, nombre_razon_social, tipo_cliente, telefono, correo, direccion, activo)
               VALUES (%s, %s, %s, %s, %s, %s, 1)""",
            (id_usuario, nombre, tipo_cliente, telefono, correo, direccion)
        )
        id_cliente = cur.lastrowid
        conn.commit()
        cur.close()

        return jsonify({
            "mensaje": "Cuenta creada correctamente",
            "usuario": {
                "id_usuario": id_usuario,
                "id_cliente": id_cliente,
                "nombre_completo": nombre,
                "correo": correo,
                "telefono": telefono,
                "activo": 1,
                "id_rol": rol_cliente["id_rol"],
                "rol": "Cliente"
            }
        }), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()