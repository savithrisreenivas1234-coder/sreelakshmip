import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckSquare, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { Task, TaskFilter } from './types/task';
import { generateTaskId, loadTasks, saveTasks, STORAGE_KEY } from './utils/storage';
import { TaskForm } from './components/TaskForm';
import { TaskItem } from './components/TaskItem';

interface UndoSnapshot {
  tasks: Task[];
  message: string;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [undoSnapshot, setUndoSnapshot] = useState<UndoSnapshot | null>(null);
  const newTaskInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setTasks(loadTasks());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    if (!undoSnapshot) return;
    const timer = window.setTimeout(() => {
      setUndoSnapshot(null);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [undoSnapshot]);

  const counts = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.completed).length;
    const pending = total - completed;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, pending, percent };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (filter === 'pending' && task.completed) return false;
      if (filter === 'completed' && !task.completed) return false;
      if (normalizedQuery && !task.title.toLowerCase().includes(normalizedQuery)) {
        return false;
      }
      return true;
    });
  }, [tasks, filter, searchQuery]);

  const handleAddTask = (title: string) => {
    const now = Date.now();
    const newTask: Task = {
      id: generateTaskId(),
      title,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [newTask, ...prev]);
    if (filter === 'completed') {
      setFilter('all');
    }
    setUndoSnapshot(null);
  };

  const handleToggleTask = (id: string) => {
    const now = Date.now();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed, updatedAt: now }
          : task
      )
    );
  };

  const handleEditTask = (id: string, newTitle: string) => {
    const now = Date.now();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, title: newTitle, updatedAt: now } : task
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    const target = tasks.find((task) => task.id === id);
    if (!target) return;
    setUndoSnapshot({
      tasks,
      message: `Deleted "${target.title.length > 36 ? `${target.title.slice(0, 36)}...` : target.title}"`,
    });
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const handleClearCompleted = () => {
    if (counts.completed === 0) return;
    setUndoSnapshot({
      tasks,
      message: `Cleared ${counts.completed} completed ${counts.completed === 1 ? 'task' : 'tasks'}`,
    });
    setTasks((prev) => prev.filter((task) => !task.completed));
  };

  const handleUndo = () => {
    if (!undoSnapshot) return;
    setTasks(undoSnapshot.tasks);
    setUndoSnapshot(null);
  };

  const handleResetFilters = () => {
    setFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <header className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              My To-Do List
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600">
              Keep track of daily tasks with automatic browser storage.
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm text-slate-600 shrink-0">
            <div>
              <span className="text-slate-500">Pending</span>{' '}
              <span className="font-mono-tabular font-semibold text-slate-900">
                {counts.pending}
              </span>
            </div>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <div>
              <span className="text-slate-500">Completed</span>{' '}
              <span className="font-mono-tabular font-semibold text-emerald-700">
                {counts.completed}
              </span>
            </div>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <div>
              <span className="text-slate-500">Done</span>{' '}
              <span className="font-mono-tabular font-semibold text-slate-900">
                {counts.percent}%
              </span>
            </div>
          </div>
        </header>

        <section
          aria-label="Task Manager"
          className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden"
        >
          <TaskForm inputRef={newTaskInputRef} onAddTask={handleAddTask} />

          <div className="px-5 sm:px-6 py-3.5 bg-slate-50/70 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter tasks by status"
              className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start"
            >
              {(
                [
                  { key: 'all', label: 'All', count: counts.total },
                  { key: 'pending', label: 'Pending', count: counts.pending },
                  { key: 'completed', label: 'Completed', count: counts.completed },
                ] as const
              ).map((tab) => {
                const isActive = filter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setFilter(tab.key)}
                    className={`min-h-[36px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>{tab.label}</span>{' '}
                    <span className="font-mono-tabular text-xs text-slate-500">
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 md:max-w-sm md:justify-end">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks..."
                  aria-label="Search tasks"
                  className="w-full min-h-[40px] pl-9 pr-8 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {counts.completed > 0 && (
                <button
                  type="button"
                  onClick={handleClearCompleted}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-1.5 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear Completed</span>
                </button>
              )}
            </div>
          </div>

          {filteredTasks.length > 0 ? (
            <ul aria-label="Tasks" className="divide-y divide-slate-100">
              {filteredTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={handleToggleTask}
                  onEdit={handleEditTask}
                  onDelete={handleDeleteTask}
                />
              ))}
            </ul>
          ) : (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto w-11 h-11 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
                <CheckSquare className="w-5 h-5" aria-hidden="true" />
              </div>
              {tasks.length === 0 ? (
                <>
                  <h2 className="text-base font-semibold text-slate-900">
                    No tasks yet
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 max-w-sm mx-auto">
                    Your list is clear. Add your first task above and it will stay saved automatically.
                  </p>
                  <button
                    type="button"
                    onClick={() => newTaskInputRef.current?.focus()}
                    className="mt-4 inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Add Your First Task
                  </button>
                </>
              ) : (
                <>
                  <h2 className="text-base font-semibold text-slate-900">
                    No matching tasks
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 max-w-sm mx-auto">
                    {searchQuery.trim()
                      ? `No tasks match "${searchQuery.trim()}".`
                      : filter === 'pending'
                        ? 'All of your tasks are currently completed.'
                        : 'You have not completed any tasks yet.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-4 inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Show All Tasks
                  </button>
                </>
              )}
            </div>
          )}
        </section>

        {undoSnapshot && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 px-4 py-3 bg-slate-900 text-white rounded-lg flex items-center justify-between gap-4 text-sm"
          >
            <span className="truncate">{undoSnapshot.message}</span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleUndo}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 text-xs font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                onClick={() => setUndoSnapshot(null)}
                aria-label="Dismiss notification"
                className="p-1.5 text-slate-300 hover:text-white rounded cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
