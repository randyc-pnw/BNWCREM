import { Search, Plus, Download, Upload, Share2 } from 'lucide-react';

interface TopBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedTag: string;
  onTagChange: (value: string) => void;
  selectedPriority: string;
  onPriorityChange: (value: string) => void;
  allTags: string[];
  onNewCard: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  boardId: string | null;
}

export function TopBar({
  searchTerm,
  onSearchChange,
  selectedTag,
  onTagChange,
  selectedPriority,
  onPriorityChange,
  allTags,
  onNewCard,
  onExport,
  onImport,
  boardId,
}: TopBarProps) {
  const handleShareBoard = async () => {
    if (!boardId) return;

    const url = `${window.location.origin}${window.location.pathname}?board=${boardId}`;

    try {
      await navigator.clipboard.writeText(url);
      alert('Board link copied! Share this link to access your CRM on any device.');
    } catch (error) {
      prompt('Copy this link to access your CRM on any device:', url);
    }
  };
  return (
    <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
      <div className="flex items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-4">
          <img
            src="https://res.cloudinary.com/dxava5bfr/image/upload/v1761581603/Screenshot_2025-10-27_075909_dlgdqw.jpg"
            alt="Logo"
            className="w-12 h-12 rounded-lg object-cover"
          />
          <h1 className="text-xl font-bold text-gray-900">CRM Board</h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onNewCard}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Card</span>
          </button>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent w-64"
            />
          </div>

          <select
            value={selectedTag}
            onChange={(e) => onTagChange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
          >
            <option value="">All tags</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>

          <select
            value={selectedPriority}
            onChange={(e) => onPriorityChange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
          >
            <option value="">Any priority</option>
            <option value="Urgent (same day)">Urgent (same day)</option>
            <option value="Important (within 24-48 hours)">Important (within 24-48 hours)</option>
            <option value="Low priority">Low priority</option>
          </select>

          <button
            onClick={handleShareBoard}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            title="Share board link"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">Share Board</span>
          </button>

          <button
            onClick={onExport}
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            title="Export data"
          >
            <Download className="w-4 h-4" />
          </button>

          <label className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" title="Import data">
            <Upload className="w-4 h-4" />
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onImport(file);
                  e.target.value = '';
                }
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
