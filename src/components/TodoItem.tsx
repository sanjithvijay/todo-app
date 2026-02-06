import { useTodoStore } from "../store/useTodoStore";
import type { Todo, Priority } from "../lib/types";

const PRIORITY_STYLES: Record<Priority, string> = {
  HIGH: "bg-red-50 text-red-700 border-red-200",
  MEDIUM: "bg-amber-50 text-amber-700 border-amber-200",
  LOW: "bg-green-50 text-green-700 border-green-200",
};

const PRIORITY_LABELS: Record<Priority, string> = {
  HIGH: "High",
  MEDIUM: "Med",
  LOW: "Low",
};

/** Parse a date string as local time (not UTC) */
function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function isOverdue(todo: Todo): boolean {
  if (!todo.due_date || todo.status === "COMPLETED") return false;
  const due = parseLocalDate(todo.due_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
}

function formatDate(iso: string): string {
  const date = parseLocalDate(iso);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  if (diffDays === -1) return "Yesterday";
  if (diffDays > 0 && diffDays <= 7)
    return date.toLocaleDateString(undefined, { weekday: "short" });

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

interface Props {
  todo: Todo;
}

export default function TodoItem({ todo }: Props) {
  const toggleComplete = useTodoStore((s) => s.toggleComplete);
  const selectedId = useTodoStore((s) => s.selectedId);
  const setSelectedId = useTodoStore((s) => s.setSelectedId);

  const overdue = isOverdue(todo);
  const completed = todo.status === "COMPLETED";
  const selected = selectedId === todo.id;

  return (
    <li
      role="listitem"
      tabIndex={0}
      aria-selected={selected}
      onClick={() => setSelectedId(selected ? null : todo.id)}
      onDoubleClick={() => {
        // Open edit modal — dispatched via custom event picked up by TodoModal
        window.dispatchEvent(
          new CustomEvent("todo:edit", { detail: todo.id })
        );
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setSelectedId(selected ? null : todo.id);
        }
      }}
      className={`group flex items-start gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors
        ${selected ? "bg-blue-50 ring-1 ring-blue-200" : "hover:bg-gray-50"}
        ${completed ? "opacity-60" : ""}`}
    >
      {/* Checkbox */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleComplete(todo.id);
        }}
        className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors
          ${
            completed
              ? "bg-green-500 border-green-500 text-white"
              : "border-gray-300 hover:border-green-400"
          }`}
        aria-label={completed ? "Mark as pending" : "Mark as complete"}
      >
        {completed && (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={`text-sm font-medium truncate ${
              completed ? "line-through text-gray-400" : "text-gray-900"
            }`}
          >
            {todo.title}
          </span>

          {/* Priority badge */}
          <span
            className={`flex-shrink-0 px-1.5 py-0.5 text-[10px] font-semibold uppercase rounded border
              ${PRIORITY_STYLES[todo.priority]}`}
          >
            {PRIORITY_LABELS[todo.priority]}
          </span>
        </div>

        {/* Description preview */}
        {todo.description && (
          <p className="text-xs text-gray-400 truncate mt-0.5">
            {todo.description}
          </p>
        )}

        {/* Due date */}
        {todo.due_date && (
          <span
            className={`inline-block text-[11px] mt-1 ${
              overdue ? "text-red-600 font-medium" : "text-gray-400"
            }`}
          >
            {overdue && "⚠ "}
            {formatDate(todo.due_date)}
          </span>
        )}
      </div>

      {/* Delete button (visible on hover/focus/select) */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          window.dispatchEvent(
            new CustomEvent("todo:confirmDelete", { detail: todo.id })
          );
        }}
        className="mt-0.5 p-1 rounded text-gray-300 hover:text-red-500 hover:bg-red-50
                   opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity"
        aria-label={`Delete ${todo.title}`}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          />
        </svg>
      </button>
    </li>
  );
}
