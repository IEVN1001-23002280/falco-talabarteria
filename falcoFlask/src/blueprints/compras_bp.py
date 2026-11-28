from flask import Blueprint, request, jsonify
from db import fetch_all, get_db_connection

compras_bp = Blueprint("compras_bp", __name__)

@compras_bp.route("", methods=["GET"])
def listar_compras():
    rows = fetch_all(
        """SELECT oc.*, p.razon_social AS proveedor, p.rfc
           FROM ordenes_compra oc
           JOIN proveedores p ON oc.id_proveedor = p.id_proveedor
           ORDER BY oc.id_compra DESC"""
    )
    return jsonify(rows)

@compras_bp.route("", methods=["POST"])
def crear_compra():
    """Crea una orden de compra; si estado == 'Recibida', suma inmediatamente el stock en SQL."""
    data = request.get_json() or {}
    id_proveedor = data.get("id_proveedor")
    items = data.get("items") or []
    estado = data.get("estado", "Pendiente")

    if not id_proveedor or not items:
        return jsonify({"error": "Proveedor y al menos un insumo son obligatorios"}), 400

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        subtotal = 0.0
        for it in items:
            cant = float(it["cantidad"])
            costo = float(it["costo_unitario"])
            if cant <= 0:
                conn.rollback()
                return jsonify({"error": "La cantidad de cada insumo debe ser mayor a 0"}), 400
            subtotal += cant * costo

        impuestos = round(subtotal * 0.16, 2)
        total = round(subtotal + impuestos, 2)
        folio = (data.get("folio") or "").strip() or f"OC-{int(__import__('time').time())}"

        cur.execute(
            """INSERT INTO ordenes_compra
               (folio, id_proveedor, fecha_solicitud, fecha_entrega_estimada, estado, subtotal, impuestos, total, observaciones, id_usuario)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (
                folio,
                int(id_proveedor),
                data.get("fecha_solicitud") or __import__("datetime").date.today().isoformat(),
                data.get("fecha_entrega_estimada") or None,
                estado,
                round(subtotal, 2),
                impuestos,
                total,
                data.get("observaciones", ""),
                data.get("id_usuario")
            )
        )
        id_compra = cur.lastrowid

        for it in items:
            id_mat = int(it["id_materia"])
            cant = float(it["cantidad"])
            costo = float(it["costo_unitario"])
            imp = round(cant * costo, 2)

            cur.execute(
                """INSERT INTO detalle_ordenes_compra (id_compra, id_materia, cantidad, costo_unitario, importe)
                   VALUES (%s, %s, %s, %s, %s)""",
                (id_compra, id_mat, cant, costo, imp)
            )

            if estado == "Recibida":
                cur.execute("SELECT stock_actual FROM materias_primas WHERE id_materia = %s FOR UPDATE", (id_mat,))
                row_m = cur.fetchone()
                stock_ant = float(row_m["stock_actual"])
                stock_res = round(stock_ant + cant, 4)
                cur.execute(
                    "UPDATE materias_primas SET stock_actual = %s, costo_unitario = %s WHERE id_materia = %s",
                    (stock_res, costo, id_mat)
                )
                cur.execute(
                    """INSERT INTO movimientos_materia_prima
                       (id_materia, tipo_movimiento, cantidad, stock_anterior, stock_resultante, referencia, observaciones, id_usuario)
                       VALUES (%s, 'ENTRADA_COMPRA', %s, %s, %s, %s, 'Recepcion de orden de compra', %s)""",
                    (id_mat, cant, stock_ant, stock_res, folio, data.get("id_usuario"))
                )

        conn.commit()
        cur.close()
        return jsonify({"mensaje": "Orden de compra registrada", "id_compra": id_compra, "folio": folio, "total": total}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@compras_bp.route("/<int:id_compra>/recibir", methods=["POST"])
def recibir_compra(id_compra):
    """Marca una compra pendiente como Recibida y suma todas las cantidades al inventario SQL."""
    data = request.get_json() or {}
    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("SELECT * FROM ordenes_compra WHERE id_compra = %s FOR UPDATE", (id_compra,))
        oc = cur.fetchone()
        if not oc:
            conn.rollback()
            return jsonify({"error": "Orden de compra no encontrada"}), 404
        if oc["estado"] == "Recibida":
            conn.rollback()
            return jsonify({"error": "Esta orden ya fue recibida anteriormente"}), 400
        if oc["estado"] == "Cancelada":
            conn.rollback()
            return jsonify({"error": "No se puede recibir una orden cancelada"}), 400

        cur.execute("SELECT * FROM detalle_ordenes_compra WHERE id_compra = %s", (id_compra,))
        detalles = cur.fetchall()

        for det in detalles:
            id_mat = int(det["id_materia"])
            cant = float(det["cantidad"])
            costo = float(det["costo_unitario"])

            cur.execute("SELECT stock_actual FROM materias_primas WHERE id_materia = %s FOR UPDATE", (id_mat,))
            mat = cur.fetchone()
            stock_ant = float(mat["stock_actual"])
            stock_res = round(stock_ant + cant, 4)

            cur.execute(
                "UPDATE materias_primas SET stock_actual = %s, costo_unitario = %s WHERE id_materia = %s",
                (stock_res, costo, id_mat)
            )
            cur.execute(
                """INSERT INTO movimientos_materia_prima
                   (id_materia, tipo_movimiento, cantidad, stock_anterior, stock_resultante, referencia, observaciones, id_usuario)
                   VALUES (%s, 'ENTRADA_COMPRA', %s, %s, %s, %s, 'Recepcion confirmada en almacen', %s)""",
                (id_mat, cant, stock_ant, stock_res, oc["folio"], data.get("id_usuario"))
            )

        cur.execute("UPDATE ordenes_compra SET estado = 'Recibida' WHERE id_compra = %s", (id_compra,))
        conn.commit()
        cur.close()
        return jsonify({"mensaje": "Compra recibida e inventario actualizado", "folio": oc["folio"]})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@compras_bp.route("/<int:id_compra>/cancelar", methods=["POST"])
def cancelar_compra(id_compra):
    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("SELECT estado FROM compras WHERE id_compra = %s FOR UPDATE", (id_compra,))
        compra = cur.fetchone()
        if not compra:
            conn.rollback()
            return jsonify({"error": "Orden de compra no encontrada"}), 404
        if compra["estado"] != "Pendiente":
            conn.rollback()
            return jsonify({"error": "Solo se pueden cancelar ordenes en estado Pendiente"}), 400

        cur.execute("UPDATE compras SET estado = 'Cancelada' WHERE id_compra = %s", (id_compra,))
        conn.commit()
        cur.close()
        return jsonify({"mensaje": "Orden de compra cancelada"})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()