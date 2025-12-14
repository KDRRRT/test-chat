

interface ThreadListProps {
  threads: Array<Thread & { isActive: boolean }>;
  activeThreadId: string;
  onSelectThread: (id: string) => void;
  onCreateThread: () => void;
  onDeleteThread: (id: string, title: string) => void; 
}

export default function ThreadList({
  threads,
  activeThreadId,
  onSelectThread,
  onCreateThread,
  onDeleteThread,
}: ThreadListProps) {
  return (
    <div className="p-4">
      <button
        onClick={onCreateThread}
        className="w-full bg-green-600 text-white py-2 rounded-lg mb-4 hover:bg-green-700 transition"
      >
        + Новый тред
      </button>
      
      <div className="space-y-2">
        {threads.map(thread => (
          <div
            key={thread.id}
            className={`group relative rounded-lg transition ${thread.isActive 
              ? 'bg-blue-50 border border-blue-200' 
              : 'hover:bg-gray-50 border border-transparent'}`}
          >
            
            <button
              onClick={() => onDeleteThread(thread.id, thread.title)}
              className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity
                       text-gray-400 hover:text-red-600 p-1 rounded"
              title="Удалить тред"
            >
              🗑️
            </button>
            
            
            <button
              onClick={() => onSelectThread(thread.id)}
              className="w-full text-left p-3"
            >
              <div className="font-medium truncate pr-8">{thread.title}</div>
              <div className="text-sm text-gray-500">
                {thread.messages.length} сообщ.
              </div>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}