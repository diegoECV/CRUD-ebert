from flask import Flask, render_template, request, jsonify
import pymysql
import os

app = Flask(__name__)

DB_HOST = os.getenv('DB_HOST', 'frontend.c506266wsgbx.us-east-1.rds.amazonaws.com')
DB_USER = os.getenv('DB_USER', 'root')
DB_PASSWORD = os.getenv('DB_PASSWORD', 'diego1416')
DB_NAME = os.getenv('DB_NAME', 'backend_db')

def get_db_connection():
    return pymysql.connect(
        host=DB_HOST,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME,
        cursorclass=pymysql.cursors.DictCursor
    )

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/tabla")
def tabla_clientes():
    return render_template("tabla_clientes.html")

@app.route("/api/clientes", methods=["GET"])
def get_clientes():
    conn = get_db_connection()
    with conn.cursor() as cursor:
        cursor.execute("SELECT * FROM clientes")
        clientes = cursor.fetchall()
    conn.close()
    return jsonify(clientes)

@app.route("/api/clientes", methods=["POST"])
def create_cliente():
    data = request.json
    required = ["dni_ruc", "nombre", "telefono", "correo", "direccion", "estado"]
    if not all(k in data for k in required):
        return jsonify({"error": "Faltan campos"}), 400
    conn = get_db_connection()
    with conn.cursor() as cursor:
        sql = "INSERT INTO clientes (dni_ruc, nombre, telefono, correo, direccion, estado) VALUES (%s, %s, %s, %s, %s, %s)"
        values = (
            data["dni_ruc"],
            data["nombre"],
            data["telefono"],
            data["correo"],
            data["direccion"],
            data["estado"]
        )
        cursor.execute(sql, values)
        conn.commit()
        cliente_id = cursor.lastrowid
    conn.close()
    return jsonify({"id": cliente_id, **data}), 201

@app.route("/api/clientes/<int:cliente_id>", methods=["PUT"])
def update_cliente(cliente_id):
    data = request.json
    conn = get_db_connection()
    with conn.cursor() as cursor:
        sql = "UPDATE clientes SET dni_ruc=%s, nombre=%s, telefono=%s, correo=%s, direccion=%s, estado=%s WHERE id=%s"
        values = (
            data.get("dni_ruc"),
            data.get("nombre"),
            data.get("telefono"),
            data.get("correo"),
            data.get("direccion"),
            data.get("estado"),
            cliente_id
        )
        cursor.execute(sql, values)
        conn.commit()
    conn.close()
    return jsonify({"id": cliente_id, **data})

@app.route("/api/clientes/<int:cliente_id>", methods=["DELETE"])
def delete_cliente(cliente_id):
    conn = get_db_connection()
    with conn.cursor() as cursor:
        sql = "DELETE FROM clientes WHERE id=%s"
        cursor.execute(sql, (cliente_id,))
        conn.commit()
    conn.close()
    return jsonify({"result": "Cliente eliminado"})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)