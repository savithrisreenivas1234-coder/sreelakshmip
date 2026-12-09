import React, { useState } from 'react';
import { Plus } from 'lucide-react';

interface TaskFormProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  onAddTask: (title: string) => void;
}

export function TaskForm({ inputRef, onAddTask }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a task description before adding.');
      inputRef.current?.focus();
      return;
    }
    onAddTask(trimmed);
    setTitle('');
    setError('');
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(event.target.value);
    if (error && event.target.value.trim()) {
      setError('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-5 sm:p-6 border-b border-slate-200">
      <label htmlFor="new-task-input" className="block text-sm font-medium text-slate-700 mb-2">
        Add a new task
      </label>
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          ref={inputRef}
          id="new-task-input"
          type="text"
          value={title}
          onChange={handleChange}
          placeholder="What needs to be done?"
          maxLength={200}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'new-task-error' : undefined}
          className="flex-1 min-h-[44px] px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Task</span>
        </button>
      </div>
      {error && (
        <p id="new-task-error" role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}
