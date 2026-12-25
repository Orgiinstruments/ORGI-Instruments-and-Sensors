'use client';

import { Trash2 } from 'lucide-react';

export default function DeleteIndustryButton({ action, title }) {
  return (
    <form action={action} onSubmit={event => {
      if (!window.confirm(`Delete ${title}?`)) event.preventDefault();
    }}>
      <button type="submit" aria-label={`Delete ${title}`} className="text-red-500 hover:text-red-700">
        <Trash2 size={16} />
      </button>
    </form>
  );
}
