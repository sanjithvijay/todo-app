import { useState, useEffect, useRef, useCallback } from "react";
import { useTodoStore } from "../store/useTodoStore";
import type { Priority, Todo } from "../lib/types";

export default function TodoModal() {
  const [open, setOpen] = useState(false);
  const [todoId, setTodoId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [dueDate, setDueDate] = useState("");

  const todos = useTodoStore((s) => s.todos);
  const updateTodo = useTodoStore((s) => s.updateTodo);
  const addTodo = useTodoStore((s) => s.addTodo);
  const titleRef = useRef<HTMLInputElement>(null);

  const openWithTodo = useCallback(
    (id: string) => {
      const todo = todos.find((t: Todo) => t.id === id);
      if (!todo) return;
      setTodoId(id);
      setTitle(todo.title);
      setDescription(todo.description);
      setPriority(todo.priority);
      setDueDate(todo.due_date ? todo.due_date.slice(0, 10) : "");
      setOpen(true);
    },
    [todos]
  );

  const openNew = useCallback(() => {
    setTodoId(null);
    setTitle("");
    setDescription("");
    setPriority("MEDIUM");
    setDueDate("");
    setOpen(true);
  }, []);

  // Listen for edit events from TodoItem
  useEffect(() => {
    const handleEdit = (e: Event) => {
      openWithTodo((e as CustomEvent).detail);
    };
    const handleNew = () => openNew();
    window.addEventListener("todo:edit", handleEdit);
    window.addEventListener("todo:new", handleNew);
    return () => {
      window.removeEventListener("todo:edit", handleEdit);
      window.removeEventListener("todo:new", handleNew);
    };
  }, [openWithTodo, openNew]);

  // Focus title on open
  useEffect(() => {
    if (open) {
      setTimeout(() => titleRef.current?.focus(), 50);
    }
  }, [open]);

  const handleSave = async () => {
    if (!title.trim()) return;

    const data = {
      title: title.trim(),
      description,
      priority,
      due_date: dueDate || null,
    };

    if (todoId) {
      await updateTodo(todoId, data);
    } else {
      await addTodo(data);
    }
    setOpen(false);
  };

  const handleClose = () => setOpen(false);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={todoId ? "Edit todo" : "New todo"}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-5"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Escape") handleClose();
        }}
      >
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {todoId ? "Edit Todo" : "New Todo"}
        </h2>

        <div className="space-y-3">
          {/* Title */}
          <div>
            <label htmlFor="modal-title" className="block text-xs font-medium text-gray-500 mb-1">
              Title
            </label>
            <input
              ref={titleRef}
              id="modal-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSave();
                }
              }}
              maxLength={200}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="What needs to be done?"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="modal-desc" className="block text-xs font-medium text-gray-500 mb-1">
              Description
            </label>
            <textarea
              id="modal-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
              rows={3}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Optional details..."
            />
          </div>

          {/* Priority & Due Date row */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label htmlFor="modal-priority" className="block text-xs font-medium text-gray-500 mb-1">
                Priority
              </label>
              <select
                id="modal-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
            <div className="flex-1">
              <label htmlFor="modal-due" className="block text-xs font-medium text-gray-500 mb-1">
                Due Date
              </label>
              <input
                id="modal-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 mt-5">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm text-gray-600 rounded-lg hover:bg-gray-100
                       focus:outline-none focus:ring-2 focus:ring-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!title.trim()}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg
                       hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {todoId ? "Save" : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}
