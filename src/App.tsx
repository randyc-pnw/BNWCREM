import { useState, useEffect } from 'react';
import { TopBar } from './components/TopBar';
import { ColumnComponent } from './components/ColumnComponent';
import { CardEditor } from './components/CardEditor';
import { CommunicationLog } from './components/CommunicationLog';
import type { Column, Card } from './lib/types';
import {
  initializeBoard,
  getBoard,
  getColumns,
  getCards,
  createCard,
  updateCard,
  deleteCard,
  moveCard,
  updateColumnTitle,
} from './lib/services';

function App() {
  const [boardId, setBoardId] = useState<string | null>(null);
  const [columns, setColumns] = useState<Column[]>([]);
  const [cardsByColumn, setCardsByColumn] = useState<Record<string, Card[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [draggedCard, setDraggedCard] = useState<{
    cardId: string;
    columnId: string;
  } | null>(null);

  useEffect(() => {
    initApp();
  }, []);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sharedBoardId = urlParams.get('board');

    if (sharedBoardId && sharedBoardId !== boardId) {
      localStorage.setItem('crm_board_id', sharedBoardId);
      window.location.search = '';
      window.location.reload();
    }
  }, [boardId]);

  const initApp = async () => {
    try {
      const storedBoardId = localStorage.getItem('crm_board_id');

      if (storedBoardId) {
        const board = await getBoard(storedBoardId);
        if (board) {
          setBoardId(storedBoardId);
          await loadBoard(storedBoardId);
          setIsLoading(false);
          return;
        }
      }

      const newBoardId = await initializeBoard();
      localStorage.setItem('crm_board_id', newBoardId);
      setBoardId(newBoardId);
      await loadBoard(newBoardId);
    } catch (error) {
      console.error('Failed to initialize app:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadBoard = async (id: string) => {
    try {
      const cols = await getColumns(id);
      setColumns(cols);

      const cardsData: Record<string, Card[]> = {};
      for (const col of cols) {
        const cards = await getCards(col.id);
        cardsData[col.id] = cards;
      }
      setCardsByColumn(cardsData);
    } catch (error) {
      console.error('Failed to load board:', error);
    }
  };

  const handleAddCard = async (
    columnId: string,
    name: string,
    company: string
  ) => {
    try {
      const newCard = await createCard({
        column_id: columnId,
        name,
        company,
        email: '',
        phone: '',
        priority: 'Important (within 24-48 hours)',
        tags: [],
        notes: '',
        attachments: [],
        position: 0,
      });

      setCardsByColumn((prev) => ({
        ...prev,
        [columnId]: [newCard, ...(prev[columnId] || [])],
      }));

      setEditingCard(newCard);
    } catch (error) {
      console.error('Failed to add card:', error);
    }
  };

  const handleUpdateCard = async (updates: Partial<Card>) => {
    if (!editingCard) return;

    try {
      const updated = await updateCard(editingCard.id, updates);

      setCardsByColumn((prev) => {
        const columnId = editingCard.column_id;
        return {
          ...prev,
          [columnId]: prev[columnId].map((c) =>
            c.id === updated.id ? updated : c
          ),
        };
      });

      setEditingCard(null);
    } catch (error) {
      console.error('Failed to update card:', error);
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    try {
      await deleteCard(cardId);

      setCardsByColumn((prev) => {
        const newState = { ...prev };
        for (const columnId in newState) {
          newState[columnId] = newState[columnId].filter((c) => c.id !== cardId);
        }
        return newState;
      });

      if (editingCard?.id === cardId) {
        setEditingCard(null);
      }
    } catch (error) {
      console.error('Failed to delete card:', error);
    }
  };

  const handleDrop = async (toColumnId: string) => {
    if (!draggedCard) return;

    const { cardId, columnId: fromColumnId } = draggedCard;

    if (fromColumnId === toColumnId) {
      setDraggedCard(null);
      return;
    }

    try {
      await moveCard(cardId, toColumnId, 0);

      setCardsByColumn((prev) => {
        const card = prev[fromColumnId]?.find((c) => c.id === cardId);
        if (!card) return prev;

        return {
          ...prev,
          [fromColumnId]: prev[fromColumnId].filter((c) => c.id !== cardId),
          [toColumnId]: [{ ...card, column_id: toColumnId }, ...(prev[toColumnId] || [])],
        };
      });
    } catch (error) {
      console.error('Failed to move card:', error);
    } finally {
      setDraggedCard(null);
    }
  };

  const handleRenameColumn = async (columnId: string, newTitle: string) => {
    try {
      await updateColumnTitle(columnId, newTitle);
      setColumns((prev) =>
        prev.map((col) => (col.id === columnId ? { ...col, title: newTitle } : col))
      );
    } catch (error) {
      console.error('Failed to rename column:', error);
    }
  };

  const handleExport = () => {
    const data = {
      boardId,
      columns,
      cards: cardsByColumn,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crm-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (data.cards && typeof data.cards === 'object') {
        setCardsByColumn(data.cards);
      }
    } catch (error) {
      console.error('Failed to import:', error);
      alert('Failed to import file. Please check the file format.');
    }
  };

  const getAllTags = (): string[] => {
    const tags = new Set<string>();
    Object.values(cardsByColumn).forEach((cards) => {
      cards.forEach((card) => {
        card.tags.forEach((tag) => tags.add(tag));
      });
    });
    return Array.from(tags).sort();
  };

  const filterCards = (cards: Card[]): Card[] => {
    return cards.filter((card) => {
      const matchesSearch =
        !searchTerm ||
        card.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.notes.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesTag = !selectedTag || card.tags.includes(selectedTag);
      const matchesPriority = !selectedPriority || card.priority === selectedPriority;

      return matchesSearch && matchesTag && matchesPriority;
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your CRM...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <TopBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedTag={selectedTag}
        onTagChange={setSelectedTag}
        selectedPriority={selectedPriority}
        onPriorityChange={setSelectedPriority}
        allTags={getAllTags()}
        onNewCard={() => {
          const firstColumn = columns[0];
          if (firstColumn) {
            handleAddCard(firstColumn.id, 'New Lead', '');
          }
        }}
        onExport={handleExport}
        onImport={handleImport}
        boardId={boardId}
      />

      <div className="overflow-x-auto">
        <div className="flex gap-4 p-6 min-h-[calc(100vh-88px)]">
          {columns.map((column) => (
            <ColumnComponent
              key={column.id}
              column={column}
              cards={filterCards(cardsByColumn[column.id] || [])}
              onAddCard={handleAddCard}
              onEditCard={setEditingCard}
              onDeleteCard={handleDeleteCard}
              onRenameColumn={handleRenameColumn}
              onDragStart={(cardId, columnId) => setDraggedCard({ cardId, columnId })}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
            />
          ))}
        </div>
      </div>

      {editingCard && (
        <>
          <CardEditor
            card={editingCard}
            onSave={handleUpdateCard}
            onClose={() => setEditingCard(null)}
            onDelete={() => handleDeleteCard(editingCard.id)}
          />
          <CommunicationLog cardId={editingCard.id} />
        </>
      )}
    </div>
  );
}

export default App;
