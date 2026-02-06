import { create } from "zustand";
import type {
  Todo,
  CreateTodoInput,
  UpdateTodoInput,
  FilterState,
  SortField,
  SortDirection,
  Priority,
} from "../lib/types";
import { DEFAULT_FILTER, PRIORITY_ORDER } from "../lib/types";
import { validateCreateTodo, validateUpdateTodo } from "../lib/validation";
import * as db from "../lib/db";

// ── Store Types ──────────────────────────────────────────────

interface DeletedTodo {
  todo: Todo;
  timer: ReturnType<typeof setTimeout>;
}

interface TodoStore {
  // State
  todos: Todo[];
  loading: boolean;
  error: string | null;
  filter: FilterState;
  sortBy: SortField;
  sortDirection: SortDirection;
  searchQuery: string;
  deletedTodo: DeletedTodo | null;
  selectedId: string | null;

  // Actions
  init: () => Promise<void>;
  addTodo: (input: CreateTodoInput) => Promise<void>;
  updateTodo: (id: string, input: UpdateTodoInput) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  confirmDelete: () => void;
  undoDelete: () => Promise<void>;
  toggleComplete: (id: string) => Promise<void>;

  // Filters & sorting
  setFilter: (filter: Partial<FilterState>) => void;
  resetFilters: () => void;
  setSortBy: (field: SortField) => void;
  setSortDirection: (direction: SortDirection) => void;
  setSearchQuery: (query: string) => void;
  setSelectedId: (id: string | null) => void;

  // Computed (call these, they derive from current state)
  getFilteredTodos: () => Todo[];
}

// ── Undo timeout ─────────────────────────────────────────────

const UNDO_TIMEOUT_MS = 5000;

// ── Store Implementation ─────────────────────────────────────

export const useTodoStore = create<TodoStore>((set, get) => ({
  todos: [],
  loading: false,
  error: null,
  filter: DEFAULT_FILTER,
  sortBy: "created_at",
  sortDirection: "desc",
  searchQuery: "",
  deletedTodo: null,
  selectedId: null,

  // ── Initialize: load all todos from DB ───────────────────

  init: async () => {
    set({ loading: true, error: null });
    try {
      await db.initDb();
      const todos = await db.getAllTodos();
      set({ todos, loading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Failed to load todos",
        loading: false,
      });
    }
  },

  // ── Add ──────────────────────────────────────────────────

  addTodo: async (input) => {
    const errors = validateCreateTodo(input);
    if (errors.length > 0) {
      set({ error: errors.map((e) => e.message).join(", ") });
      return;
    }
    try {
      const todo = await db.createTodo(input);
      set((state) => ({ todos: [todo, ...state.todos], error: null }));
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Failed to create todo",
      });
    }
  },

  // ── Update ───────────────────────────────────────────────

  updateTodo: async (id, input) => {
    const errors = validateUpdateTodo(input);
    if (errors.length > 0) {
      set({ error: errors.map((e) => e.message).join(", ") });
      return;
    }
    try {
      await db.updateTodo(id, input);
      set((state) => ({
        todos: state.todos.map((t) =>
          t.id === id
            ? {
                ...t,
                ...input,
                title: input.title !== undefined ? input.title.trim() : t.title,
                updated_at: new Date().toISOString(),
                completed_at:
                  input.status === "COMPLETED"
                    ? new Date().toISOString()
                    : input.status === "PENDING"
                      ? null
                      : t.completed_at,
              }
            : t
        ),
        error: null,
      }));
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Failed to update todo",
      });
    }
  },

  // ── Delete (soft, with undo window) ──────────────────────

  deleteTodo: async (id) => {
    const { todos, deletedTodo } = get();
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    // If there's a pending delete, finalize it first
    if (deletedTodo) {
      clearTimeout(deletedTodo.timer);
      try {
        await db.deleteTodo(deletedTodo.todo.id);
      } catch {
        // Already removed from UI, best-effort DB cleanup
      }
    }

    // Remove from UI immediately
    set((state) => ({
      todos: state.todos.filter((t) => t.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    }));

    // Set up undo window
    const timer = setTimeout(async () => {
      try {
        await db.deleteTodo(id);
      } catch {
        // Best-effort
      }
      set({ deletedTodo: null });
    }, UNDO_TIMEOUT_MS);

    set({ deletedTodo: { todo, timer } });
  },

  confirmDelete: () => {
    // Immediately finalize pending delete
    const { deletedTodo } = get();
    if (deletedTodo) {
      clearTimeout(deletedTodo.timer);
      db.deleteTodo(deletedTodo.todo.id).catch(() => {});
      set({ deletedTodo: null });
    }
  },

  undoDelete: async () => {
    const { deletedTodo } = get();
    if (!deletedTodo) return;

    // Timer cleared = DB delete never happened, todo is still in DB.
    // Just restore it to the UI.
    clearTimeout(deletedTodo.timer);
    set((state) => ({
      todos: [deletedTodo.todo, ...state.todos],
      deletedTodo: null,
    }));
  },

  // ── Toggle Complete ──────────────────────────────────────

  toggleComplete: async (id) => {
    const todo = get().todos.find((t) => t.id === id);
    if (!todo) return;

    const now = new Date().toISOString();
    const newStatus = todo.status === "COMPLETED" ? "PENDING" : "COMPLETED";

    try {
      if (newStatus === "COMPLETED") {
        await db.completeTodo(id);
      } else {
        await db.uncompleteTodo(id);
      }
      set((state) => ({
        todos: state.todos.map((t) =>
          t.id === id
            ? {
                ...t,
                status: newStatus,
                completed_at: newStatus === "COMPLETED" ? now : null,
                updated_at: now,
              }
            : t
        ),
      }));
    } catch (err) {
      set({
        error:
          err instanceof Error ? err.message : "Failed to update todo status",
      });
    }
  },

  // ── Filters & Sorting ───────────────────────────────────

  setFilter: (partial) =>
    set((state) => ({ filter: { ...state.filter, ...partial } })),

  resetFilters: () =>
    set({ filter: DEFAULT_FILTER, searchQuery: "", sortBy: "created_at", sortDirection: "desc" }),

  setSortBy: (field) =>
    set((state) => ({
      sortBy: field,
      // Flip direction if clicking the same field
      sortDirection:
        state.sortBy === field
          ? state.sortDirection === "asc"
            ? "desc"
            : "asc"
          : "desc",
    })),

  setSortDirection: (direction) => set({ sortDirection: direction }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  setSelectedId: (id) => set({ selectedId: id }),

  // ── Computed: filtered + sorted + searched ───────────────

  getFilteredTodos: () => {
    const { todos, filter, sortBy, sortDirection, searchQuery } = get();
    let result = [...todos];

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      );
    }

    // Filter: status
    if (filter.status !== "ALL") {
      result = result.filter((t) => t.status === filter.status);
    }

    // Filter: priority
    if (filter.priority !== "ALL") {
      result = result.filter((t) => t.priority === filter.priority);
    }

    // Filter: due date range
    if (filter.dueDateFrom) {
      result = result.filter(
        (t) => t.due_date && t.due_date >= filter.dueDateFrom!
      );
    }
    if (filter.dueDateTo) {
      result = result.filter(
        (t) => t.due_date && t.due_date <= filter.dueDateTo!
      );
    }

    // Sort
    result.sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case "due_date":
          // Null due dates go to the end
          if (!a.due_date && !b.due_date) cmp = 0;
          else if (!a.due_date) cmp = 1;
          else if (!b.due_date) cmp = -1;
          else cmp = a.due_date.localeCompare(b.due_date);
          break;
        case "priority":
          cmp =
            PRIORITY_ORDER[a.priority as Priority] -
            PRIORITY_ORDER[b.priority as Priority];
          break;
        case "created_at":
          cmp = a.created_at.localeCompare(b.created_at);
          break;
        case "status":
          cmp = a.status.localeCompare(b.status);
          break;
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });

    return result;
  },
}));
