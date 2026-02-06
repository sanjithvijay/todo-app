import { useTodoStore } from "../store/useTodoStore";
import TodoItem from "./TodoItem";

export default function TodoList() {
  const todos = useTodoStore((s) => s.getFilteredTodos());
  const searchQuery = useTodoStore((s) => s.searchQuery);
  const filter = useTodoStore((s) => s.filter);

  if (todos.length === 0) {
    const hasFilters =
      filter.status !== "ALL" ||
      filter.priority !== "ALL" ||
      searchQuery.trim() !== "";

    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-400">
        <svg className="w-12 h-12 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          {hasFilters ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          )}
        </svg>
        <p className="text-sm font-medium">
          {hasFilters ? "No matching todos" : "No todos yet"}
        </p>
        <p className="text-xs mt-1">
          {hasFilters
            ? "Try adjusting your filters"
            : "Add one below to get started"}
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-1 pb-2" role="list" aria-label="Todo list">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </ul>
  );
}
