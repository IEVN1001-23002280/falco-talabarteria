from flask import Blueprint, jsonify
from db import fetch_all, fetch_one

dashboard_bp = Blueprint("dashboard_bp", __name__)

@dashboard_bp.route("/resumen", methods=["GET"])
def resumen_dashboard():
    ingresos_row = fetch_one("SELECT COALESCE(SUM(total), 0) AS ingresos_totales, COUNT(*) AS total_pedidos FROM ventas")
    piezas_row = fetch_one("SELECT COALESCE(SUM(cantidad), 0) AS piezas_vendidas FROM detalle_ventas")
    costo_mp_row = fetch_one("SELECT COALESCE(SUM(costo_calculado), 0) AS costo_materia_prima FROM consumo_orden_produccion")
    merma_row = fetch_one("SELECT COALESCE(SUM(merma_piel_dm2), 0) AS merma_total_dm2, COALESCE(SUM(sobrante_aprovechable_dm2), 0) AS sobrante_total_dm2 FROM ordenes_produccion")
    alertas_mp = fetch_all(
        """SELECT id_materia, codigo, nombre, tipo, unidad_medida, stock_actual, stock_minimo
           FROM materias_primas
           WHERE activo = 1 AND stock_actual <= stock_minimo
           ORDER BY stock_actual ASC"""
    )
    ventas_canal = fetch_all(
        """SELECT canal_venta, COUNT(*) AS pedidos, COALESCE(SUM(total), 0) AS ingresos
           FROM ventas
           GROUP BY canal_venta
           ORDER BY ingresos DESC"""
    )
    top_productos = fetch_all(
        """SELECT p.codigo, p.nombre, COALESCE(SUM(dv.cantidad), 0) AS unidades_vendidas, COALESCE(SUM(dv.importe), 0) AS ingresos
           FROM detalle_ventas dv
           JOIN productos p ON dv.id_producto = p.id_producto
           GROUP BY p.id_producto, p.codigo, p.nombre
           ORDER BY unidades_vendidas DESC"""
    )
    metas = fetch_all("SELECT * FROM metas_comerciales WHERE activa = 1 ORDER BY id_meta ASC")

    ingresos = float(ingresos_row["ingresos_totales"])
    costo_mp = float(costo_mp_row["costo_materia_prima"])
    utilidad_estimada = round(ingresos - costo_mp, 2)

    return jsonify({
        "kpis": {
            "ingresos_totales": round(ingresos, 2),
            "total_pedidos": int(ingresos_row["total_pedidos"]),
            "piezas_vendidas": int(piezas_row["piezas_vendidas"]),
            "costo_materia_prima_consumida": round(costo_mp, 2),
            "utilidad_estimada": utilidad_estimada,
            "merma_total_dm2": round(float(merma_row["merma_total_dm2"]), 2),
            "sobrante_total_dm2": round(float(merma_row["sobrante_total_dm2"]), 2),
            "alertas_stock_bajo": len(alertas_mp)
        },
        "alertas_mp": alertas_mp,
        "ventas_por_canal": ventas_canal,
        "productos_mas_vendidos": top_productos,
        "metas": metas
    })
