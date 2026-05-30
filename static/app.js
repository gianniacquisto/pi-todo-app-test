/* ── Pi Todo Board — Frontend Logic ─────────────── */

const API = "/api/todos";
let todos = [];
let editingId = null;          // id being edited (null = new)
let dragSrcEl = null;           // dragged card element

// ── Helpers ────────────────────────────────────────

function $(sel, ctx = document) { return ctx.querySelector(sel); }
function $$(sel, ctx = document) { return [...ctx.querySelectorAll(sel)]; }

async function fetchTodos() {
  try {
    const res = await fetch(API);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    todos = await res.json();
  } catch (err) {
    console.error("Failed to load todos:", err);
    alert("Could not connect to server. Is the app running?");
  }
}

// ── Render ─────────────────────────────────────────

function render() {
  // Clear all columns
  $$(".card-list").forEach(el => el.innerHTML = "");

  // Distribute cards into columns
  const cols = { todo: [], doing: [], done: [] };
  todos.forEach(t => cols[t.column].push(t));

  Object.entries(cols).forEach(([col, items]) => {
    const list = $(`.column[data-column="${col}"] .card-list`);
    items.forEach(todo => list.appendChild(makeCard(todo)));
  });

  // Attach drag listeners to new cards
  $$(".card").forEach(card => initDrag(card));
}

function makeCard(todo) {
  const div = document.createElement("div");
  div.className = "card";
  div.draggable = true;
  div.dataset.id = todo.id;

  div.innerHTML = `
    <h4>${esc(todo.title)}</h4>
    ${todo.description ? `<p>${esc(todo.description)}</p>` : ""}
    <div class="card-actions">
      <button class="btn-edit" data-id="${todo.id}">Edit</button>
      <button class="btn-delete" data-id="${todo.id}">Delete</button>
    </div>
  `;

  // Edit button — opens modal pre-filled with this ticket's data
  div.querySelector(".btn-edit").addEventListener("click", () => openModal(todo));

  // Delete button
  div.querySelector(".btn-delete").addEventListener("click", async () => {
    if (!confirm(`Delete "${todo.title}"?`)) return;
    try {
      const res = await fetch(`${API}/${todo.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      // Optimistic remove from local state
      todos = todos.filter(t => t.id !== todo.id);
      render();
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete ticket.");
    }
  });

  return div;
}

function esc(s) {
  const d = document.createElement("div");
  d.textContent = s || "";
  return d.innerHTML;
}

// ── Drag & Drop ────────────────────────────────────

function initDrag(card) {
  card.addEventListener("dragstart", e => {
    dragSrcEl = card;
    card.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(card.dataset.id));
  });

  card.addEventListener("dragend", () => {
    card.classList.remove("dragging");
    dragSrcEl = null;
    $$(".column").forEach(c => c.classList.remove("drag-over"));
  });
}

function initDropZones() {
  const columns = $$(".card-list");

  columns.forEach(zone => {
    zone.addEventListener("dragover", e => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      zone.closest(".column").classList.add("drag-over");
    });

    zone.addEventListener("dragleave", () => {
      zone.closest(".column").classList.remove("drag-over");
    });

    zone.addEventListener("drop", async e => {
      e.preventDefault();
      zone.closest(".column").classList.remove("drag-over");

      const id = parseInt(e.dataTransfer.getData("text/plain"), 10);
      const newColumn = zone.closest(".column").dataset.column;

      if (!id || !newColumn) return;

      // Optimistic update — move card in UI immediately
      const todo = todos.find(t => t.id === id);
      if (todo) {
        todo.column = newColumn;
        render();
      }

      // Sync to server in background
      try {
        const res = await fetch(`${API}/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ column: newColumn }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch (err) {
        console.error("Drag update failed:", err);
        alert("Failed to move ticket. Please try again.");
        // Roll back — re-fetch from server
        await fetchTodos();
        render();
      }
    });
  });
}

// ── Modal (Create / Edit) ──────────────────────────

function openModal(todo = null) {
  const overlay = $("#modal-overlay");
  editingId = todo ? todo.id : null;

  $("#modal-title").textContent = todo ? "Edit Ticket" : "New Ticket";
  $("#edit-title").value   = todo ? todo.title   : "";
  $("#edit-desc").value    = todo ? todo.description : "";

  overlay.classList.remove("hidden");
  setTimeout(() => $("#edit-title").focus(), 50);
}

function closeModal() {
  editingId = null;
  $("#modal-overlay").classList.add("hidden");
}

async function saveModal() {
  const title   = $("#edit-title").value.trim();
  const desc    = $("#edit-desc").value.trim();

  if (!title) return alert("Title is required.");

  try {
    let res;
    if (editingId) {
      // Update existing ticket — optimistic update first
      const todo = todos.find(t => t.id === editingId);
      if (todo) {
        todo.title = title;
        todo.description = desc;
        render();  // UI updates instantly
      }

      res = await fetch(`${API}/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description: desc }),
      });
    } else {
      // Create new ticket — optimistic update first
      const newTodo = {
        id: Date.now(),  // temporary client-side ID
        title,
        description: desc,
        column: "todo",
      };
      todos.push(newTodo);
      render();  // UI updates instantly

      res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description: desc, column: "todo" }),
      });
    }

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    // Final sync — re-fetch to get the real server-assigned ID and confirm state
    await fetchTodos();
    render();
    closeModal();
  } catch (err) {
    console.error("Save failed:", err);
    alert("Failed to save ticket. Check console for details.");
    // Roll back — re-fetch from server
    await fetchTodos();
    render();
  }
}

// ── Init ───────────────────────────────────────────

document.getElementById("add-btn").addEventListener("click", () => openModal());
document.getElementById("save-btn").addEventListener("click", saveModal);
document.getElementById("cancel-btn").addEventListener("click", closeModal);

// Close modal on overlay click (outside the card)
$("#modal-overlay").addEventListener("click", e => {
  if (e.target === $("#modal-overlay")) closeModal();
});

// Keyboard shortcuts
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !$("#modal-overlay").classList.contains("hidden")) saveModal();
});

(async () => {
  await fetchTodos();
  render();
  initDropZones();
})();
