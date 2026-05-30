# Milestone 2 — MCP Server for Agentic Tools ✅

**Date:** 2026-05-30  
**Status:** Complete

## What was built

### `mcp-server/server.py`
- FastMCP server exposing **5 tools**: `list_tickets`, `get_ticket`, `create_ticket`, `update_ticket`, `delete_ticket`
- Proxies through the existing Flask REST API (single source of truth)
- Startup health check — validates Flask API connectivity before accepting connections
- Configurable via `TODO_API_URL` environment variable (default: `http://localhost:5000`)
- stdio transport for agentic clients

### `mcp-server/Dockerfile`
- Python 3.12 slim base image
- Installs `mcp`, `pydantic`, `httpx` from requirements.txt
- Runs via `python server.py` (stdio)

### Documentation
- `mcp-server/README.md` — architecture, tools reference, run instructions, testing examples
- Updated root `README.md` with MCP section and project structure update

## Architecture Decision: Proxy vs Direct JSON

Chose **proxy through Flask API** over direct JSON file access because:

| Factor | Proxy (chosen) | Direct JSON |
|--------|---------------|-------------|
| Auth scaling | ✅ Add once to Flask, applies everywhere | ❌ Bypasses auth entirely |
| Remote deployment | ✅ Point at any Flask instance | ❌ Volume mount doesn't work across machines |
| Single source of truth | ✅ One code path | ❌ Two writers to maintain |
| Independence | ❌ Depends on Flask running | ✅ Works standalone |

The independence trade-off is acceptable since agentic tools are typically used alongside the web UI.

## Files created/modified

| File | Action | Purpose |
|------|--------|---------|
| `mcp-server/server.py` | Created | MCP server with 5 tools |
| `mcp-server/Dockerfile` | Created | Docker build instructions |
| `mcp-server/requirements.txt` | Created | Python deps (mcp, pydantic, httpx) |
| `mcp-server/README.md` | Created | Documentation |
| `README.md` | Updated | Added MCP section + project structure |
| `MILESTONE_2.md` | Created | This file |

## Next steps / Ideas for Milestone 3

- [ ] Docker Compose setup to run Flask + MCP together
- [ ] Auth support (API key or JWT) on the Flask API
- [ ] Batch operations (`batch_update_tickets`, `batch_delete_tickets`)
- [ ] Search/filter tools with more options (by title, date range, etc.)
- [ ] Webhook / SSE notifications for real-time updates
