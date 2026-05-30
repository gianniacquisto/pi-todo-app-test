"""
Pi Todo Board — MCP Server

Connects agentic tools to the Pi Todo Board REST API.
Exposes 5 tools: list_tickets, get_ticket, create_ticket, update_ticket, delete_ticket.

Environment variables:
    TODO_API_URL  — Base URL of the Flask API (default: http://localhost:5000)
"""

import os
import json
from contextlib import asynccontextmanager
from typing import Any

import httpx
from mcp.server.fastmcp import FastMCP

API_BASE = os.environ.get("TODO_API_URL", "http://localhost:5000")


@asynccontextmanager
async def server_lifespan(_server: FastMCP):
    """Validate API connectivity on startup."""
    async with httpx.AsyncClient() as client:
        try:
            resp = await client.get(f"{API_BASE}/api/todos", timeout=5.0)
            if resp.status_code != 200:
                raise RuntimeError(
                    f"Todo API returned {resp.status_code}. "
                    f"Check TODO_API_URL or that the Flask app is running."
                )
        except httpx.ConnectError as exc:
            raise RuntimeError(
                f"Cannot connect to Todo API at {API_BASE}. "
                f"Is the Flask app running? Set TODO_API_URL to override."
            ) from exc
    yield


mcp = FastMCP(
    "pi-todo-board",
    version="1.0.0",
    lifespan=server_lifespan,
)

# ── Helpers ────────────────────────────────────────────

async def _api(method: str, path: str, json_body: dict | None = None) -> Any:
    """Make an HTTP call to the Todo API."""
    async with httpx.AsyncClient(timeout=10.0) as client:
        url = f"{API_BASE}{path}"
        resp = await client.request(method, url, json=json_body)
        if resp.status_code == 204:
            return {}
        if resp.status_code >= 400:
            detail = ""
            try:
                detail = (await resp.json()).get("error", "")
            except Exception:
                pass
            raise RuntimeError(f"{method} {url} → {resp.status_code}: {detail}")
        return await resp.json()


# ── Tools ──────────────────────────────────────────────

@mcp.tool()
async def list_tickets(column: str | None = None) -> str:
    """List all tickets, optionally filtered by column.

    Args:
        column: Filter by column — 'todo', 'doing', or 'done'. Omit for all columns.

    Returns:
        JSON array of ticket objects.
    """
    todos = await _api("GET", "/api/todos")
    if column:
        todos = [t for t in todos if t.get("column") == column]
    return json.dumps(todos, indent=2)


@mcp.tool()
async def get_ticket(ticket_id: int) -> str:
    """Get a single ticket by its ID.

    Args:
        ticket_id: The numeric ID of the ticket to retrieve.

    Returns:
        JSON object representing the ticket.
    """
    return json.dumps(await _api("GET", f"/api/todos/{ticket_id}"), indent=2)


@mcp.tool()
async def create_ticket(
    title: str,
    description: str = "",
    column: str = "todo",
) -> str:
    """Create a new ticket.

    Args:
        title: Ticket title (required).
        description: Optional ticket description.
        column: Initial column — 'todo', 'doing', or 'done' (default: 'todo').

    Returns:
        JSON object of the created ticket.
    """
    return json.dumps(
        await _api("POST", "/api/todos", {"title": title, "description": description, "column": column}),
        indent=2,
    )


@mcp.tool()
async def update_ticket(
    ticket_id: int,
    title: str | None = None,
    description: str | None = None,
    column: str | None = None,
) -> str:
    """Update an existing ticket.

    Args:
        ticket_id: The numeric ID of the ticket to update (required).
        title: New title (optional — omit to keep current value).
        description: New description (optional — omit to keep current value).
        column: New column 'todo', 'doing', or 'done' (optional — omit to keep current value).

    Returns:
        JSON object of the updated ticket.
    """
    body = {}
    if title is not None:
        body["title"] = title
    if description is not None:
        body["description"] = description
    if column is not None:
        body["column"] = column
    return json.dumps(await _api("PUT", f"/api/todos/{ticket_id}", body), indent=2)


@mcp.tool()
async def delete_ticket(ticket_id: int) -> str:
    """Delete a ticket by its ID.

    Args:
        ticket_id: The numeric ID of the ticket to delete.

    Returns:
        Confirmation message as JSON string.
    """
    await _api("DELETE", f"/api/todos/{ticket_id}")
    return json.dumps({"message": f"Ticket {ticket_id} deleted successfully."}, indent=2)


if __name__ == "__main__":
    mcp.run()
