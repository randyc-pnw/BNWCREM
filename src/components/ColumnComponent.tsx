import { useState } from 'react';
import { Column, Card } from '../lib/types';
import { CardComponent } from './CardComponent';
import { Plus, Edit2 } from 'lucide-react';

interface ColumnComponentProps {
  column: Column;
  cards: Card[];
  onAddCard: (columnId: string, name: string, company: string) => void;
  onEditCard: (card: Card) => void;
  onDeleteCard: (cardId: string) => void;
  onRenameColumn: (columnId: string, newTitle: string) => void;
  onDragStart: (cardId: string, columnId: string) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (columnId: string) => void;
}

export function ColumnComponent({
  column,
  cards,
  onAddCard,
  onEditCard,
  onDeleteCard,
  onRenameColumn,
  onDragStart,
  onDragOver,
  onDrop,
}: ColumnComponentProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newCardName, setNewCardName] = useState('');
  const [newCardCompany, setNewCardCompany] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCardName.trim()) {
      onAddCard(column.id, newCardName.trim(), newCardCompany.trim());
      setNewCardName('');
      setNewCardCompany('');
      setIsAdding(false);
    }
  };

  const handleRename = () => {
    const newTitle = prompt('Rename column', column.title);
    if (newTitle && newTitle.trim()) {
      onRenameColumn(column.id, newTitle.trim());
    }
  };

  return (
    <div className="flex flex-col bg-gray-50 border border-gray-200 rounded-2xl w-80 flex-shrink-0">
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <button
          onClick={handleRename}
          className="flex items-center gap-2 font-semibold text-gray-900 hover:text-gray-600 transition-colors group"
        >
          <span>{column.title}</span>
          <Edit2 className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="p-3 bg-white m-3 rounded-xl border border-gray-200">
          <input
            type="text"
            placeholder="Contact name"
            value={newCardName}
            onChange={(e) => setNewCardName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-2 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
            autoFocus
          />
          <input
            type="text"
            placeholder="Company"
            value={newCardCompany}
            onChange={(e) => setNewCardCompany(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setNewCardName('');
                setNewCardCompany('');
              }}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-3 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
            >
              Add
            </button>
          </div>
        </form>
      )}

      <div
        className="flex-1 overflow-y-auto p-3 min-h-[200px]"
        onDragOver={onDragOver}
        onDrop={(e) => {
          e.preventDefault();
          onDrop(column.id);
        }}
      >
        {cards.map((card) => (
          <CardComponent
            key={card.id}
            card={card}
            onEdit={() => onEditCard(card)}
            onDelete={() => onDeleteCard(card.id)}
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = 'move';
              onDragStart(card.id, column.id);
            }}
            onDragEnd={() => {}}
          />
        ))}
      </div>
    </div>
  );
}
