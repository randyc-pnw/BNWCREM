import { useState, useEffect } from 'react';
import { MessageSquare, Trash2 } from 'lucide-react';
import { CommunicationLog as CommLog } from '../lib/types';
import { getCommunicationLogs, createCommunicationLog, deleteCommunicationLog } from '../lib/services';

interface CommunicationLogProps {
  cardId: string | null;
}

const AUTHORS = [
  'Chris (Owner)',
  'Laura (Operations)',
  'Team: Contractor 1',
  'Team: Contractor 2',
];

export function CommunicationLog({ cardId }: CommunicationLogProps) {
  const [logs, setLogs] = useState<CommLog[]>([]);
  const [author, setAuthor] = useState(AUTHORS[0]);
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (cardId) {
      loadLogs();
    } else {
      setLogs([]);
    }
  }, [cardId]);

  const loadLogs = async () => {
    if (!cardId) return;
    try {
      const data = await getCommunicationLogs(cardId);
      setLogs(data);
    } catch (error) {
      console.error('Failed to load logs:', error);
    }
  };

  const handleAddLog = async () => {
    if (!cardId || !content.trim()) return;

    setIsLoading(true);
    try {
      await createCommunicationLog({
        card_id: cardId,
        author,
        content: content.trim(),
      });
      setContent('');
      await loadLogs();
    } catch (error) {
      console.error('Failed to add log:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteLog = async (logId: string) => {
    try {
      await deleteCommunicationLog(logId);
      await loadLogs();
    } catch (error) {
      console.error('Failed to delete log:', error);
    }
  };

  if (!cardId) return null;

  return (
    <div className="mx-6 mb-6 bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 p-4 border-b border-gray-200">
        <select
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
        >
          {AUTHORS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Add a communication note..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent resize-none"
          rows={2}
        />

        <button
          onClick={handleAddLog}
          disabled={isLoading || !content.trim()}
          className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Add Entry
        </button>
      </div>

      <div className="max-h-80 overflow-y-auto">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-gray-500">
            <MessageSquare className="w-8 h-8 mb-2 opacity-50" />
            <p className="text-sm">No communication logs yet</p>
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="flex items-start gap-3 p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-sm text-gray-900">
                    {log.author}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm text-gray-700">{log.content}</p>
              </div>
              <button
                onClick={() => handleDeleteLog(log.id)}
                className="p-1 hover:bg-gray-200 rounded transition-colors"
              >
                <Trash2 className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
