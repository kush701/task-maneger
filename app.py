
from flask import Flask, jsonify, request, send_from_directory
import sqlite3

app = Flask(__name__)

DATABASE = "tasks.db"


def get_db_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def create_table():
    connection = get_db_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            priority TEXT,
            due_date TEXT,
            status TEXT DEFAULT 'Pending'
        )
    """)

    connection.commit()
    connection.close()


@app.route("/")
def home():
    return send_from_directory(".", "index.html")


@app.route("/style.css")
def stylesheet():
    return send_from_directory(".", "style.css")


@app.route("/script.js")
def javascript():
    return send_from_directory(".", "script.js")


# Get all tasks
@app.route("/api/tasks", methods=["GET"])
def get_tasks():
    connection = get_db_connection()
    tasks = connection.execute("SELECT * FROM tasks").fetchall()
    connection.close()

    return jsonify([dict(task) for task in tasks])


# Add a new task
@app.route("/api/tasks", methods=["POST"])
def add_task():
    data = request.get_json()

    if not data or not data.get("title", "").strip():
        return jsonify({"error": "Task title is required"}), 400

    connection = get_db_connection()

    connection.execute("""
        INSERT INTO tasks (title, description, priority, due_date, status)
        VALUES (?, ?, ?, ?, ?)
    """, (
        data["title"],
        data.get("description", ""),
        data.get("priority", "Low"),
        data.get("date", ""),
        data.get("status", "Pending")
    ))

    connection.commit()
    connection.close()

    return jsonify({"message": "Task added successfully"}), 201


# Update a task
@app.route("/api/tasks/<int:task_id>", methods=["PUT"])
def update_task(task_id):
    data = request.get_json()

    connection = get_db_connection()

    connection.execute("""
        UPDATE tasks
        SET title = ?, description = ?, priority = ?,
            due_date = ?, status = ?
        WHERE id = ?
    """, (
        data["title"],
        data.get("description", ""),
        data.get("priority", "Low"),
        data.get("date", ""),
        data.get("status", "Pending"),
        task_id
    ))

    connection.commit()
    connection.close()

    return jsonify({"message": "Task updated successfully"})


# Delete a task
@app.route("/api/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    connection = get_db_connection()

    connection.execute(
        "DELETE FROM tasks WHERE id = ?", (task_id,)
    )

    connection.commit()
    connection.close()

    return jsonify({"message": "Task deleted successfully"})


if __name__ == "__main__":
    create_table()
    app.run(debug=True)
