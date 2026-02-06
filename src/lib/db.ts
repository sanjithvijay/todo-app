import Database from "@tauri-apps/plugin-sql";
import type { Todo, CreateTodoInput, UpdateTodoInput } from "./types";

// ── Active backend (set during initDb) ───────────────────────

interface DbBackend {
  getAllTodos(): Promise<Todo[]>;
  createTodo(input: CreateTodoInput): Promise<Todo>;
  updateTodo(id: string, input: UpdateTodoInput): Promise<void>;
  deleteTodo(id: string): Promise<void>;
  completeTodo(id: string): Promise<void>;
  uncompleteTodo(id: string): Promise<void>;
  reinsertTodo(todo: Todo): Promise<void>;
}

let backend: DbBackend | null = null;

function getBackend(): DbBackend {
  if (!backend) throw new Error("Database not initialized. Call initDb() first.");
  return backend;
}

// ── In-memory fallback ───────────────────────────────────────

function createMemoryBackend(): DbBackend {
  let store: Todo[] = [];

  return {
    async getAllTodos() {
      return [...store].sort((a, b) => b.created_at.localeCompare(a.created_at));
    },

    async createTodo(input) {
      const id = crypto.randomUUID();
      const now = new Date().toISOString();
      const todo: Todo = {
        id,
        title: input.title.trim(),
        description: input.description ?? "",
        priority: input.priority ?? "MEDIUM",
        status: "PENDING",
        due_date: input.due_date ?? null,
        created_at: now,
        updated_at: now,
        completed_at: null,
      };
      store.unshift(todo);
      return todo;
    },

    async updateTodo(id, input) {
      const now = new Date().toISOString();
      store = store.map((t) => {
        if (t.id !== id) return t;
        const updated = { ...t, updated_at: now };
        if (input.title !== undefined) updated.title = input.title.trim();
        if (input.description !== undefined) updated.description = input.description;
        if (input.priority !== undefined) updated.priority = input.priority;
        if (input.status !== undefined) {
          updated.status = input.status;
          updated.completed_at = input.status === "COMPLETED" ? now : null;
        }
        if (input.due_date !== undefined) updated.due_date = input.due_date ?? null;
        return updated;
      });
    },

    async deleteTodo(id) {
      store = store.filter((t) => t.id !== id);
    },

    async completeTodo(id) {
      const now = new Date().toISOString();
      store = store.map((t) =>
        t.id === id
          ? { ...t, status: "COMPLETED" as const, completed_at: now, updated_at: now }
          : t
      );
    },

    async uncompleteTodo(id) {
      const now = new Date().toISOString();
      store = store.map((t) =>
        t.id === id
          ? { ...t, status: "PENDING" as const, completed_at: null, updated_at: now }
          : t
      );
    },

    async reinsertTodo(todo) {
      store.unshift(todo);
    },
  };
}

// ── Tauri SQLite backend ─────────────────────────────────────

function createTauriBackend(db: Database): DbBackend {
  return {
    async getAllTodos() {
      return await db.select<Todo[]>("SELECT * FROM todos ORDER BY created_at DESC");
    },

    async createTodo(input) {
      const id = crypto.randomUUID();
      const now = new Date().toISOString();
      const priority = input.priority ?? "MEDIUM";
      const description = input.description ?? "";
      const dueDate = input.due_date ?? null;

      await db.execute(
        `INSERT INTO todos (id, title, description, priority, status, due_date, created_at, updated_at)
         VALUES ($1, $2, $3, $4, 'PENDING', $5, $6, $7)`,
        [id, input.title.trim(), description, priority, dueDate, now, now]
      );

      return {
        id,
        title: input.title.trim(),
        description,
        priority,
        status: "PENDING",
        due_date: dueDate,
        created_at: now,
        updated_at: now,
        completed_at: null,
      };
    },

    async updateTodo(id, input) {
      const now = new Date().toISOString();
      const setClauses: string[] = [];
      const values: unknown[] = [];
      let paramIndex = 1;

      if (input.title !== undefined) {
        setClauses.push(`title = $${paramIndex++}`);
        values.push(input.title.trim());
      }
      if (input.description !== undefined) {
        setClauses.push(`description = $${paramIndex++}`);
        values.push(input.description);
      }
      if (input.priority !== undefined) {
        setClauses.push(`priority = $${paramIndex++}`);
        values.push(input.priority);
      }
      if (input.status !== undefined) {
        setClauses.push(`status = $${paramIndex++}`);
        values.push(input.status);
        if (input.status === "COMPLETED") {
          setClauses.push(`completed_at = $${paramIndex++}`);
          values.push(now);
        } else {
          setClauses.push(`completed_at = NULL`);
        }
      }
      if (input.due_date !== undefined) {
        setClauses.push(`due_date = $${paramIndex++}`);
        values.push(input.due_date);
      }

      setClauses.push(`updated_at = $${paramIndex++}`);
      values.push(now);
      values.push(id);

      await db.execute(
        `UPDATE todos SET ${setClauses.join(", ")} WHERE id = $${paramIndex}`,
        values
      );
    },

    async deleteTodo(id) {
      await db.execute("DELETE FROM todos WHERE id = $1", [id]);
    },

    async completeTodo(id) {
      const now = new Date().toISOString();
      await db.execute(
        `UPDATE todos SET status = 'COMPLETED', completed_at = $1, updated_at = $2 WHERE id = $3`,
        [now, now, id]
      );
    },

    async uncompleteTodo(id) {
      const now = new Date().toISOString();
      await db.execute(
        `UPDATE todos SET status = 'PENDING', completed_at = NULL, updated_at = $1 WHERE id = $2`,
        [now, id]
      );
    },

    async reinsertTodo(todo) {
      await db.execute(
        `INSERT INTO todos (id, title, description, priority, status, due_date, created_at, updated_at, completed_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          todo.id,
          todo.title,
          todo.description,
          todo.priority,
          todo.status,
          todo.due_date,
          todo.created_at,
          todo.updated_at,
          todo.completed_at,
        ]
      );
    },
  };
}

// ── Public API ───────────────────────────────────────────────

export async function initDb(): Promise<void> {
  if (backend) return;
  try {
    const db = Database.get("sqlite:todos.db");
    await db.select("SELECT 1");
    backend = createTauriBackend(db);
  } catch {
    backend = createMemoryBackend();
  }
}

export async function getAllTodos(): Promise<Todo[]> {
  return getBackend().getAllTodos();
}
export async function createTodo(input: CreateTodoInput): Promise<Todo> {
  return getBackend().createTodo(input);
}
export async function updateTodo(id: string, input: UpdateTodoInput): Promise<void> {
  return getBackend().updateTodo(id, input);
}
export async function deleteTodo(id: string): Promise<void> {
  return getBackend().deleteTodo(id);
}
export async function completeTodo(id: string): Promise<void> {
  return getBackend().completeTodo(id);
}
export async function uncompleteTodo(id: string): Promise<void> {
  return getBackend().uncompleteTodo(id);
}
export async function reinsertTodo(todo: Todo): Promise<void> {
  return getBackend().reinsertTodo(todo);
}
