# Pi Todo Board — MCP Server

MCP (Model Context Protocol) server that exposes ticket management tools for agentic clients like Claude Code, Cursor, and other MCP-compatible tools.

## Architecture

The MCP server **proxies through the existing Flask REST API** (`/api/todos`). This means:

- Single source of truth — no duplicate data logic
- Auth scales naturally (add to Flask once, MCP passes tokens)
- Works with any Flask instance (local dev, cloud, etc.)
- Configurable via `TODO_API_URL` environment variable

## Tools Exposed

| Tool              | Description                              |
|-------------------|------------------------------------------|
| `list_tickets`    | List all tickets, optionally by column   |
| `get_ticket`      | Get a single ticket by ID                |
| `create_ticket`   | Create a new ticket                      |
| `update_ticket`   | Update title/description/column          |
| `delete_ticket`   | Delete a ticket                          |

## Configuration

| Variable         | Default                        | Description                    |
|------------------|--------------------------------|--------------------------------|
| `TODO_API_URL`   | `http://localhost:5000`        | Base URL of the Flask API      |

## Running (Docker)

```bash
# Build
docker build -t pi-todo-board-mcp .

# Run — replace with your actual Flask API address
docker run --rm \
  -e TODO_API_URL=http://host.docker.internal:5000 \
  pi-todo-board-mcp
```

## Running (Local)

```bash
uv pip install -r requirements.txt
python server.py
```

## Testing the Tools

Once running, an MCP client can call any of the tools. For example:

```jsonc
// Create a ticket
{"name": "create_ticket", "arguments": {"title": "Test ticket", "description": "From MCP"}}

// List tickets in Todo column
{"name": "list_tickets", "arguments": {"column": "todo"}}

// Update a ticket
{"name": "update_ticket", "arguments": {"ticket_id": 1, "column": "doing"}}

// Delete a ticket
{"name": "delete_ticket", "arguments": {"ticket_id": 1}}
```

## Error Handling

- On startup, validates connectivity to the Flask API — fails fast if unreachable
- All tool calls return JSON strings (MCP convention) or raise `RuntimeError` with details on failure
- HTTP errors from the API are surfaced as readable error messages
