# 📋 Pi Todo Board

A lightweight Kanban-style todo board with drag-and-drop, built with **Python + Flask** and a **JSON file** as storage. No database required — perfect for personal task management or small teams.

## Features

- **Three columns**: Todo → In Progress → Done
- **Drag & drop** cards between columns to update status
- **Create / Edit / Delete** tickets via modal dialog
- **Zero dependencies** on the frontend (vanilla HTML/CSS/JS)
- **JSON storage** — data lives in `data/todos.json`
- **MCP server** for agentic tool integration (Claude Code, Cursor, etc.)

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
├── mcp-server/           # MCP server for agentic tool integration
│   ├── Dockerfile
│   ├── README.md
│   ├── requirements.txt
│   └── server.py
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

## MCP Server (Agentic Tools)

The MCP server exposes 5 tools for agentic clients to manage tickets:

| Tool              | Description                              |
|-------------------|------------------------------------------|
| `list_tickets`    | List all tickets, optionally by column   |
| `get_ticket`      | Get a single ticket by ID                |
| `create_ticket`   | Create a new ticket                      |
| `update_ticket`   | Update title/description/column          |
| `delete_ticket`   | Delete a ticket                          |

### Running the MCP Server (Docker)

```bash
cd mcp-server
# Point at your Flask API (default: http://localhost:5000)
docker run -p 8080:8080 \
  -e TODO_API_URL=http://host.docker.internal:5000 \
  pi-todo-board-mcp
```

### Running the MCP Server (Local)

```bash
cd mcp-server
uv pip install -r requirements.txt
python server.py
```

## Keyboard Shortcuts

| Shortcut        | Action          |
|-----------------|-----------------|
| `Ctrl+Enter`    | Save ticket     |
| `Escape`        | Close modal     |
