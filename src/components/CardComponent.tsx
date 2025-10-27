import { Card } from '../lib/types';
import { Trash2, Edit } from 'lucide-react';

interface CardComponentProps {
  card: Card;
  onEdit: () => void;
  onDelete: () => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragEnd: (e: React.DragEvent) => void;
}

export function CardComponent({
  card,
  onEdit,
  onDelete,
  onDragStart,
  onDragEnd,
}: CardComponentProps) {
  const getPriorityClass = (priority: string) => {
    if (priority.toLowerCase().includes('urgent')) return 'bg-red-100 text-red-800';
    if (priority.toLowerCase().includes('important')) return 'bg-yellow-100 text-yellow-800';
    if (priority.toLowerCase().includes('low')) return 'bg-blue-100 text-blue-800';
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className="bg-white border border-gray-200 rounded-xl p-4 mb-3 shadow-sm hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-semibold text-gray-900">{card.name}</h3>
      </div>

      {card.company && (
        <p className="text-sm text-gray-600 mb-3 truncate">{card.company}</p>
      )}

      <div className="flex flex-wrap gap-2 mb-3">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityClass(
            card.priority
          )}`}
        >
          {card.priority}
        </span>

        {card.tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700"
          >
            {tag}
          </span>
        ))}
      </div>

      {card.next_action && (
        <p className="text-xs text-gray-500 mb-3">
          Next: {new Date(card.next_action).toLocaleDateString()}
        </p>
      )}

      <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
        <button
          onClick={onEdit}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          <Edit className="w-3.5 h-3.5" />
          Open
        </button>
        <button
          onClick={onDelete}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete
        </button>
      </div>
    </div>
  );
}
