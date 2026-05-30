# 📋 Pi Todo Board

A lightweight Kanban-style todo board with drag-and-drop, built with **Python + Flask** and a **JSON file** as storage. No database required — perfect for personal task management or small teams.

## Features

- **Three columns**: Todo → In Progress → Done
- **Drag & drop** cards between columns to update status
- **Create / Edit / Delete** tickets via modal dialog
- **Zero dependencies** on the frontend (vanilla HTML/CSS/JS)
- **JSON storage** — data lives in `data/todos.json`

## Quick Start

```bash
# 1. Install dependencies (requires uv: https://docs.astral.sh/uv/)
uv pip install -r requirements.txt

# 2. Run the app
uv run python app.py
```

Open [http://localhost:5000](http://localhost:5000) in your browser.

## Project Structure

```
pi-todo-app-test/
├── app.py                # Flask backend (REST API + page serving)
├── requirements.txt      # Python dependencies
├── data/
│   └── todos.json        # JSON storage file
├── templates/
│   └── index.html        # Main page template
├── static/
│   ├── style.css         # Board & card styling
│   └── app.js            # Drag-and-drop + modal logic
├── README.md             # This file
└── MILESTONE_1.md        # Development progress log
```

## API Endpoints

| Method | Endpoint          | Description              |
|--------|-------------------|--------------------------|
| GET    | `/api/todos`      | List all tickets         |
| POST   | `/api/todos`      | Create a new ticket      |
| PUT    | `/api/todos/:id`  | Update a ticket          |
| DELETE | `/api/todos/:id`  | Delete a ticket          |

## Ticket Data Model

```json
{
  "id": 1,
  "title": "Fix login bug",
  "description": "Users can't log in with SSO...",
  "column": "todo"
}
```

Valid columns: `todo`, `doing`, `done`.

## Keyboard Shortcuts

| Shortcut        | Action          |
|-----------------|-----------------|
| `Ctrl+Enter`    | Save ticket     |
| `Escape`        | Close modal     |
