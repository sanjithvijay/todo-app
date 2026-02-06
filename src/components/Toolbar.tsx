import { useTodoStore } from "../store/useTodoStore";
import type { Priority, Status, SortField } from "../lib/types";

const STATUS_OPTIONS: { label: string; value: Status | "ALL" }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Completed", value: "COMPLETED" },
];

const PRIORITY_OPTIONS: { label: string; value: Priority | "ALL" }[] = [
  { label: "Any priority", value: "ALL" },
  { label: "High", value: "HIGH" },
  { label: "Medium", value: "MEDIUM" },
  { label: "Low", value: "LOW" },
];

const SORT_OPTIONS: { label: string; value: SortField }[] = [
  { label: "Created", value: "created_at" },
  { label: "Due date", value: "due_date" },
  { label: "Priority", value: "priority" },
  { label: "Status", value: "status" },
];

export default function Toolbar() {
  const filter = useTodoStore((s) => s.filter);
  const setFilter = useTodoStore((s) => s.setFilter);
  const sortBy = useTodoStore((s) => s.sortBy);
  const sortDirection = useTodoStore((s) => s.sortDirection);
  const setSortBy = useTodoStore((s) => s.setSortBy);

  return (
    <nav className="flex flex-wrap items-center gap-2 pb-3" aria-label="Todo filters">
      {/* Status pills */}
      <div className="flex gap-1" role="radiogroup" aria-label="Filter by status">
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            role="radio"
            aria-checked={filter.status === opt.value}
            onClick={() => setFilter({ status: opt.value })}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors
              ${
                filter.status === opt.value
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="w-px h-5 bg-gray-200" aria-hidden="true" />

      {/* Priority filter */}
      <select
        value={filter.priority}
        onChange={(e) => setFilter({ priority: e.target.value as Priority | "ALL" })}
        className="px-2 py-1 bg-gray-100 border-0 rounded-lg text-xs font-medium text-gray-600
                   focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
        aria-label="Filter by priority"
      >
        {PRIORITY_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Sort dropdown */}
      <div className="flex items-center gap-1">
        <label htmlFor="sort-select" className="text-xs text-gray-400">
          Sort:
        </label>
        <select
          id="sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortField)}
          className="px-2 py-1 bg-gray-100 border-0 rounded-lg text-xs font-medium text-gray-600
                     focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <button
          onClick={() => setSortBy(sortBy)}
          className="p-1 rounded hover:bg-gray-100 text-gray-400"
          aria-label={`Sort ${sortDirection === "asc" ? "descending" : "ascending"}`}
          title={sortDirection === "asc" ? "Ascending" : "Descending"}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {sortDirection === "asc" ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            )}
          </svg>
        </button>
      </div>
    </nav>
  );
}
