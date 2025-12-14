import { Message, Thread } from './types';

const threads: Thread[] = [
  {
    id: '1',
    title: 'Первая беседа',
    messages: [
      { id: 'm1', role: 'user', content: 'Привет!', threadId: '1' },
      { id: 'm2', role: 'assistant', content: 'Здравствуйте! Чем могу помочь?', threadId: '1' },
    ],
  },
  {
    id: '2',
    title: 'Вторая беседа',
    messages: [
      { id: 'm3', role: 'assistant', content: 'Здравствуйте! Чем могу помочь?', threadId: '2' },
    ],
  },
];

let updateCallback: (() => void) | null = null;

export const setUpdateCallback = (callback: () => void) => {
 
  updateCallback = callback;
};

export const getThreads = (): Thread[] => threads;
export const getThread = (id: string): Thread | undefined => threads.find(t => t.id === id);

export const addThread = (title: string): Thread => {
  const newThread: Thread = { 
    id: `thread_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    title, 
    messages: [] 
  };
  threads.push(newThread);
  
  

  if (updateCallback) {
   
    updateCallback();
  }
  
  return newThread;
};

export const addMessage = (threadId: string, message: Omit<Message, 'id' | 'threadId'>) => {
  const thread = threads.find(t => t.id === threadId);
  if (!thread) {
   
    return;
  }
  

  const newMessage: Message = {
    ...message,
    id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    threadId,
  };
  
 
  const duplicate = thread.messages.find(m => 
    m.content === newMessage.content && 
    m.role === newMessage.role &&
    Math.abs(Date.now() - parseInt(m.id.split('_')[1])) < 1000
  );
  
  if (duplicate) {
    
    return;
  }
  
  thread.messages.push(newMessage);
 
  
  if (updateCallback) {
  
    updateCallback();
  }
};
export const deleteThread = (threadId: string): boolean => {
  const threadIndex = threads.findIndex(t => t.id === threadId);
  
  if (threadIndex === -1) {
    
    return false;
  }
  

  threads.splice(threadIndex, 1);
 
  
 
  if (updateCallback) {
    updateCallback();
  }
  
  return true;
};