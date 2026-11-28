from flask import current_app

try:
    import pymysql
    from pymysql.cursors import DictCursor
    DRIVER = "pymysql"
except ImportError:
    import mysql.connector
    DRIVER = "mysql.connector"

def get_db_connection():
    cfg = current_app.config
    if DRIVER == "pymysql":
        return pymysql.connect(
            host=cfg["MYSQL_HOST"],
            user=cfg["MYSQL_USER"],
            password=cfg["MYSQL_PASSWORD"],
            database=cfg["MYSQL_DB"],
            port=cfg["MYSQL_PORT"],
            charset="utf8mb4",
            cursorclass=DictCursor,
            autocommit=False
        )
    return mysql.connector.connect(
        host=cfg["MYSQL_HOST"],
        user=cfg["MYSQL_USER"],
        password=cfg["MYSQL_PASSWORD"],
        database=cfg["MYSQL_DB"],
        port=cfg["MYSQL_PORT"]
    )

def fetch_all(query, params=()):
    conn = get_db_connection()
    try:
        if DRIVER == "pymysql":
            with conn.cursor() as cur:
                cur.execute(query, params)
                return cur.fetchall()
        else:
            cur = conn.cursor(dictionary=True)
            cur.execute(query, params)
            rows = cur.fetchall()
            cur.close()
            return rows
    finally:
        conn.close()

def fetch_one(query, params=()):
    conn = get_db_connection()
    try:
        if DRIVER == "pymysql":
            with conn.cursor() as cur:
                cur.execute(query, params)
                return cur.fetchone()
        else:
            cur = conn.cursor(dictionary=True)
            cur.execute(query, params)
            row = cur.fetchone()
            cur.close()
            return row
    finally:
        conn.close()
