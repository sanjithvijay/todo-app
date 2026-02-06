// ── Domain Types ──────────────────────────────────────────────

export type Priority = "LOW" | "MEDIUM" | "HIGH";
export type Status = "PENDING" | "COMPLETED";

export interface Todo {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export interface CreateTodoInput {
  title: string;
  description?: string;
  priority?: Priority;
  due_date?: string | null;
}

export interface UpdateTodoInput {
  title?: string;
  description?: string;
  priority?: Priority;
  status?: Status;
  due_date?: string | null;
}

// ── Filter & Sort Types ──────────────────────────────────────

export type SortField = "due_date" | "priority" | "created_at" | "status";
export type SortDirection = "asc" | "desc";

export interface FilterState {
  status: Status | "ALL";
  priority: Priority | "ALL";
  dueDateFrom: string | null;
  dueDateTo: string | null;
}

export const DEFAULT_FILTER: FilterState = {
  status: "ALL",
  priority: "ALL",
  dueDateFrom: null,
  dueDateTo: null,
};

// ── Priority ordering (for sorting) ─────────────────────────

export const PRIORITY_ORDER: Record<Priority, number> = {
  HIGH: 0,
  MEDIUM: 1,
  LOW: 2,
};
