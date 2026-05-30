"""
Pi Todo Board — Flask backend with JSON storage.
REST API for a Jira-like Kanban board (Todo / Doing / Done).
"""

import json
import os
from flask import Flask, jsonify, request, render_template

app = Flask(__name__)

DATA_FILE = os.path.join(os.path.dirname(__file__), "data", "todos.json")


def _load():
    """Load todos from JSON file."""
    with open(DATA_FILE, "r") as f:
        return json.load(f)


def _save(data):
    """Save todos to JSON file."""
    with open(DATA_FILE, "w") as f:
        json.dump(data, f, indent=2)


# ── Pages ───────────────────────────────────────────────

@app.route("/")
def index():
    return render_template("index.html")


# ── API ─────────────────────────────────────────────────

@app.route("/api/todos", methods=["GET"])
def get_todos():
    data = _load()
    return jsonify(data["todos"])


@app.route("/api/todos", methods=["POST"])
def create_todo():
    body = request.get_json()
    if not body or not body.get("title"):
        return jsonify({"error": "Title is required"}), 400

    data = _load()
    new_id = max((t["id"] for t in data["todos"]), default=0) + 1
    todo = {
        "id": new_id,
        "title": body["title"].strip(),
        "description": (body.get("description") or "").strip(),
        "column": body.get("column", "todo"),
    }
    data["todos"].append(todo)
    _save(data)
    return jsonify(todo), 201


@app.route("/api/todos/<int:todo_id>", methods=["PUT"])
def update_todo(todo_id):
    body = request.get_json()
    if not body:
        return jsonify({"error": "No data provided"}), 400

    data = _load()
    for todo in data["todos"]:
        if todo["id"] == todo_id:
            if "title" in body and body["title"]:
                todo["title"] = body["title"].strip()
            if "description" in body:
                todo["description"] = body["description"].strip()
            if "column" in body and body["column"] in ("todo", "doing", "done"):
                todo["column"] = body["column"]
            _save(data)
            return jsonify(todo)

    return jsonify({"error": "Not found"}), 404


@app.route("/api/todos/<int:todo_id>", methods=["DELETE"])
def delete_todo(todo_id):
    data = _load()
    original_len = len(data["todos"])
    data["todos"] = [t for t in data["todos"] if t["id"] != todo_id]
    if len(data["todos"]) == original_len:
        return jsonify({"error": "Not found"}), 404
    _save(data)
    return jsonify({"deleted": True})


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
