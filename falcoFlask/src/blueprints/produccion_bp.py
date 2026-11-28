import os
import time
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from db import fetch_all, fetch_one, get_db_connection

produccion_bp = Blueprint("produccion_bp", __name__)

@produccion_bp.route("/productos", methods=["GET"])
def listar_productos():
    productos = fetch_all(
        """SELECT p.*, COALESCE(ipt.stock_disponible, 0) AS stock_disponible
           FROM productos p
           LEFT JOIN inventario_producto_terminado ipt ON p.id_producto = ipt.id_producto
           WHERE p.activo = 1
           ORDER BY p.id_producto DESC"""
    )
    for p in productos:
        receta = fetch_all(
            """SELECT r.*, mp.codigo, mp.nombre AS insumo_nombre, mp.tipo, mp.unidad_medida,
                      mp.stock_actual, mp.costo_unitario
               FROM recetas_producto r
               JOIN materias_primas mp ON r.id_materia = mp.id_materia
               WHERE r.id_producto = %s""",
            (p["id_producto"],)
        )
        costo_insumos = sum(float(x["cantidad_por_unidad"]) * float(x["costo_unitario"]) for x in receta)
        costo_total_unit = round(costo_insumos + float(p["costo_mano_obra"]) + float(p["gastos_indirectos"]), 2)
        p["receta"] = receta
        p["costo_insumos_estimado"] = round(costo_insumos, 2)
        p["costo_unitario_total"] = costo_total_unit
    return jsonify(productos)

@produccion_bp.route("/productos", methods=["POST"])
def crear_producto():
    data = request.get_json() or {}
    req = ["codigo", "nombre", "categoria", "precio_menudeo", "precio_mayoreo"]
    if not all(data.get(k) for k in req):
        return jsonify({"error": "Faltan campos obligatorios del producto"}), 400

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            """INSERT INTO productos
               (codigo, nombre, categoria, descripcion, imagen_url, precio_menudeo, precio_mayoreo,
                costo_mano_obra, gastos_indirectos, porcentaje_merma_esperada, activo)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 1)""",
            (
                data["codigo"].strip().upper(),
                data["nombre"].strip(),
                data["categoria"],
                data.get("descripcion", "").strip(),
                (data.get("imagen_url") or "").strip() or None,
                float(data["precio_menudeo"]),
                float(data["precio_mayoreo"]),
                float(data.get("costo_mano_obra", 0)),
                float(data.get("gastos_indirectos", 0)),
                float(data.get("porcentaje_merma_esperada", 25))
            )
        )
        id_prod = cur.lastrowid
        stock_ini = int(data.get("stock_inicial", 0))
        cur.execute(
            "INSERT INTO inventario_producto_terminado (id_producto, stock_disponible, stock_minimo) VALUES (%s, %s, 5)",
            (id_prod, stock_ini)
        )
        conn.commit()
        cur.close()
        return jsonify({"mensaje": "Producto creado", "id_producto": id_prod}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@produccion_bp.route("/productos/<int:id_producto>", methods=["PUT"])
def actualizar_producto(id_producto):
    data = request.get_json() or {}
    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            """UPDATE productos
               SET codigo=%s, nombre=%s, categoria=%s, descripcion=%s, imagen_url=%s,
                   precio_menudeo=%s, precio_mayoreo=%s, costo_mano_obra=%s,
                   gastos_indirectos=%s, porcentaje_merma_esperada=%s
               WHERE id_producto=%s""",
            (
                data["codigo"].strip().upper(),
                data["nombre"].strip(),
                data["categoria"],
                data.get("descripcion", "").strip(),
                (data.get("imagen_url") or "").strip() or None,
                float(data["precio_menudeo"]),
                float(data["precio_mayoreo"]),
                float(data.get("costo_mano_obra", 0)),
                float(data.get("gastos_indirectos", 0)),
                float(data.get("porcentaje_merma_esperada", 25)),
                id_producto
            )
        )
        conn.commit()
        cur.close()
        return jsonify({"mensaje": "Producto actualizado"})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@produccion_bp.route("/productos/<int:id_producto>/receta", methods=["POST"])
def guardar_item_receta(id_producto):
    data = request.get_json() or {}
    id_materia = data.get("id_materia")
    cantidad_por_unidad = float(data.get("cantidad_por_unidad", 0))
    if not id_materia or cantidad_por_unidad <= 0:
        return jsonify({"error": "id_materia y cantidad_por_unidad > 0 son obligatorios"}), 400

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            """INSERT INTO recetas_producto (id_producto, id_materia, cantidad_por_unidad, notas)
               VALUES (%s, %s, %s, %s)
               ON DUPLICATE KEY UPDATE cantidad_por_unidad = VALUES(cantidad_por_unidad), notas = VALUES(notas)""",
            (id_producto, int(id_materia), cantidad_por_unidad, data.get("notas", ""))
        )
        conn.commit()
        cur.close()
        return jsonify({"mensaje": "Receta actualizada"}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@produccion_bp.route("/productos/<int:id_producto>/receta/<int:id_materia>", methods=["DELETE"])
def eliminar_item_receta(id_producto, id_materia):
    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            "DELETE FROM recetas_producto WHERE id_producto = %s AND id_materia = %s",
            (id_producto, id_materia)
        )
        conn.commit()
        cur.close()
        return jsonify({"mensaje": "Insumo eliminado de la receta"})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@produccion_bp.route("/upload-imagen", methods=["POST"])
def subir_imagen_producto():
    if "imagen" not in request.files:
        return jsonify({"error": "No se envio ningun archivo"}), 400
    archivo = request.files["imagen"]
    if not archivo.filename:
        return jsonify({"error": "Nombre de archivo vacio"}), 400

    ext = os.path.splitext(archivo.filename)[1].lower()
    if ext not in (".jpg", ".jpeg", ".png", ".webp"):
        return jsonify({"error": "Formato no permitido. Usa JPG, PNG o WEBP"}), 400

    nombre_seguro = f"prod_{int(time.time())}_{secure_filename(archivo.filename)}"
    ruta_destino = os.path.join(current_app.config["UPLOAD_FOLDER"], nombre_seguro)
    archivo.save(ruta_destino)
    return jsonify({
        "mensaje": "Imagen subida",
        "imagen_url": f"http://localhost:5000/uploads/productos/{nombre_seguro}"
    }), 201

@produccion_bp.route("/ordenes", methods=["GET"])
def listar_ordenes():
    rows = fetch_all(
        """SELECT op.*, p.codigo AS producto_codigo, p.nombre AS producto_nombre, u.nombre_completo AS responsable
           FROM ordenes_produccion op
           JOIN productos p ON op.id_producto = p.id_producto
           LEFT JOIN usuarios u ON op.id_responsable = u.id_usuario
           ORDER BY op.id_orden DESC"""
    )
    return jsonify(rows)

@produccion_bp.route("/ordenes", methods=["POST"])
def crear_orden_produccion():
    """Crea una orden de produccion (normal o ligada a un pedido personalizado via id_venta)
       y DESCUENTA AUTOMATICAMENTE del inventario SQL segun la receta."""
    data = request.get_json() or {}
    id_producto = data.get("id_producto")
    cantidad_producir = int(data.get("cantidad_producir", 0))
    sobrante_dm2 = float(data.get("sobrante_aprovechable_dm2", 0))
    id_venta = data.get("id_venta")
    observaciones = (data.get("observaciones") or data.get("notas") or "").strip()

    if not id_producto or cantidad_producir <= 0:
        return jsonify({"error": "id_producto y cantidad_producir > 0 son obligatorios"}), 400

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("SELECT * FROM productos WHERE id_producto = %s", (int(id_producto),))
        prod = cur.fetchone()
        if not prod:
            conn.rollback()
            return jsonify({"error": "Producto no encontrado"}), 404

        cur.execute(
            """SELECT r.id_materia, r.cantidad_por_unidad, mp.nombre, mp.tipo, mp.unidad_medida,
                      mp.stock_actual, mp.costo_unitario
               FROM recetas_producto r
               JOIN materias_primas mp ON r.id_materia = mp.id_materia
               WHERE r.id_producto = %s FOR UPDATE""",
            (int(id_producto),)
        )
        receta = cur.fetchall()
        if not receta:
            conn.rollback()
            return jsonify({"error": "Este producto no tiene ficha tecnica / receta configurada"}), 400

        faltantes = []
        consumos_calculados = []
        merma_total_dm2 = 0.0

        for item in receta:
            req_cant = round(float(item["cantidad_por_unidad"]) * cantidad_producir, 4)
            disp = float(item["stock_actual"])
            if disp < req_cant:
                faltantes.append(
                    f"{item['nombre']} (requerido: {req_cant} {item['unidad_medida']}, disponible: {disp} {item['unidad_medida']})"
                )
            else:
                costo_calc = round(req_cant * float(item["costo_unitario"]), 2)
                consumos_calculados.append({
                    "id_materia": int(item["id_materia"]),
                    "nombre": item["nombre"],
                    "tipo": item["tipo"],
                    "unidad_medida": item["unidad_medida"],
                    "cantidad_consumida": req_cant,
                    "costo_calculado": costo_calc,
                    "stock_anterior": disp
                })
                if item["tipo"] == "Piel":
                    pct_merma = float(prod["porcentaje_merma_esperada"]) / 100.0
                    merma_total_dm2 += round(req_cant * pct_merma, 2)

        if faltantes:
            conn.rollback()
            return jsonify({
                "error": "No hay suficiente materia prima en almacen para producir este lote",
                "faltantes": faltantes
            }), 400

        folio = (data.get("folio") or "").strip() or f"OP-{int(time.time())}"
        cur.execute(
            """INSERT INTO ordenes_produccion
               (folio, id_producto, cantidad_producir, etapa_actual, estado,
                merma_piel_dm2, sobrante_aprovechable_dm2, fecha_inicio, fecha_objetivo,
                id_responsable, observaciones, id_venta)
               VALUES (%s, %s, %s, 'Corte', 'En proceso', %s, %s, %s, %s, %s, %s, %s)""",
            (
                folio,
                int(id_producto),
                cantidad_producir,
                round(merma_total_dm2, 2),
                round(sobrante_dm2, 2),
                data.get("fecha_inicio") or __import__("datetime").date.today().isoformat(),
                data.get("fecha_objetivo") or None,
                data.get("id_responsable"),
                observaciones,
                int(id_venta) if id_venta else None
            )
        )
        id_orden = cur.lastrowid

        for c in consumos_calculados:
            stock_res = round(c["stock_anterior"] - c["cantidad_consumida"], 4)
            cur.execute("UPDATE materias_primas SET stock_actual = %s WHERE id_materia = %s", (stock_res, c["id_materia"]))
            cur.execute(
                """INSERT INTO consumo_orden_produccion (id_orden, id_materia, cantidad_consumida, costo_calculado)
                   VALUES (%s, %s, %s, %s)""",
                (id_orden, c["id_materia"], c["cantidad_consumida"], c["costo_calculado"])
            )
            cur.execute(
                """INSERT INTO movimientos_materia_prima
                   (id_materia, tipo_movimiento, cantidad, stock_anterior, stock_resultante, referencia, observaciones, id_usuario)
                   VALUES (%s, 'SALIDA_PRODUCCION', %s, %s, %s, %s, %s, %s)""",
                (
                    c["id_materia"],
                    c["cantidad_consumida"],
                    c["stock_anterior"],
                    stock_res,
                    folio,
                    f"Produccion de {cantidad_producir} x {prod['nombre']}",
                    data.get("id_responsable")
                )
            )

        conn.commit()
        cur.close()
        return jsonify({
            "mensaje": "Orden creada e insumos descontados automaticamente del inventario",
            "id_orden": id_orden,
            "folio": folio,
            "folio_orden": folio,
            "merma_estimada_dm2": round(merma_total_dm2, 2),
            "insumos_descontados": consumos_calculados
        }), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@produccion_bp.route("/ordenes/<int:id_orden>/etapa", methods=["PATCH"])
def actualizar_etapa_orden(id_orden):
    data = request.get_json() or {}
    etapa = data.get("etapa_actual")
    estado = data.get("estado")
    merma = data.get("merma_piel_dm2")
    sobrante = data.get("sobrante_aprovechable_dm2")

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("SELECT * FROM ordenes_produccion WHERE id_orden = %s", (id_orden,))
        orden = cur.fetchone()
        if not orden:
            conn.rollback()
            return jsonify({"error": "Orden no encontrada"}), 404

        nueva_etapa = etapa or orden["etapa_actual"]
        nuevo_estado = estado or orden["estado"]
        nueva_merma = float(merma) if merma is not None else float(orden["merma_piel_dm2"])
        nuevo_sobrante = float(sobrante) if sobrante is not None else float(orden["sobrante_aprovechable_dm2"])

        cur.execute(
            """UPDATE ordenes_produccion
               SET etapa_actual=%s, estado=%s, merma_piel_dm2=%s, sobrante_aprovechable_dm2=%s
               WHERE id_orden=%s""",
            (nueva_etapa, nuevo_estado, nueva_merma, nuevo_sobrante, id_orden)
        )
        conn.commit()
        cur.close()
        return jsonify({"mensaje": "Avance de orden actualizado", "etapa_actual": nueva_etapa, "estado": nuevo_estado})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@produccion_bp.route("/calidad", methods=["GET"])
def listar_inspecciones():
    rows = fetch_all(
        """SELECT ic.*, op.folio AS folio_orden, op.id_venta, p.nombre AS producto_nombre, p.codigo AS producto_codigo
           FROM inspecciones_calidad ic
           JOIN ordenes_produccion op ON ic.id_orden = op.id_orden
           JOIN productos p ON op.id_producto = p.id_producto
           ORDER BY ic.id_inspeccion DESC"""
    )
    return jsonify(rows)

@produccion_bp.route("/calidad", methods=["POST"])
def registrar_inspeccion_calidad():
    """Registra inspeccion de calidad:
       - Si es orden normal (sin id_venta): suma aprobadas a Inventario de Producto Terminado.
       - Si es pedido personalizado (con id_venta): NO suma al stock publico; pasa directo a entrega en Ventas.
       - Si hay rechazadas en un pedido personalizado: genera orden de reposicion automatica."""
    data = request.get_json() or {}
    id_orden = data.get("id_orden")
    cantidad_inspeccionada = int(data.get("cantidad_inspeccionada", 0))
    cantidad_aprobada = int(data.get("cantidad_aprobada", 0))
    cantidad_rechazada = int(data.get("cantidad_rechazada", max(0, cantidad_inspeccionada - cantidad_aprobada)))

    if not id_orden or cantidad_inspeccionada <= 0:
        return jsonify({"error": "id_orden y cantidad_inspeccionada > 0 son obligatorios"}), 400

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute("SELECT * FROM ordenes_produccion WHERE id_orden = %s FOR UPDATE", (int(id_orden),))
        orden = cur.fetchone()
        if not orden:
            conn.rollback()
            return jsonify({"error": "Orden de produccion no encontrada"}), 404

        resultado = data.get("resultado") or ("Aprobado" if cantidad_aprobada > 0 else "Rechazado")
        folio_lote = (data.get("folio_lote") or "").strip() or f"L-{int(time.time())}"

        cur.execute(
            """INSERT INTO inspecciones_calidad
               (folio_lote, id_orden, cantidad_inspeccionada, cantidad_aprobada, cantidad_rechazada,
                costuras_ok, cantos_ok, piel_ok, herrajes_ok, resultado, observaciones, id_inspector)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (
                folio_lote,
                int(id_orden),
                cantidad_inspeccionada,
                cantidad_aprobada,
                cantidad_rechazada,
                1 if data.get("costuras_ok", True) else 0,
                1 if data.get("cantos_ok", True) else 0,
                1 if data.get("piel_ok", True) else 0,
                1 if data.get("herrajes_ok", True) else 0,
                resultado,
                data.get("observaciones", ""),
                data.get("id_inspector")
            )
        )

        id_prod = int(orden["id_producto"])
        es_pedido_personalizado = bool(orden.get("id_venta"))

        # Solo las ordenes normales suben al stock publico de Producto Terminado
        if cantidad_aprobada > 0 and not es_pedido_personalizado:
            cur.execute("INSERT IGNORE INTO inventario_producto_terminado (id_producto, stock_disponible, stock_minimo) VALUES (%s, 0, 5)", (id_prod,))
            cur.execute("UPDATE inventario_producto_terminado SET stock_disponible = stock_disponible + %s WHERE id_producto = %s", (cantidad_aprobada, id_prod))
            cur.execute(
                "INSERT INTO movimientos_producto_terminado (id_producto, tipo_movimiento, cantidad, referencia) VALUES (%s, 'ENTRADA_CALIDAD', %s, %s)",
                (id_prod, cantidad_aprobada, folio_lote)
            )

        cur.execute("UPDATE ordenes_produccion SET estado = 'Completada', etapa_actual = 'Finalizada', fecha_fin = NOW() WHERE id_orden = %s", (int(id_orden),))

        # Si hay piezas rechazadas y la orden viene de un pedido, crear orden de reposicion automatica
        mensaje_extra = ""
        folio_reposicion = None
        if cantidad_rechazada > 0 and es_pedido_personalizado:
            cur.execute("SELECT * FROM productos WHERE id_producto = %s", (id_prod,))
            prod = cur.fetchone()
            cur.execute(
                """SELECT r.id_materia, r.cantidad_por_unidad, mp.nombre, mp.tipo, mp.unidad_medida,
                          mp.stock_actual, mp.costo_unitario
                   FROM recetas_producto r
                   JOIN materias_primas mp ON r.id_materia = mp.id_materia
                   WHERE r.id_producto = %s FOR UPDATE""",
                (id_prod,)
            )
            receta = cur.fetchall()
            faltantes_rep = []
            consumos_rep = []
            merma_rep = 0.0

            for item in receta:
                req_cant = round(float(item["cantidad_por_unidad"]) * cantidad_rechazada, 4)
                disp = float(item["stock_actual"])
                if disp < req_cant:
                    faltantes_rep.append(f"{item['nombre']} (faltan {round(req_cant - disp, 2)} {item['unidad_medida']})")
                else:
                    consumos_rep.append({
                        "id_materia": int(item["id_materia"]),
                        "cantidad_consumida": req_cant,
                        "costo_calculado": round(req_cant * float(item["costo_unitario"]), 2),
                        "stock_anterior": disp
                    })
                    if item["tipo"] == "Piel" and prod:
                        merma_rep += round(req_cant * (float(prod["porcentaje_merma_esperada"]) / 100.0), 2)

            if not faltantes_rep and receta:
                folio_reposicion = f"OP-REP-{int(time.time())}"
                cur.execute(
                    """INSERT INTO ordenes_produccion
                       (folio, id_producto, cantidad_producir, etapa_actual, estado,
                        merma_piel_dm2, sobrante_aprovechable_dm2, fecha_inicio, id_responsable, observaciones, id_venta)
                       VALUES (%s, %s, %s, 'Corte', 'En proceso', %s, 0, %s, %s, %s, %s)""",
                    (
                        folio_reposicion,
                        id_prod,
                        cantidad_rechazada,
                        round(merma_rep, 2),
                        __import__("datetime").date.today().isoformat(),
                        data.get("id_inspector"),
                        f"Reposicion automatica por {cantidad_rechazada} pza(s) rechazada(s) en {orden['folio']}",
                        int(orden["id_venta"])
                    )
                )
                id_orden_rep = cur.lastrowid
                for c in consumos_rep:
                    stock_res = round(c["stock_anterior"] - c["cantidad_consumida"], 4)
                    cur.execute("UPDATE materias_primas SET stock_actual = %s WHERE id_materia = %s", (stock_res, c["id_materia"]))
                    cur.execute(
                        "INSERT INTO consumo_orden_produccion (id_orden, id_materia, cantidad_consumida, costo_calculado) VALUES (%s, %s, %s, %s)",
                        (id_orden_rep, c["id_materia"], c["cantidad_consumida"], c["costo_calculado"])
                    )
                    cur.execute(
                        """INSERT INTO movimientos_materia_prima
                           (id_materia, tipo_movimiento, cantidad, stock_anterior, stock_resultante, referencia, observaciones, id_usuario)
                           VALUES (%s, 'SALIDA_PRODUCCION', %s, %s, %s, %s, %s, %s)""",
                        (
                            c["id_materia"],
                            c["cantidad_consumida"],
                            c["stock_anterior"],
                            stock_res,
                            folio_reposicion,
                            f"Reposicion calidad de {cantidad_rechazada} x {prod['nombre'] if prod else ''}",
                            data.get("id_inspector")
                        )
                    )
                mensaje_extra = f" | Se genero orden de reposicion {folio_reposicion} por {cantidad_rechazada} pza(s) faltante(s)."
            else:
                mensaje_extra = f" | ATENCION: Faltan {cantidad_rechazada} pza(s) por reponer, pero no hay material suficiente ({', '.join(faltantes_rep)})."

        destino_txt = "asignadas directo al pedido personalizado (no se sumaron al stock publico)" if es_pedido_personalizado else "enviadas a Inventario de Producto Terminado"
        conn.commit()
        cur.close()
        return jsonify({
            "mensaje": f"Inspeccion registrada ({cantidad_aprobada} aprobadas {destino_txt}, {cantidad_rechazada} rechazadas).{mensaje_extra}",
            "folio_lote": folio_lote,
            "cantidad_aprobada": cantidad_aprobada,
            "folio_reposicion": folio_reposicion
        }), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()