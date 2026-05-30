# Milestone 1 — Core App Complete ✅

**Date:** 2026-05-30  
**Status:** Complete

## Quick Start (updated)

```bash
uv pip install -r requirements.txt
uv run python app.py
```

## What was built

### Backend (`app.py`)
- Flask app serving the board page and REST API
- JSON file I/O via `_load()` / `_save()` helpers
- Four REST endpoints: `GET`, `POST`, `PUT`, `DELETE` on `/api/todos`
- Input validation (title required, column enum check)

### Frontend (`templates/index.html`)
- Three-column Kanban layout (Todo / In Progress / Done)
- Modal dialog for creating and editing tickets
- Clean header with "New Ticket" button

### Styling (`static/style.css`)
- Modern card-based design inspired by Jira/Linear
- Hover effects, drag-over column highlighting
- Responsive modal overlay
- Color-coded edit/delete action buttons

### Interactivity (`static/app.js`)
- **Drag & drop** cards between columns (HTML5 native DnD API)
- Full CRUD: create, read, update, delete tickets
- Modal with title + description fields
- Keyboard shortcuts (`Ctrl+Enter` to save, `Escape` to close)
- XSS-safe rendering via escaped HTML

### Storage (`data/todos.json`)
- Simple JSON file with auto-incrementing IDs
- Pre-seeded with one example ticket

## Files created

| File | Lines | Purpose |
|------|-------|---------|
| `app.py` | ~80 | Flask backend + REST API |
| `templates/index.html` | ~50 | Board page template |
| `static/style.css` | ~140 | All styling |
| `static/app.js` | ~160 | Drag-and-drop + modal logic |
| `data/todos.json` | ~10 | JSON storage (seeded) |
| `requirements.txt` | 1 | Flask dependency |
| `README.md` | — | Project documentation |

## Next steps / Ideas for Milestone 2

- [ ] Priority labels on tickets (low / medium / high)
- [ ] Due dates with visual indicators
- [ ] Search / filter across columns
- [ ] Dark mode toggle
- [ ] Export board to JSON/CSV
- [ ] User avatars or assignee field
- [ ] Undo last move (Ctrl+Z on drag)
