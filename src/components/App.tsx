import { useEffect } from "react";
import { useTodoStore } from "../store/useTodoStore";
import Header from "./Header";
import Toolbar from "./Toolbar";
import TodoList from "./TodoList";
import QuickAdd from "./QuickAdd";
import TodoModal from "./TodoModal";
import UndoToast from "./UndoToast";
import ConfirmDialog from "./ConfirmDialog";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts";

export default function App() {
  const init = useTodoStore((s) => s.init);
  const loading = useTodoStore((s) => s.loading);
  const error = useTodoStore((s) => s.error);

  useKeyboardShortcuts();

  useEffect(() => {
    init();
  }, [init]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-400 text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <main className="flex flex-col h-screen max-w-3xl mx-auto px-4">
      <Header />
      <Toolbar />

      {error && (
        <div
          role="alert"
          className="mx-1 mb-2 px-3 py-2 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200"
        >
          {error}
        </div>
      )}

      <div className="flex-1 overflow-y-auto min-h-0">
        <TodoList />
      </div>

      <QuickAdd />
      <UndoToast />
      <TodoModal />
      <ConfirmDialog />
    </main>
  );
}
