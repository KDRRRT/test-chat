export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  threadId: string;
};

export type Thread = {
  id: string;
  title: string;
  messages: Message[];
};

export type ChatThread = Thread & {
  isActive: boolean;
};