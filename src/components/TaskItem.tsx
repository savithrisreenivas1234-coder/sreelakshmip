import React, { useEffect, useRef, useState } from 'react';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import { Task } from '../types/task';
import { formatTaskTimestamp } from '../utils/storage';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (id: string, newTitle: string) => void;
  onDelete: (id: string) => void;
}

export function TaskItem({ task, onToggle, onEdit, onDelete }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [editError, setEditError] = useState('');
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    }
  }, [isEditing]);

  const handleStartEdit = () => {
    setDraftTitle(task.title);
    setEditError('');
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setDraftTitle(task.title);
    setEditError('');
    setIsEditing(false);
  };

  const handleSaveEdit = (event?: React.FormEvent) => {
    event?.preventDefault();
    const trimmed = draftTitle.trim();
    if (!trimmed) {
      setEditError('Task description cannot be empty.');
      editInputRef.current?.focus();
      return;
    }
    onEdit(task.id, trimmed);
    setEditError('');
    setIsEditing(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      handleCancelEdit();
    }
  };

  return (
    <li
      className={`group px-5 sm:px-6 py-4 border-b border-slate-100 last:border-b-0 transition-colors ${
        task.completed ? 'bg-slate-50/60' : 'bg-white hover:bg-slate-50/70'
      }`}
    >
      {isEditing ? (
        <form onSubmit={handleSaveEdit} className="flex flex-col gap-2">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <input
              ref={editInputRef}
              type="text"
              value={draftTitle}
              onChange={(e) => {
                setDraftTitle(e.target.value);
                if (editError && e.target.value.trim()) {
                  setEditError('');
                }
              }}
              onKeyDown={handleKeyDown}
              maxLength={200}
              aria-label="Edit task description"
              aria-invalid={Boolean(editError)}
              className="flex-1 min-h-[42px] px-3.5 py-2 text-sm sm:text-base text-slate-900 bg-white border border-blue-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Save</span>
              </button>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Cancel</span>
              </button>
            </div>
          </div>
          {editError && (
            <p role="alert" className="text-xs text-red-600">
              {editError}
            </p>
          )}
        </form>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => onToggle(task.id)}
              aria-label={task.completed ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`}
              aria-pressed={task.completed}
              className={`mt-0.5 flex items-center justify-center w-6 h-6 rounded-md border transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                task.completed
                  ? 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-white border-slate-300 text-transparent hover:border-blue-500'
              }`}
            >
              <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
            </button>

            <div className="min-w-0 flex-1">
              <p
                className={`text-base leading-snug break-words transition-colors ${
                  task.completed ? 'line-through text-slate-400' : 'text-slate-900 font-medium'
                }`}
              >
                {task.title}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                <span className={task.completed ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                  {task.completed ? 'Completed' : 'Pending'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {task.updatedAt > task.createdAt
                    ? `Updated ${formatTaskTimestamp(task.updatedAt)}`
                    : `Added ${formatTaskTimestamp(task.createdAt)}`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 pl-9 sm:pl-0 shrink-0">
            <button
              type="button"
              onClick={() => onToggle(task.id)}
              className="inline-flex items-center justify-center min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              {task.completed ? 'Mark Pending' : 'Complete'}
            </button>
            <button
              type="button"
              onClick={handleStartEdit}
              aria-label={`Edit "${task.title}"`}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              aria-label={`Delete "${task.title}"`}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium text-red-700 bg-white border border-slate-200 hover:bg-red-50 hover:border-red-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
