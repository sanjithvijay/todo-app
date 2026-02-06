import { useTodoStore } from "../store/useTodoStore";

export default function UndoToast() {
  const deletedTodo = useTodoStore((s) => s.deletedTodo);
  const undoDelete = useTodoStore((s) => s.undoDelete);
  const confirmDelete = useTodoStore((s) => s.confirmDelete);

  if (!deletedTodo) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40
                 flex items-center gap-3 px-4 py-2.5 bg-gray-900 text-white text-sm rounded-lg shadow-lg
                 animate-[slideIn_0.2s_ease-out]"
    >
      <span className="truncate max-w-[200px]">
        Deleted &ldquo;{deletedTodo.todo.title}&rdquo;
      </span>
      <button
        onClick={undoDelete}
        className="font-semibold text-blue-400 hover:text-blue-300 flex-shrink-0"
      >
        Undo
      </button>
      <button
        onClick={confirmDelete}
        className="text-gray-400 hover:text-gray-200 flex-shrink-0"
        aria-label="Dismiss"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
