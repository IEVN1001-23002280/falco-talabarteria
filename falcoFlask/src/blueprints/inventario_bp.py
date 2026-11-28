from flask import Blueprint, request, jsonify
from db import fetch_all, fetch_one, get_db_connection

inventario_bp = Blueprint("inventario_bp", __name__)

@inventario_bp.route("/materias-primas", methods=["GET"])
def listar_materias_primas():
    rows = fetch_all(
        """SELECT *,
                  CASE
                    WHEN stock_actual <= 0 THEN 'Sin existencias'
                    WHEN stock_actual <= stock_minimo THEN 'Existencia baja'
                    ELSE 'Disponible'
                  END AS estado_stock
           FROM materias_primas
           WHERE activo = 1
           ORDER BY id_materia ASC"""
    )
    return jsonify(rows)

@inventario_bp.route("/materias-primas", methods=["POST"])
def crear_materia_prima():
    data = request.get_json() or {}
    req = ["codigo", "nombre", "tipo", "unidad_medida"]
    if not all(data.get(k) for k in req):
        return jsonify({"error": "Codigo, nombre, tipo y unidad_medida son obligatorios"}), 400

    stock_inicial = float(data.get("stock_actual", 0))
    costo_unit = float(data.get("costo_unitario", 0))

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            """INSERT INTO materias_primas
               (codigo, nombre, tipo, caracteristicas, unidad_medida, stock_actual, stock_minimo, costo_unitario, ubicacion, activo)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 1)""",
            (
                data["codigo"].strip().upper(),
                data["nombre"].strip(),
                data["tipo"],
                data.get("caracteristicas", "").strip(),
                data["unidad_medida"].strip(),
                stock_inicial,
                float(data.get("stock_minimo", 0)),
                costo_unit,
                data.get("ubicacion", "Almacen A").strip()
            )
        )
        id_mat = cur.lastrowid
        if stock_inicial > 0:
            cur.execute(
                """INSERT INTO movimientos_materia_prima
                   (id_materia, tipo_movimiento, cantidad, stock_anterior, stock_resultante, referencia, observaciones, id_usuario)
                   VALUES (%s, 'ENTRADA_AJUSTE', %s, 0, %s, 'ALTA-INICIAL', 'Stock inicial al registrar insumo', %s)""",
                (id_mat, stock_inicial, stock_inicial, data.get("id_usuario"))
            )
        conn.commit()
        cur.close()
        return jsonify({"mensaje": "Materia prima registrada", "id_materia": id_mat}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@inventario_bp.route("/materias-primas/movimiento", methods=["POST"])
def registrar_movimiento_mp():
    """Suma o resta inventario de materia prima en SQL de forma segura."""
    data = request.get_json() or {}
    id_materia = data.get("id_materia")
    tipo_mov = data.get("tipo_movimiento")
    cantidad = float(data.get("cantidad", 0))

    if not id_materia or not tipo_mov or cantidad <= 0:
        return jsonify({"error": "id_materia, tipo_movimiento y cantidad > 0 son obligatorios"}), 400

    es_entrada = tipo_mov in ("ENTRADA_COMPRA", "ENTRADA_AJUSTE", "ENTRADA_SOBRANTE")
    es_salida = tipo_mov in ("SALIDA_PRODUCCION", "SALIDA_MERMA")

    if not es_entrada and not es_salida:
        return jsonify({"error": "Tipo de movimiento no valido"}), 400

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("SELECT id_materia, nombre, unidad_medida, stock_actual FROM materias_primas WHERE id_materia = %s FOR UPDATE", (int(id_materia),))
        mat = cur.fetchone()
        if not mat:
            conn.rollback()
            return jsonify({"error": "Materia prima no encontrada"}), 404

        stock_ant = float(mat["stock_actual"])
        if es_entrada:
            stock_res = round(stock_ant + cantidad, 4)
        else:
            if stock_ant < cantidad:
                conn.rollback()
                return jsonify({
                    "error": f"Stock insuficiente en {mat['nombre']}. Disponible: {stock_ant} {mat['unidad_medida']}, Solicitado: {cantidad} {mat['unidad_medida']}"
                }), 400
            stock_res = round(stock_ant - cantidad, 4)

        cur.execute("UPDATE materias_primas SET stock_actual = %s WHERE id_materia = %s", (stock_res, int(id_materia)))
        cur.execute(
            """INSERT INTO movimientos_materia_prima
               (id_materia, tipo_movimiento, cantidad, stock_anterior, stock_resultante, referencia, observaciones, id_usuario)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s)""",
            (
                int(id_materia),
                tipo_mov,
                cantidad,
                stock_ant,
                stock_res,
                data.get("referencia", "MOV-MANUAL"),
                data.get("observaciones", ""),
                data.get("id_usuario")
            )
        )
        conn.commit()
        cur.close()
        return jsonify({
            "mensaje": "Movimiento registrado en inventario",
            "id_materia": int(id_materia),
            "stock_anterior": stock_ant,
            "stock_resultante": stock_res
        }), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@inventario_bp.route("/movimientos-mp", methods=["GET"])
def historial_movimientos_mp():
    rows = fetch_all(
        """SELECT m.*, mp.codigo, mp.nombre AS materia_nombre, mp.unidad_medida, u.nombre_completo AS usuario
           FROM movimientos_materia_prima m
           JOIN materias_primas mp ON m.id_materia = mp.id_materia
           LEFT JOIN usuarios u ON m.id_usuario = u.id_usuario
           ORDER BY m.fecha_movimiento DESC, m.id_movimiento DESC
           LIMIT 100"""
    )
    return jsonify(rows)

@inventario_bp.route("/producto-terminado", methods=["GET"])
def listar_producto_terminado():
    rows = fetch_all(
        """SELECT ipt.*, p.codigo, p.nombre, p.categoria, p.precio_menudeo, p.precio_mayoreo
           FROM inventario_producto_terminado ipt
           JOIN productos p ON ipt.id_producto = p.id_producto
           WHERE p.activo = 1
           ORDER BY p.id_producto ASC"""
    )
    return jsonify(rows)
