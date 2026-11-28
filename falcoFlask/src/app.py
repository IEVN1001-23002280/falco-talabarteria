import os
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from config import Config

from blueprints.auth_bp import auth_bp
from blueprints.proveedores_bp import proveedores_bp
from blueprints.inventario_bp import inventario_bp
from blueprints.compras_bp import compras_bp
from blueprints.produccion_bp import produccion_bp
from blueprints.ventas_bp import ventas_bp
from blueprints.dashboard_bp import dashboard_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    upload_folder = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "uploads", "productos")
    os.makedirs(upload_folder, exist_ok=True)
    app.config["UPLOAD_FOLDER"] = upload_folder

    CORS(app, resources={r"/api/*": {"origins": "*"}, r"/uploads/*": {"origins": "*"}})

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(proveedores_bp, url_prefix="/api/proveedores")
    app.register_blueprint(inventario_bp, url_prefix="/api/inventario")
    app.register_blueprint(compras_bp, url_prefix="/api/compras")
    app.register_blueprint(produccion_bp, url_prefix="/api/produccion")
    app.register_blueprint(ventas_bp, url_prefix="/api/ventas")
    app.register_blueprint(dashboard_bp, url_prefix="/api/dashboard")

    @app.route("/uploads/productos/<path:filename>", methods=["GET"])
    def servir_imagen_producto(filename):
        return send_from_directory(app.config["UPLOAD_FOLDER"], filename)

    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify({"status": "ok", "sistema": "FALCO Talabarteria API"})

    return app

app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)