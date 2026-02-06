import { useState, useEffect, useCallback } from "react";
import { useTodoStore } from "../store/useTodoStore";

export default function ConfirmDialog() {
  const [open, setOpen] = useState(false);
  const [targetId, setTargetId] = useState<string | null>(null);
  const deleteTodo = useTodoStore((s) => s.deleteTodo);
  const todos = useTodoStore((s) => s.todos);

  const targetTodo = targetId ? todos.find((t) => t.id === targetId) : null;

  const handleOpen = useCallback((e: Event) => {
    setTargetId((e as CustomEvent).detail);
    setOpen(true);
  }, []);

  useEffect(() => {
    window.addEventListener("todo:confirmDelete", handleOpen);
    return () => window.removeEventListener("todo:confirmDelete", handleOpen);
  }, [handleOpen]);

  const handleConfirm = async () => {
    if (targetId) {
      await deleteTodo(targetId);
    }
    setOpen(false);
    setTargetId(null);
  };

  const handleClose = () => {
    setOpen(false);
    setTargetId(null);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={handleClose}
      role="alertdialog"
      aria-modal="true"
      aria-label="Confirm deletion"
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-sm mx-4 p-5"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Escape") handleClose();
        }}
      >
        <h2 className="text-lg font-semibold text-gray-900 mb-2">
          Delete Todo?
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          {targetTodo ? (
            <>
              Are you sure you want to delete{" "}
              <span className="font-medium text-gray-700">
                &ldquo;{targetTodo.title}&rdquo;
              </span>
              ? You can undo this for a few seconds.
            </>
          ) : (
            "Are you sure you want to delete this todo?"
          )}
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm text-gray-600 rounded-lg hover:bg-gray-100
                       focus:outline-none focus:ring-2 focus:ring-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            autoFocus
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg
                       hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
