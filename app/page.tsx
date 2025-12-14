'use client';

import { useState, useEffect } from 'react';
import ThreadList from '@/components/ThreadList';
import Chat from '@/components/Chat';
import ConfirmationDialog from '@/components/ConfirmationDialog'; 
import { Thread } from '@/lib/types';
import { getThreads, addThread, deleteThread, setUpdateCallback } from '@/lib/data';

export default function HomePage() {
  const [threads, setThreads] = useState<Thread[]>(getThreads());
  const [activeThreadId, setActiveThreadId] = useState<string>(threads[0]?.id || '');
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    threadId: string;
    threadTitle: string;
  }>({
    isOpen: false,
    threadId: '',
    threadTitle: '',
  });
  
  const activeThread = threads.find(t => t.id === activeThreadId);

 
  useEffect(() => {
    const handleDataUpdate = () => {
      const updatedThreads = getThreads();
      setThreads([...updatedThreads]);
      

      if (!updatedThreads.find(t => t.id === activeThreadId)) {
        setActiveThreadId(updatedThreads[0]?.id || '');
      }
    };
    
    setUpdateCallback(handleDataUpdate);
    return () => setUpdateCallback(null);
  }, [activeThreadId]);

  const handleCreateThread = () => {
    const title = prompt('Название треда:') || `Беседа ${threads.length + 1}`;
    const newThread = addThread(title);
    setActiveThreadId(newThread.id);
  };

  const handleDeleteThread = (threadId: string, threadTitle: string) => {
    setDeleteConfirmation({
      isOpen: true,
      threadId,
      threadTitle,
    });
  };

  const confirmDelete = () => {
    const success = deleteThread(deleteConfirmation.threadId);
    if (success) {
     
    }
    setDeleteConfirmation({ isOpen: false, threadId: '', threadTitle: '' });
  };

  const handleSendMessage = async (content: string) => {
    if (!activeThreadId) return;
    
   
  };

  return (
    <>
     
      <ConfirmationDialog
        isOpen={deleteConfirmation.isOpen}
        title="Удаление треда"
        message={`Вы уверены, что хотите удалить тред "${deleteConfirmation.threadTitle}"? Все сообщения будут утеряны.`}
        danger={true}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirmation({ isOpen: false, threadId: '', threadTitle: '' })}
      />

      <div className="flex h-screen bg-gray-50">
       
        <div className="w-64 border-r bg-white overflow-y-auto">
          <ThreadList
            threads={threads.map(t => ({ ...t, isActive: t.id === activeThreadId }))}
            activeThreadId={activeThreadId}
            onSelectThread={setActiveThreadId}
            onCreateThread={handleCreateThread}
            onDeleteThread={handleDeleteThread} 
          />
        </div>

       
        <div className="flex-1 flex flex-col">
          {activeThread ? (
            <Chat
              key={activeThreadId}
              thread={activeThread}
              onSendMessage={handleSendMessage}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <p className="text-gray-500 mb-4">Выберите или создайте тред</p>
                <button
                  onClick={handleCreateThread}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                >
                  Создать тред
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
