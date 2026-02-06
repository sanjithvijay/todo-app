import { useState, useRef } from "react";
import { useTodoStore } from "../store/useTodoStore";

export default function QuickAdd() {
  const [title, setTitle] = useState("");
  const addTodo = useTodoStore((s) => s.addTodo);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async () => {
    const trimmed = title.trim();
    if (!trimmed) return;

    await addTodo({ title: trimmed });
    setTitle("");
    inputRef.current?.focus();
  };

  return (
    <div className="sticky bottom-0 bg-gray-50 pt-2 pb-4 border-t border-gray-100">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          <input
            ref={inputRef}
            id="quick-add-input"
            type="text"
            placeholder="Add a todo..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSubmit();
              }
            }}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                       placeholder:text-gray-400"
            aria-label="Add a new todo"
            maxLength={200}
          />
        </div>
        <button
          onClick={handleSubmit}
          disabled={!title.trim()}
          className="px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg
                     hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                     transition-colors"
          aria-label="Add todo"
        >
          Add
        </button>
      </div>
      <p className="text-[11px] text-gray-300 mt-1 ml-1">
        Press Enter to add · Double-click a todo to edit
      </p>
    </div>
  );
}
