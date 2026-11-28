from flask import Blueprint, request, jsonify
from db import fetch_all, get_db_connection

ventas_bp = Blueprint("ventas_bp", __name__)

@ventas_bp.route("/clientes", methods=["GET"])
def listar_clientes():
    return jsonify(fetch_all("SELECT * FROM clientes WHERE activo = 1 ORDER BY id_cliente DESC"))

@ventas_bp.route("/clientes", methods=["POST"])
def crear_cliente():
    data = request.get_json() or {}
    if not data.get("nombre_razon_social"):
        return jsonify({"error": "nombre_razon_social es obligatorio"}), 400

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            """INSERT INTO clientes (nombre_razon_social, rfc, tipo_cliente, telefono, correo, direccion, activo)
               VALUES (%s, %s, %s, %s, %s, %s, 1)""",
            (
                data["nombre_razon_social"].strip(),
                (data.get("rfc") or "").strip().upper() or None,
                data.get("tipo_cliente", "Consumidor final"),
                data.get("telefono", "").strip(),
                data.get("correo", "").strip(),
                data.get("direccion", "").strip()
            )
        )
        conn.commit()
        new_id = cur.lastrowid
        cur.close()
        return jsonify({"mensaje": "Cliente registrado", "id_cliente": new_id}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@ventas_bp.route("", methods=["GET"])
def listar_ventas():
    rows = fetch_all(
        """SELECT v.*, c.nombre_razon_social AS cliente_nombre, c.tipo_cliente,
                  (SELECT GROUP_CONCAT(CONCAT(dv.cantidad, 'x ', p.nombre) SEPARATOR ', ')
                   FROM detalle_ventas dv
                   JOIN productos p ON dv.id_producto = p.id_producto
                   WHERE dv.id_venta = v.id_venta) AS productos_detalle,
                  (SELECT dv.id_producto FROM detalle_ventas dv WHERE dv.id_venta = v.id_venta LIMIT 1) AS primer_id_producto,
                  (SELECT dv.cantidad FROM detalle_ventas dv WHERE dv.id_venta = v.id_venta LIMIT 1) AS primera_cantidad,
                  (SELECT COALESCE(SUM(dv.cantidad), 0) FROM detalle_ventas dv WHERE dv.id_venta = v.id_venta) AS total_piezas_pedido,
                  (SELECT op.id_orden FROM ordenes_produccion op WHERE op.id_venta = v.id_venta ORDER BY op.id_orden DESC LIMIT 1) AS id_orden_produccion,
                  (SELECT op.estado FROM ordenes_produccion op WHERE op.id_venta = v.id_venta ORDER BY op.id_orden DESC LIMIT 1) AS estado_produccion,
                  (SELECT COALESCE(SUM(ic.cantidad_aprobada), 0)
                   FROM inspecciones_calidad ic
                   JOIN ordenes_produccion op ON ic.id_orden = op.id_orden
                   WHERE op.id_venta = v.id_venta) AS piezas_aprobadas_calidad
           FROM ventas v
           JOIN clientes c ON v.id_cliente = c.id_cliente
           ORDER BY v.id_venta DESC"""
    )
    return jsonify(rows)

@ventas_bp.route("", methods=["POST"])
def registrar_venta():
    """Registra una venta directa desde admin y descuenta del inventario de producto terminado."""
    data = request.get_json() or {}
    id_cliente = data.get("id_cliente")
    items = data.get("items") or []
    tipo_precio = data.get("tipo_precio", "Menudeo")
    pct_desc = float(data.get("porcentaje_descuento", 0))

    if not id_cliente or not items:
        return jsonify({"error": "Cliente y al menos un producto son obligatorios"}), 400

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        subtotal = 0.0
        lineas = []

        for it in items:
            id_prod = int(it["id_producto"])
            cant = int(it["cantidad"])
            if cant <= 0:
                conn.rollback()
                return jsonify({"error": "La cantidad vendida debe ser mayor a 0"}), 400

            cur.execute("SELECT * FROM productos WHERE id_producto = %s", (id_prod,))
            prod = cur.fetchone()
            if not prod:
                conn.rollback()
                return jsonify({"error": f"Producto {id_prod} no encontrado"}), 404

            cur.execute("SELECT stock_disponible FROM inventario_producto_terminado WHERE id_producto = %s FOR UPDATE", (id_prod,))
            inv = cur.fetchone()
            disp = int(inv["stock_disponible"]) if inv else 0
            if disp < cant:
                conn.rollback()
                return jsonify({
                    "error": f"Stock insuficiente en producto terminado para {prod['nombre']}. Disponible: {disp}, Solicitado: {cant}"
                }), 400

            precio_unit = float(prod["precio_mayoreo"] if tipo_precio == "Mayoreo" else prod["precio_menudeo"])
            if "precio_unitario" in it and it["precio_unitario"] is not None:
                precio_unit = float(it["precio_unitario"])

            imp = round(precio_unit * cant, 2)
            subtotal += imp
            lineas.append({
                "id_producto": id_prod,
                "cantidad": cant,
                "precio_unitario": precio_unit,
                "importe": imp
            })

        descuento_monto = round(subtotal * (pct_desc / 100.0), 2)
        total = round(subtotal - descuento_monto, 2)
        folio = (data.get("folio_nota") or "").strip() or f"NV-{int(__import__('time').time())}"

        cur.execute(
            """INSERT INTO ventas
               (folio_nota, id_cliente, canal_venta, tipo_precio, porcentaje_descuento,
                subtotal, descuento_monto, total, estado_entrega, guia_envio, id_vendedor,
                anticipo_monto, saldo_pendiente, metodo_pago, sucursal_recoleccion)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 0, 'Pago en caja', 'Taller Matriz Zona Piel')""",
            (
                folio,
                int(id_cliente),
                data.get("canal_venta", "Tienda PWA"),
                tipo_precio,
                pct_desc,
                round(subtotal, 2),
                descuento_monto,
                total,
                data.get("estado_entrega", "Entregada"),
                data.get("guia_envio", "Recoger en taller"),
                data.get("id_vendedor"),
                total
            )
        )
        id_venta = cur.lastrowid

        for l in lineas:
            cur.execute(
                "INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario, importe) VALUES (%s, %s, %s, %s, %s)",
                (id_venta, l["id_producto"], l["cantidad"], l["precio_unitario"], l["importe"])
            )
            cur.execute(
                "UPDATE inventario_producto_terminado SET stock_disponible = stock_disponible - %s WHERE id_producto = %s",
                (l["cantidad"], l["id_producto"])
            )
            cur.execute(
                "INSERT INTO movimientos_producto_terminado (id_producto, tipo_movimiento, cantidad, referencia) VALUES (%s, 'SALIDA_VENTA', %s, %s)",
                (l["id_producto"], l["cantidad"], folio)
            )

        conn.commit()
        cur.close()
        return jsonify({"mensaje": "Venta registrada y stock de producto terminado descontado", "id_venta": id_venta, "folio_nota": folio, "total": total}), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@ventas_bp.route("/catalogo-publico", methods=["GET"])
def catalogo_publico():
    rows = fetch_all(
        """SELECT p.id_producto, p.codigo, p.nombre, p.categoria, p.descripcion,
                  p.imagen_url, p.precio_menudeo, p.precio_mayoreo,
                  COALESCE(ipt.stock_disponible, 0) AS stock_disponible
           FROM productos p
           LEFT JOIN inventario_producto_terminado ipt ON p.id_producto = ipt.id_producto
           WHERE p.activo = 1
           ORDER BY p.id_producto DESC"""
    )
    return jsonify(rows)

@ventas_bp.route("/mis-pedidos/<int:id_usuario>", methods=["GET"])
def mis_pedidos_cliente(id_usuario):
    rows = fetch_all(
        """SELECT v.*, c.nombre_razon_social AS cliente_nombre,
                  (SELECT GROUP_CONCAT(CONCAT(dv.cantidad, 'x ', p.nombre) SEPARATOR ', ')
                   FROM detalle_ventas dv
                   JOIN productos p ON dv.id_producto = p.id_producto
                   WHERE dv.id_venta = v.id_venta) AS productos_detalle
           FROM ventas v
           JOIN clientes c ON v.id_cliente = c.id_cliente
           WHERE c.id_usuario = %s
           ORDER BY v.id_venta DESC""",
        (id_usuario,)
    )
    return jsonify(rows)

def _obtener_o_crear_cliente(cur, id_usuario, tipo_precio, datos_comprador, sucursal):
    cur.execute("SELECT id_cliente FROM clientes WHERE id_usuario = %s LIMIT 1", (int(id_usuario),))
    cli = cur.fetchone()
    if cli:
        return int(cli["id_cliente"])

    cur.execute("SELECT nombre_completo, correo, telefono FROM usuarios WHERE id_usuario = %s", (int(id_usuario),))
    u = cur.fetchone()
    if not u:
        return None
    cur.execute(
        """INSERT INTO clientes (id_usuario, nombre_razon_social, tipo_cliente, telefono, correo, direccion, activo)
           VALUES (%s, %s, %s, %s, %s, %s, 1)""",
        (
            int(id_usuario),
            u["nombre_completo"],
            "Mayorista" if tipo_precio == "Mayoreo" else "Consumidor final",
            u.get("telefono", ""),
            u["correo"],
            sucursal or datos_comprador or "Recoger en sucursal"
        )
    )
    return cur.lastrowid

@ventas_bp.route("/pedido-cliente", methods=["POST"])
def crear_pedido_cliente():
    data = request.get_json() or {}
    id_usuario = data.get("id_usuario")
    items = data.get("items") or []
    tipo_precio = data.get("tipo_precio", "Menudeo")
    sucursal = (data.get("sucursal_recoleccion") or "").strip()
    datos_comprador = (data.get("datos_comprador") or "").strip()
    metodo_pago = (data.get("metodo_pago") or "Pagar al recoger").strip()
    ultimos_4 = (data.get("ultimos_4") or "").strip()

    if not id_usuario or not items:
        return jsonify({"error": "Debes iniciar sesion y tener al menos un producto en tu carrito"}), 400
    if not sucursal or not datos_comprador:
        return jsonify({"error": "Completa tus datos de contacto y elige una sucursal para recoger tu pedido"}), 400

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        id_cliente = _obtener_o_crear_cliente(cur, id_usuario, tipo_precio, datos_comprador, sucursal)
        if not id_cliente:
            conn.rollback()
            return jsonify({"error": "Usuario no encontrado"}), 404

        subtotal = 0.0
        lineas = []
        for it in items:
            id_prod = int(it["id_producto"])
            cant = int(it["cantidad"])
            if cant <= 0:
                conn.rollback()
                return jsonify({"error": "La cantidad debe ser mayor a 0"}), 400

            cur.execute("SELECT * FROM productos WHERE id_producto = %s", (id_prod,))
            prod = cur.fetchone()
            if not prod:
                conn.rollback()
                return jsonify({"error": "Producto no encontrado"}), 404

            cur.execute("SELECT stock_disponible FROM inventario_producto_terminado WHERE id_producto = %s FOR UPDATE", (id_prod,))
            inv = cur.fetchone()
            disp = int(inv["stock_disponible"]) if inv else 0
            if disp < cant:
                conn.rollback()
                return jsonify({"error": f"Stock insuficiente de {prod['nombre']}. Disponible: {disp} pzas"}), 400

            precio_unit = float(prod["precio_mayoreo"] if tipo_precio == "Mayoreo" else prod["precio_menudeo"])
            imp = round(precio_unit * cant, 2)
            subtotal += imp
            lineas.append({"id_producto": id_prod, "cantidad": cant, "precio_unitario": precio_unit, "importe": imp})

        total = round(subtotal, 2)
        pagado_antes = metodo_pago == "Pagar ahora"
        anticipo = total if pagado_antes else 0.0
        saldo = 0.0 if pagado_antes else total
        texto_pago = f"Tarjeta ****{ultimos_4}" if (pagado_antes and ultimos_4) else metodo_pago
        folio = f"WEB-{int(__import__('time').time())}"

        cur.execute(
            """INSERT INTO ventas
               (folio_nota, id_cliente, canal_venta, tipo_precio, porcentaje_descuento,
                subtotal, descuento_monto, total, estado_entrega, guia_envio, id_vendedor,
                es_personalizado, anticipo_monto, saldo_pendiente, metodo_pago, sucursal_recoleccion, datos_comprador)
               VALUES (%s, %s, %s, %s, 0, %s, 0, %s, 'Pendiente', %s, NULL, 0, %s, %s, %s, %s, %s)""",
            (
                folio,
                id_cliente,
                "Mayoreo B2B" if tipo_precio == "Mayoreo" else "Tienda PWA",
                tipo_precio,
                total,
                total,
                sucursal,
                anticipo,
                saldo,
                texto_pago,
                sucursal,
                datos_comprador
            )
        )
        id_venta = cur.lastrowid

        for l in lineas:
            cur.execute(
                "INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario, importe) VALUES (%s, %s, %s, %s, %s)",
                (id_venta, l["id_producto"], l["cantidad"], l["precio_unitario"], l["importe"])
            )
            cur.execute(
                "UPDATE inventario_producto_terminado SET stock_disponible = stock_disponible - %s WHERE id_producto = %s",
                (l["cantidad"], l["id_producto"])
            )
            cur.execute(
                "INSERT INTO movimientos_producto_terminado (id_producto, tipo_movimiento, cantidad, referencia) VALUES (%s, 'SALIDA_VENTA', %s, %s)",
                (l["id_producto"], l["cantidad"], folio)
            )

        conn.commit()
        cur.close()
        return jsonify({
            "mensaje": "Pedido confirmado con exito",
            "id_venta": id_venta,
            "folio_nota": folio,
            "total": total,
            "anticipo_monto": anticipo,
            "saldo_pendiente": saldo
        }), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@ventas_bp.route("/pedido-personalizado", methods=["POST"])
def crear_pedido_personalizado():
    """Pedido personalizado / mayoreo corporativo con multiples productos: minimo 5 pzas por producto y 20 pzas en total. Anticipo del 50%."""
    data = request.get_json() or {}
    id_usuario = data.get("id_usuario")
    items = data.get("items") or []
    notas = (data.get("notas_personalizacion") or "").strip()
    sucursal = (data.get("sucursal_recoleccion") or "").strip()
    datos_comprador = (data.get("datos_comprador") or "").strip()
    ultimos_4 = (data.get("ultimos_4") or "").strip()

    if not id_usuario:
        return jsonify({"error": "Debes iniciar sesion para solicitar un pedido personalizado"}), 400
    if not items:
        return jsonify({"error": "Agrega al menos un producto a tu pedido personalizado"}), 400
    if not sucursal or not datos_comprador or not notas:
        return jsonify({"error": "Completa los datos de tu empresa/contacto, las notas de personalizacion y la sucursal"}), 400

    conn = get_db_connection()
    try:
        cur = conn.cursor()
        id_cliente = _obtener_o_crear_cliente(cur, id_usuario, "Mayoreo", datos_comprador, sucursal)
        if not id_cliente:
            conn.rollback()
            return jsonify({"error": "Usuario no encontrado"}), 404

        subtotal = 0.0
        total_piezas = 0
        lineas = []

        for it in items:
            id_prod = int(it.get("id_producto") or 0)
            cant = int(it.get("cantidad") or 0)
            if cant < 5:
                conn.rollback()
                return jsonify({"error": "Cada producto del pedido personalizado debe tener minimo 5 piezas"}), 400

            cur.execute("SELECT * FROM productos WHERE id_producto = %s", (id_prod,))
            prod = cur.fetchone()
            if not prod:
                conn.rollback()
                return jsonify({"error": f"Producto {id_prod} no encontrado"}), 404

            precio_unit = float(prod["precio_mayoreo"])
            imp = round(precio_unit * cant, 2)
            subtotal += imp
            total_piezas += cant
            lineas.append({
                "id_producto": id_prod,
                "cantidad": cant,
                "precio_unitario": precio_unit,
                "importe": imp
            })

        if total_piezas < 20:
            conn.rollback()
            return jsonify({"error": f"Debes juntar minimo 20 piezas en total para un pedido al mayoreo (llevas {total_piezas})"}), 400

        total = round(subtotal, 2)
        anticipo = round(total * 0.5, 2)
        saldo = round(total - anticipo, 2)
        folio = f"PERS-{int(__import__('time').time())}"
        metodo_pago_txt = f"Anticipo 50% (Tarjeta ****{ultimos_4})" if ultimos_4 else "Anticipo 50% + 50% al entregar"

        cur.execute(
            """INSERT INTO ventas
               (folio_nota, id_cliente, canal_venta, tipo_precio, porcentaje_descuento,
                subtotal, descuento_monto, total, estado_entrega, guia_envio, id_vendedor,
                es_personalizado, notas_personalizacion, anticipo_monto, saldo_pendiente,
                metodo_pago, sucursal_recoleccion, datos_comprador)
               VALUES (%s, %s, 'Corporativo', 'Mayoreo', 0, %s, 0, %s, 'Pendiente', %s, NULL,
                       1, %s, %s, %s, %s, %s, %s)""",
            (
                folio,
                id_cliente,
                total,
                total,
                sucursal,
                notas,
                anticipo,
                saldo,
                metodo_pago_txt,
                sucursal,
                datos_comprador
            )
        )
        id_venta = cur.lastrowid

        for l in lineas:
            cur.execute(
                "INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario, importe) VALUES (%s, %s, %s, %s, %s)",
                (id_venta, l["id_producto"], l["cantidad"], l["precio_unitario"], l["importe"])
            )

        conn.commit()
        cur.close()
        return jsonify({
            "mensaje": "Pago aprobado y pedido personalizado registrado con anticipo del 50%",
            "id_venta": id_venta,
            "folio_nota": folio,
            "total": total,
            "anticipo_monto": anticipo,
            "saldo_pendiente": saldo
        }), 201
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()

@ventas_bp.route("/<int:id_venta>/estado", methods=["PATCH"])
def actualizar_estado_venta(id_venta):
    data = request.get_json() or {}
    nuevo_estado = data.get("estado_entrega")
    motivo = (data.get("motivo_cancelacion") or "").strip()

    if nuevo_estado not in ("Pendiente", "En proceso", "En preparacion", "Entregada", "Cancelada"):
        return jsonify({"error": "Estado no valido"}), 400

    conn = get_db_connection()
    try:
        cur = conn.cursor()

        if nuevo_estado == "Entregada":
            cur.execute("SELECT es_personalizado FROM ventas WHERE id_venta = %s", (id_venta,))
            v = cur.fetchone()
            if v and int(v["es_personalizado"] or 0) == 1:
                cur.execute("SELECT COALESCE(SUM(cantidad), 0) AS pedidas FROM detalle_ventas WHERE id_venta = %s", (id_venta,))
                pedidas = int((cur.fetchone() or {}).get("pedidas") or 0)

                cur.execute(
                    """SELECT COALESCE(SUM(ic.cantidad_aprobada), 0) AS aprobadas
                       FROM inspecciones_calidad ic
                       JOIN ordenes_produccion op ON ic.id_orden = op.id_orden
                       WHERE op.id_venta = %s""",
                    (id_venta,)
                )
                aprobadas = int((cur.fetchone() or {}).get("aprobadas") or 0)

                if aprobadas < pedidas:
                    conn.rollback()
                    return jsonify({
                        "error": f"No puedes entregar este pedido: faltan {pedidas - aprobadas} pieza(s) por aprobar en Control de Calidad ({aprobadas}/{pedidas})."
                    }), 400

            cur.execute(
                "UPDATE ventas SET estado_entrega = %s, anticipo_monto = total, saldo_pendiente = 0 WHERE id_venta = %s",
                (nuevo_estado, id_venta)
            )
        elif nuevo_estado == "Cancelada":
            cur.execute(
                "UPDATE ventas SET estado_entrega = %s, motivo_cancelacion = %s WHERE id_venta = %s",
                (nuevo_estado, motivo or "Cancelado por administracion", id_venta)
            )
        else:
            cur.execute(
                "UPDATE ventas SET estado_entrega = %s WHERE id_venta = %s",
                (nuevo_estado, id_venta)
            )
        conn.commit()
        cur.close()
        return jsonify({"mensaje": f"Pedido marcado como {nuevo_estado}"})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 400
    finally:
        conn.close()