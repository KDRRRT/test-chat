'use client';

import { Thread, Message } from '@/lib/types';
import { addMessage as saveMessage } from '@/lib/data';
import { useState, FormEvent, useEffect } from 'react';
import ExcelTable from '@/components/ExelTable'; 

interface ChatProps {
  thread: Thread;
  onSendMessage: (content: string) => void;
}




const TimeDisplay = ({ time }: { time: string }) => (
  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 my-2">
    <p className="font-semibold">Текущее время:</p>
    <p>{time} (Москва)</p>
  </div>
);

const ExcelSheetsList = ({ sheets }: { sheets: string[] }) => (
  <div className="bg-green-50 border border-green-200 rounded-lg p-3 my-2">
    <p className="font-semibold">Листы Excel:</p>
    <ul className="list-disc pl-5 mt-2">
      {sheets.map((sheet, idx) => (
        <li key={idx} className="py-1">
          {sheet}
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('open-sheet', { detail: sheet }))}
            className="ml-2 text-sm text-blue-600 hover:text-blue-800"
          >
            [открыть]
          </button>
        </li>
      ))}
    </ul>
  </div>
);

export default function Chat({ thread, onSendMessage }: ChatProps) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [excelModal, setExcelModal] = useState<{ 
    isOpen: boolean;
    data: any[][];
    sheet: string;
    range: string;
  }>({
    isOpen: false,
    data: [],
    sheet: '',
    range: '',
  });

  const [updateConfirmation, setUpdateConfirmation] = useState<{
    isOpen: boolean;
    sheet: string;
    cell: string;
    value: any;
    onConfirm: () => void;
  } | null>(null);
  
  
  const messages = thread.messages;

  
 

 
  useEffect(() => {
  const handleOpenSheet = async (event: CustomEvent) => {
    const sheet = event.detail;
    console.log('Открываем лист:', sheet);
    
   
    const demoData: Record<string, any[][]> = {
      'Сотрудники': [
        ['Имя', 'Email', 'Сумма', 'Формула'],
        ['Иван Иванов', 'ivan@example.com', 1000, '=C2*1.2'],
        ['Мария Петрова', 'maria@example.com', 2500, '=C3*1.2'],
        ['Алексей Сидоров', 'alex@example.com', 1800, '=C4*1.2'],
      ],
      'Товары': [
        ['Продукт', 'Количество', 'Цена', 'Итого'],
        ['Ноутбук', 5, 50000, '=B2*C2'],
        ['Монитор', 10, 15000, '=B3*C3'],
      ],
      'Финансы': [
        ['Месяц', 'Доход', 'Расход', 'Прибыль'],
        ['Январь', 500000, 300000, '=B2-C2'],
      ]
    };
    
    setExcelModal({
      isOpen: true,
      data: demoData[sheet] || demoData['Сотрудники'],
      sheet: sheet,
      range: 'A1:D10',
    });
  };

  window.addEventListener('open-sheet', handleOpenSheet as EventListener);
  
  return () => {
    window.removeEventListener('open-sheet', handleOpenSheet as EventListener);
  };
}, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!input.trim()) return;
    
    const userInput = input;
    setInput('');
    
    
    
    
    saveMessage(thread.id, { role: 'user', content: userInput });
    
    
    onSendMessage(userInput);
    
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userInput,
          threadId: thread.id,
        }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
     
      
      
      saveMessage(thread.id, { 
        role: 'assistant', 
        content: data.message || 'Ответ от ассистента',
        toolResponse: data.toolResponse,
      });
      
    } catch (error) {
      
      setError(error instanceof Error ? error.message : 'Ошибка');
    } finally {
      setIsLoading(false);
    }
  };

  
  const renderToolResult = (toolResponse: any) => {
    if (!toolResponse) return null;
    
    
    if (toolResponse.requiresConfirmation && toolResponse.action === 'update_excel') {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 my-2">
        <p className="font-semibold text-yellow-700 mb-2">⚠️ Требуется подтверждение</p>
        <p className="text-yellow-600">{toolResponse.message}</p>
        <div className="mt-3 flex gap-2">
          <button
            onClick={() => {
              
              const onConfirm = async () => {
                
                
                
                const updateMessage: Message = {
                  id: `update_${Date.now()}`,
                  role: 'assistant',
                  content: `✅ Ячейка ${toolResponse.sheet}!${toolResponse.cell} обновлена на "${toolResponse.value}"`,
                  threadId: thread.id,
                  toolResponse: {
                    type: 'excel_updated',
                    sheet: toolResponse.sheet,
                    cell: toolResponse.cell,
                    newValue: toolResponse.value,
                    success: true,
                  },
                };
                
                
                saveMessage(thread.id, {
                  role: 'assistant',
                  content: updateMessage.content,
                  toolResponse: updateMessage.toolResponse,
                });
              };
              
              onConfirm();
            }}
            className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded text-sm hover:bg-yellow-200"
          >
            Подтвердить
          </button>
          <button
            onClick={() => {
             
              saveMessage(thread.id, {
                role: 'assistant',
                content: '❌ Обновление отменено',
              });
            }}
            className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
          >
            Отмена
          </button>
        </div>
      </div>
    );
  }
    switch (toolResponse.tool || toolResponse.type) {
      case 'readExcel':
case 'excel_data':
  return (
    <div className="my-4">
      <ExcelTable
        data={Array.isArray(toolResponse.data) 
          ? toolResponse.data 
          : (toolResponse.data?.data || [])} 
        sheet={toolResponse.sheet || 'Sheet1'}
        range={toolResponse.range || 'A1:C4'}
        onCellSelect={(cell) => {
          const mention = `@${toolResponse.sheet || 'Sheet1'}!${cell}`;
          setInput(prev => prev + mention);
        }}
      />
    </div>
  );
      case 'showCurrentTime':
        return <TimeDisplay time={toolResponse.data?.time || new Date().toLocaleTimeString('ru-RU')} />;
        
      case 'listExcelSheets':
case 'sheet_list':
  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-4 my-2">
      <p className="font-semibold mb-2">📄 Листы Excel:</p>
      <ul className="list-disc pl-5">
        {(toolResponse.sheets || ['Сотрудники', 'Товары', 'Финансы']).map((sheet: string, idx: number) => (
          <li key={idx} className="py-1">
            {sheet}
            <button
              onClick={() => {
                
                const demoData: Record<string, any[][]> = {
                  'Сотрудники': [
                    ['Имя', 'Email', 'Сумма', 'Формула'],
                    ['Иван', 'ivan@test.com', 1000],
                    ['Мария', 'maria@test.com', 2500],
                  ],
                  'Товары': [
                    ['Продукт', 'Количество', 'Цена'],
                    ['Ноутбук', 5, 50000],
                    ['Монитор', 10, 15000],
                  ]
                };
                
                setExcelModal({
                  isOpen: true,
                  data: demoData[sheet] || demoData['Сотрудники'],
                  sheet: sheet,
                  range: 'A1:C10',
                });
              }}
              className="ml-2 text-sm text-blue-600 hover:text-blue-800"
            >
              [открыть]
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
        
      case 'readExcel':
      case 'excel_data':
        return (
          <div className="my-4">
            <ExcelTable
              data={toolResponse.data || [
                ['Имя', 'Email', 'Сумма'],
                ['Иван', 'ivan@test.com', 100],
                ['Мария', 'maria@test.com', 200],
                ['Алексей', 'alex@test.com', 150]
              ]}
              sheet={toolResponse.sheet || 'Sheet1'}
              range={toolResponse.range || 'A1:C4'}
              onCellSelect={(cell) => {
               
                const mention = `@${toolResponse.sheet || 'Sheet1'}!${cell}`;
                setInput(prev => prev + mention);
              }}
            />
            <button
              onClick={() => setExcelModal({
                isOpen: true,
                data: toolResponse.data || [],
                sheet: toolResponse.sheet || 'Sheet1',
                range: toolResponse.range || 'A1:C4',
              })}
              className="mt-2 text-sm text-blue-600 hover:text-blue-800"
            >
              Открыть в отдельном окне
            </button>
          </div>
        );
        
      case 'formula_explanation':
        return (
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 my-2">
            <p className="font-semibold mb-2">Формула в {toolResponse.cell || 'D2'}:</p>
            <p className="whitespace-pre-wrap">{toolResponse.explanation || 'Формула: =B2*1.2 (умножение на 1.2)'}</p>
          </div>
        );
        
      case 'excel_updated':
        return (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 my-2">
            <p className="font-semibold mb-2">Ячейка обновлена</p>
            <p className="text-sm">
              <span className="font-medium">{toolResponse.sheet || 'Sheet1'}!{toolResponse.cell || 'A1'}:</span>
              <br/>
              Старое значение: <span className="text-gray-600">{toolResponse.oldValue || 'пусто'}</span>
              <br/>
              Новое значение: <span className="text-green-700 font-medium">{toolResponse.newValue || ''}</span>
            </p>
          </div>
        );
        
      default:
        
        if (toolResponse.tool === 'listExcelSheets') {
          return <ExcelSheetsList sheets={['Sheet1', 'Данные', 'Отчет']} />;
        }
        if (toolResponse.tool === 'readExcel') {
          return (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 my-2">
              <p className="font-semibold">Данные Excel:</p>
              <p className="text-sm text-gray-600 mt-1">
                Лист: {toolResponse.data?.sheet || 'Sheet1'}, 
                Диапазон: {toolResponse.data?.range || 'A1:B3'}
              </p>
              <div className="mt-2 text-sm">
                <p>1. Иван | ivan@test.com | 100</p>
                <p>2. Мария | maria@test.com | 200</p>
                <p>3. Алексей | alex@test.com | 150</p>
              </div>
            </div>
          );
        }
        return null;
    }
  };


  const renderMessage = (message: Message, index: number) => {
    return (
      <div
        key={`${message.id}_${index}`} 
        className={`p-4 rounded-lg mb-2 ${message.role === 'user' 
          ? 'bg-blue-100 ml-auto max-w-[80%]' 
          : 'bg-gray-100 max-w-[80%]'}`}
      >
        <div className="font-semibold mb-2">
          {message.role === 'user' ? 'Вы' : 'Ассистент'}:
        </div>
        
        <div className="whitespace-pre-wrap mb-2">
          {message.content}
        </div>
        
        {message.toolResponse && renderToolResult(message.toolResponse)}
      </div>
    );
  };

  
  const ExcelModal = () => {
    if (!excelModal.isOpen) return null;
    
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
          <div className="p-4 border-b flex justify-between items-center">
            <h3 className="text-lg font-semibold">
              {excelModal.sheet} ({excelModal.range})
            </h3>
            <button
              onClick={() => setExcelModal({ ...excelModal, isOpen: false })}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕ Закрыть
            </button>
          </div>
          
          <div className="p-4 overflow-auto max-h-[calc(90vh-80px)]">
            <ExcelTable
              data={excelModal.data}
              sheet={excelModal.sheet}
              range={excelModal.range}
              onCellSelect={(cell) => {
                const mention = `@${excelModal.sheet}!${cell}`;
                setInput(prev => prev + mention);
                setExcelModal({ ...excelModal, isOpen: false });
              }}
            />
          </div>
          
          <div className="p-4 border-t bg-gray-50 text-sm text-gray-600">
            <p>Кликните по ячейке, чтобы вставить ссылку в чат</p>
            <p className="mt-1">Например: <code className="bg-gray-200 px-2 py-1 rounded">@{excelModal.sheet}!A1</code></p>
          </div>
        </div>
      </div>
    );
  };

  const UpdateConfirmationModal = () => {
    if (!updateConfirmation) return null;
    
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-yellow-700 mb-2">
              ⚠️ Подтверждение изменения
            </h3>
            <p className="text-gray-600 mb-2">
              {updateConfirmation.sheet}!{updateConfirmation.cell} → "{updateConfirmation.value}"
            </p>
            <p className="text-sm text-gray-500 mb-6">
              Это действие изменит исходный Excel файл.
            </p>
            
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  saveMessage(thread.id, {
                    role: 'assistant',
                    content: '❌ Обновление отменено',
                  });
                  setUpdateConfirmation(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Отмена
              </button>
              <button
                onClick={updateConfirmation.onConfirm}
                className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
              >
                Подтвердить
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <ExcelModal />
      <UpdateConfirmationModal />
      <div className="flex-1 flex flex-col p-4">
        <div className="border-b pb-2 mb-4">
          <h2 className="text-xl font-bold">{thread.title}</h2>
          <p className="text-sm text-gray-500">ID: {thread.id}</p>
          <p className="text-xs text-green-600">
            Сообщений в треде: {messages.length}
          </p>
        </div>

       
        <div className="flex-1 overflow-y-auto space-y-2 mb-4">
          {messages.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <p className="mb-2">Сообщений нет. Начните диалог!</p>
              <p className="text-sm">Попробуйте:</p>
              <p className="text-sm">• "Сколько времени?"</p>
              <p className="text-sm">• "Покажи листы Excel"</p>
              <p className="text-sm">• "Прочитай A1:B3"</p>
              <p className="text-sm">• "Объясни формулу в D2"</p>
            </div>
          ) : (
            
            messages.map((message, index) => renderMessage(message, index))
          )}
          
          {isLoading && (
            <div className="p-4 bg-gray-100 rounded-lg max-w-[80%]">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-300"></div>
              </div>
            </div>
          )}
          
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700">Ошибка: {error}</p>
            </div>
          )}
        </div>

        <form onSubmit={onSubmit} className="flex gap-2">
          <input
            className="flex-1 border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={input}
            placeholder="Введите сообщение... (попробуйте: @Sheet1!A1 для ссылки на ячейку)"
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            disabled={!input.trim() || isLoading}
          >
            {isLoading ? '...' : 'Отправить'}
          </button>
        </form>

        
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => setInput('Измени ячейку B3 на 5000')}
            className="px-3 py-2 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200"
          >
            Тест: обновить ячейку
          </button>
          
          <button
            onClick={() => setInput('Покажи данные из @Сотрудники!A1:C3')}
            className="px-3 py-2 bg-purple-100 text-purple-700 rounded text-sm hover:bg-purple-200"
          >
            Тест: меншен
          </button>
          <button
            onClick={() => setInput('Сколько времени?')}
            className="px-3 py-2 bg-gray-100 rounded text-sm hover:bg-gray-200"
          >
            Время
          </button>
          <button
            onClick={() => setInput('Покажи листы Excel')}
            className="px-3 py-2 bg-gray-100 rounded text-sm hover:bg-gray-200"
          >
            Листы Excel
          </button>
          <button
            onClick={() => setInput('Прочитай A1:C4')}
            className="px-3 py-2 bg-gray-100 rounded text-sm hover:bg-gray-200"
          >
            Чтение Excel
          </button>
          <button
            onClick={() => setInput('Объясни формулу в D2')}
            className="px-3 py-2 bg-gray-100 rounded text-sm hover:bg-gray-200"
          >
            Формула D2
          </button>
          <button
            onClick={() => {
              
              saveMessage(thread.id, {
                role: 'assistant',
                content: 'Тестовое сообщение!',
                toolResponse: { tool: 'showCurrentTime', data: { time: new Date().toLocaleTimeString() } }
              });
            }}
            className="px-3 py-2 bg-green-500 text-white rounded text-sm"
          >
            Тест: сообщение
          </button>
          
          
        </div>
        
       
      </div>
    </>
  );
}