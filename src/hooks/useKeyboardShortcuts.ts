import { useEffect } from "react";
import { useTodoStore } from "../store/useTodoStore";

/**
 * Global keyboard shortcuts:
 * - Cmd+N → Focus quick-add input
 * - Cmd+F → Focus search input
 * - Cmd+D → Toggle complete on selected todo
 * - Cmd+Backspace → Delete selected todo
 * - Escape → Clear selection
 * - Arrow Up/Down → Navigate todo list
 */
export function useKeyboardShortcuts() {
  const selectedId = useTodoStore((s) => s.selectedId);
  const setSelectedId = useTodoStore((s) => s.setSelectedId);
  const toggleComplete = useTodoStore((s) => s.toggleComplete);
  const getFilteredTodos = useTodoStore((s) => s.getFilteredTodos);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      const target = e.target as HTMLElement;
      const inInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT";

      // Cmd+N → Focus quick-add
      if (meta && e.key === "n") {
        e.preventDefault();
        document.getElementById("quick-add-input")?.focus();
        return;
      }

      // Cmd+F → Focus search
      if (meta && e.key === "f") {
        e.preventDefault();
        document.getElementById("search-input")?.focus();
        return;
      }

      // Don't intercept other shortcuts while typing
      if (inInput) return;

      // Cmd+D → Toggle complete
      if (meta && e.key === "d" && selectedId) {
        e.preventDefault();
        toggleComplete(selectedId);
        return;
      }

      // Cmd+Backspace → Delete
      if (meta && e.key === "Backspace" && selectedId) {
        e.preventDefault();
        window.dispatchEvent(
          new CustomEvent("todo:confirmDelete", { detail: selectedId })
        );
        return;
      }

      // Escape → Clear selection
      if (e.key === "Escape") {
        setSelectedId(null);
        return;
      }

      // Arrow keys → Navigate
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const todos = getFilteredTodos();
        if (todos.length === 0) return;

        const currentIndex = selectedId
          ? todos.findIndex((t) => t.id === selectedId)
          : -1;

        let nextIndex: number;
        if (e.key === "ArrowDown") {
          nextIndex = currentIndex < todos.length - 1 ? currentIndex + 1 : 0;
        } else {
          nextIndex = currentIndex > 0 ? currentIndex - 1 : todos.length - 1;
        }

        setSelectedId(todos[nextIndex].id);
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [selectedId, setSelectedId, toggleComplete, getFilteredTodos]);
}
