from flask import Blueprint, request, jsonify
from db import fetch_all, fetch_one, get_db_connection

proveedores_bp = Blueprint("proveedores_bp", __name__)

@proveedores_bp.route("", methods=["GET"])
def listar_proveedores():
    solo_activos = request.args.get("activos")
    query = "SELECT * FROM proveedores"
    params = []
    if solo_activos == "1":
        query += " WHERE activo = 1"
    query += " ORDER BY id_proveedor DESC"
    return jsonify(fetch_all(query, tuple(params)))

@proveedores_bp.route("/<int:id_proveedor>", methods=["GET"])
def obtener_proveedor(id_proveedor):
    row = fetch_one("SELECT * FROM proveedores WHERE id_proveedor = %s", (id_proveedor,))
    if not row:
        return jsonify({"error": "Proveedor no encontrado"}), 404
    return jsonify(row)

@proveedores_bp.route("", methods=["POST"])
def crear_proveedor():
    data = request.get_json() or {}
    req = ["razon_social", "rfc", "tipo_proveedor", "nombre_contacto", "telefono", "correo", "materiales_surte"]
    if not all(data.get(k) for k in req):
        return jsonify({"error": "Faltan campos obligatorios del proveedor"}), 400

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            """INSERT INTO proveedores
               (razon_social, nombre_comercial, rfc, tipo_proveedor, nombre_contacto,
                telefono, correo, direccion, tiempo_entrega_dias, condiciones_credito, materiales_surte, activo)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 1)""",
            (
                data["razon_social"].strip(),
                data.get("nombre_comercial", "").strip(),
                data["rfc"].strip().upper(),
                data["tipo_proveedor"],
                data["nombre_contacto"].strip(),
                data["telefono"].strip(),
                data["correo"].strip(),
                data.get("direccion", "").strip(),
                int(data.get("tiempo_entrega_dias", 3)),
                data.get("condiciones_credito", "Contado"),
                data["materiales_surte"].strip()
            )
        )
        conn.commit()
        new_id = cur.lastrowid
        cur.close()
        return jsonify({"mensaje": "Proveedor registrado", "id_proveedor": new_id}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@proveedores_bp.route("/<int:id_proveedor>", methods=["PUT"])
def actualizar_proveedor(id_proveedor):
    data = request.get_json() or {}
    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            """UPDATE proveedores
               SET razon_social=%s, nombre_comercial=%s, rfc=%s, tipo_proveedor=%s,
                   nombre_contacto=%s, telefono=%s, correo=%s, direccion=%s,
                   tiempo_entrega_dias=%s, condiciones_credito=%s, materiales_surte=%s
               WHERE id_proveedor=%s""",
            (
                data["razon_social"].strip(),
                data.get("nombre_comercial", "").strip(),
                data["rfc"].strip().upper(),
                data["tipo_proveedor"],
                data["nombre_contacto"].strip(),
                data["telefono"].strip(),
                data["correo"].strip(),
                data.get("direccion", "").strip(),
                int(data.get("tiempo_entrega_dias", 3)),
                data.get("condiciones_credito", "Contado"),
                data["materiales_surte"].strip(),
                id_proveedor
            )
        )
        conn.commit()
        cur.close()
        return jsonify({"mensaje": "Proveedor actualizado"})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@proveedores_bp.route("/<int:id_proveedor>/baja", methods=["PATCH"])
def baja_logica_proveedor(id_proveedor):
    data = request.get_json() or {}
    activo = 1 if data.get("activo") else 0
    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("UPDATE proveedores SET activo = %s WHERE id_proveedor = %s", (activo, id_proveedor))
        conn.commit()
        cur.close()
        return jsonify({"mensaje": "Estado de proveedor actualizado", "activo": activo})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()
