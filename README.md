# Todo App

A fast, local-first todo application built as a native macOS desktop app using **Tauri v2**, **React 18**, **TypeScript**, and **SQLite**. Todos are persisted locally in a SQLite database — no account, no cloud, no internet required.

When running in the browser (without the Tauri shell), the app automatically falls back to an in-memory store so the UI remains fully functional for development and testing.

## Features

- **Create, edit, and delete todos** with title, description, priority (Low / Medium / High), and optional due date
- **Mark todos as complete/pending** with a single click or keyboard shortcut
- **Undo delete** — accidentally deleted a todo? Hit "Undo" within 5 seconds to restore it
- **Filter** by status (All / Pending / Completed) and priority
- **Sort** by due date, priority, created date, or status (ascending/descending)
- **Search** todos by title or description in real time
- **Keyboard-driven workflow** — navigate, complete, delete, and add todos without touching the mouse
- **Persistent storage** — todos are saved to a local SQLite database and survive app restarts
- **Native macOS app** — lightweight ~10MB `.app` bundle with a `.dmg` installer
- **Browser fallback** — runs in any browser with an in-memory store for development

## Screenshots

The app features a clean, minimal interface with:
- A search bar and filter toolbar at the top
- A scrollable todo list with priority badges and due date labels
- A quick-add input bar at the bottom
- A modal for creating/editing todos with all fields

## Prerequisites

- **Node.js** 18+ — [nodejs.org](https://nodejs.org)
- **Rust** (stable) — install via [rustup](https://rustup.rs):
  ```bash
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
  ```
- **Xcode Command Line Tools** (macOS):
  ```bash
  xcode-select --install
  ```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/sanjithvijay/todo-app.git
cd todo-app
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run in development mode

**Native Tauri window** (recommended — full SQLite persistence):
```bash
npm run tauri dev
```

**Browser only** (in-memory store — no persistence, but fast hot reload):
```bash
npm run dev
# Open http://localhost:1420
```

### 4. Build for production

```bash
npm run tauri build
```

Build outputs:
- `src-tauri/target/release/bundle/macos/Todo.app` — native macOS application
- `src-tauri/target/release/bundle/dmg/Todo_1.0.0_aarch64.dmg` — distributable disk image

### Installing the built app

1. Copy `Todo.app` to `/Applications/`
2. If macOS blocks it (unsigned app), run:
   ```bash
   xattr -cr /Applications/Todo.app
   ```
3. Open the app from Applications

## Data Storage

The SQLite database is automatically created on first launch at:

```
~/Library/Application Support/com.todo.app/todos.db
```

The schema is defined in `src-tauri/migrations/001_init.sql` and applied automatically via Tauri's SQL plugin migration system.

### Database Schema

| Column | Type | Description |
|---|---|---|
| `id` | TEXT (PK) | UUID v4 |
| `title` | TEXT | 1–200 characters |
| `description` | TEXT | Up to 2000 characters |
| `priority` | TEXT | `LOW`, `MEDIUM`, or `HIGH` |
| `status` | TEXT | `PENDING` or `COMPLETED` |
| `due_date` | TEXT | ISO date string (nullable) |
| `created_at` | TEXT | ISO datetime |
| `updated_at` | TEXT | ISO datetime |
| `completed_at` | TEXT | ISO datetime (nullable) |

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Enter` (in quick-add) | Add todo |
| `Cmd+N` | Focus quick-add input |
| `Cmd+F` | Focus search |
| `Cmd+D` | Toggle complete (selected todo) |
| `Cmd+Backspace` | Delete (selected todo) |
| `↑` / `↓` | Navigate todo list |
| `Escape` | Clear selection / close modal |
| Double-click | Open edit modal for a todo |

## Project Structure

```
todo-app/
├── src/                          # React frontend
│   ├── components/               # UI components
│   │   ├── App.tsx               # Root app component with layout
│   │   ├── Header.tsx            # Search bar and todo count
│   │   ├── Toolbar.tsx           # Filter and sort controls
│   │   ├── TodoList.tsx          # Filtered/sorted todo list
│   │   ├── TodoItem.tsx          # Individual todo row
│   │   ├── TodoModal.tsx         # Create/edit modal dialog
│   │   ├── QuickAdd.tsx          # Quick-add input bar
│   │   ├── ConfirmDialog.tsx     # Delete confirmation dialog
│   │   └── UndoToast.tsx         # Undo delete toast notification
│   ├── store/
│   │   └── useTodoStore.ts       # Zustand store (state + actions)
│   ├── lib/
│   │   ├── db.ts                 # Database layer (SQLite + in-memory fallback)
│   │   ├── types.ts              # TypeScript type definitions
│   │   └── validation.ts         # Input validation rules
│   ├── hooks/
│   │   └── useKeyboardShortcuts.ts  # Global keyboard shortcut handler
│   ├── main.tsx                  # React entry point
│   └── index.css                 # Tailwind CSS imports
├── src-tauri/                    # Tauri backend (Rust)
│   ├── src/
│   │   └── lib.rs                # Tauri app setup + SQL plugin registration
│   ├── migrations/
│   │   └── 001_init.sql          # SQLite schema migration
│   ├── capabilities/
│   │   └── default.json          # Tauri v2 ACL permissions
│   ├── icons/                    # App icons (all sizes)
│   ├── Cargo.toml                # Rust dependencies
│   └── tauri.conf.json           # Tauri configuration
├── tests/                        # Vitest test suites
├── package.json                  # Node dependencies and scripts
├── vite.config.ts                # Vite configuration
├── vitest.config.ts              # Vitest configuration
├── tailwind.config.js            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
└── index.html                    # HTML entry point
```

## Architecture

### Frontend

The UI is built with **React 18** and styled with **Tailwind CSS**. State management uses **Zustand** — a single store (`useTodoStore`) holds all todos, filter/sort state, and exposes actions that call through to the database layer.

### Database Layer (`src/lib/db.ts`)

The database module provides a unified API with two backends:

- **Tauri SQLite backend** — used when running inside the Tauri shell. Connects to a local SQLite database via `@tauri-apps/plugin-sql` for persistent storage.
- **In-memory fallback** — used when running in a regular browser (e.g., `npm run dev`). Stores todos in a plain JavaScript array. Functional but not persistent across page reloads.

Backend selection happens at initialization time in `initDb()` — it attempts to connect to SQLite, and if that fails (no Tauri runtime), it falls back to memory.

### Tauri Backend

The Rust side (`src-tauri/src/lib.rs`) is minimal — it registers the SQL plugin with the SQLite migration and launches the webview. All application logic lives in the frontend; the backend only provides the native shell and database access.

## Testing

```bash
# Run tests once
npm test

# Run tests in watch mode
npm run test:watch
```

Tests use **Vitest** with **Testing Library** and **jsdom** for component testing.

## Tech Stack

| Technology | Purpose |
|---|---|
| [Tauri v2](https://v2.tauri.app) | Native macOS desktop shell (~10MB binary) |
| [React 18](https://react.dev) | UI framework |
| [TypeScript](https://www.typescriptlang.org) | Type safety |
| [Vite](https://vite.dev) | Frontend bundler with hot module replacement |
| [Tailwind CSS](https://tailwindcss.com) | Utility-first CSS styling |
| [SQLite](https://www.sqlite.org) | Local database (via tauri-plugin-sql) |
| [Zustand](https://zustand.docs.pmnd.rs) | Lightweight state management |
| [Vitest](https://vitest.dev) | Unit and component testing |
| [Testing Library](https://testing-library.com) | DOM testing utilities |

## npm Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server (browser only, port 1420) |
| `npm run build` | TypeScript check + Vite production build |
| `npm run preview` | Preview the production build locally |
| `npm run tauri` | Run Tauri CLI commands |
| `npm test` | Run tests once with Vitest |
| `npm run test:watch` | Run tests in watch mode |

## License

MIT
