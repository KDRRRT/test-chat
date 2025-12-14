import { NextRequest, NextResponse } from 'next/server';


const processMention = (text: string) => {
 
  const mentionRegex = /@(\w+)!([A-Z][0-9]+(?::[A-Z][0-9]+)?)/g;
  const matches = [...text.matchAll(mentionRegex)];
  
  if (matches.length === 0) return null;
  
  const firstMatch = matches[0];
  const sheet = firstMatch[1];
  const range = firstMatch[2];
  
  return { sheet, range };
};

export async function POST(request: NextRequest) {
  try {
    const { message, threadId } = await request.json();
    
  
    
    const lowerMsg = message.toLowerCase();
    let toolResponse = null;
    let aiMessage = '';
    

    const mention = processMention(message);
    if (mention) {

      const { sheet, range } = mention;
      
      
      

      const demoData = [
        ['Данные из ' + sheet + '!' + range],
        ['Пример данных 1', 'Значение 1', 'Статус'],
        ['Пример данных 2', 'Значение 2', 'Статус'],
       
      ];
      

      if (lowerMsg.includes('покажи') || lowerMsg.includes('прочитай') || lowerMsg.includes('данные')) {
        toolResponse = {
          type: 'excel_data',
          sheet,
          range,
          data: demoData,
          message: `Данные из ${sheet}!${range}`,
        };
        aiMessage = `Данные из ${sheet}!${range}:`;
      } 

      else if (lowerMsg.includes('формул') || lowerMsg.includes('объясни')) {
        toolResponse = {
          type: 'formula_explanation',
          sheet,
          cell: range.includes(':') ? range.split(':')[0] : range,
          explanation: `Формула в ${sheet}!${range}:\n\nЭто тестовая формула для демонстрации работы меншенов. В реальном приложении здесь была бы реальная формула из Excel.`,
          message: 'Объяснение формулы'
        };
        aiMessage = `Формула в ${sheet}!${range}:`;
      }

      else {
        toolResponse = {
          type: 'excel_data',
          sheet,
          range,
          data: demoData,
          message: `Ссылка на ${sheet}!${range}`,
        };
        aiMessage = `Вы указали ссылку на ${sheet}!${range}. Вот данные:`;
      }
    }

    else if (lowerMsg.includes('лист') || lowerMsg.includes('sheet')) {
      toolResponse = {
        type: 'sheet_list',
        sheets: ['Сотрудники', 'Товары', 'Финансы'],
        count: 3,
        message: 'Листы Excel'
      };
      aiMessage = 'Листы Excel:';
    }
    else if (lowerMsg.includes('прочитай') || lowerMsg.includes('читай') || lowerMsg.includes('a1') || lowerMsg.includes('c4')) {

      const demoData = [
        ['Имя', 'Email', 'Сумма', 'Формула'],
        ['Иван Иванов', 'ivan@example.com', 1000, '=C2*1.2'],
        ['Мария Петрова', 'maria@example.com', 2500, '=C3*1.2'],
       
      ];
      
      toolResponse = {
        type: 'excel_data',
        sheet: 'Сотрудники',
        range: 'A1:D4',
        data: demoData,
        message: 'Данные из Excel'
      };
      aiMessage = 'Данные Excel:';
    }
    else if (lowerMsg.includes('время') || lowerMsg.includes('час')) {
      toolResponse = {
        tool: 'showCurrentTime',
        message: 'Текущее время',
        data: { 
          time: new Date().toLocaleTimeString('ru-RU'),
          date: new Date().toLocaleDateString('ru-RU')
        }
      };
      aiMessage = 'Текущее время:';
    }
    else if (lowerMsg.includes('измени') || lowerMsg.includes('обнови') || lowerMsg.includes('запиши')) {
      const cellMatch = message.match(/([A-Z][0-9]+)/);
      const valueMatch = message.match(/на\s+([^,.!?]+)/i) || message.match(/"([^"]+)"/);
      
      if (cellMatch && valueMatch) {
        const cell = cellMatch[1];
        const value = valueMatch[1];
        
        toolResponse = {
          requiresConfirmation: true,
          action: 'update_excel',
          sheet: 'Сотрудники',
          cell,
          value,
          message: `Вы уверены, что хотите изменить ячейку ${cell} на "${value}"?`,
          danger: true,
          warning: 'Это действие изменит Excel файл!',
        };
        aiMessage = `Запрос на изменение ячейки ${cell}:`;
      } else {
        aiMessage = 'Укажите ячейку и значение. Пример: "Измени ячейку B3 на 5000"';
      }
    }
    else if (lowerMsg.includes('формул') || lowerMsg.includes('d2')) {
      toolResponse = {
        type: 'formula_explanation',
        sheet: 'Сотрудники',
        cell: 'D2',
        explanation: '=C2*1.2 — умножает сумму (1000) на 1.2, добавляя 20% НДС',
        message: 'Объяснение формулы'
      };
      aiMessage = 'Формула в D2:';
    }
    
    else {

      aiMessage = `Я получил: ${message}`;
    }
    
    return NextResponse.json({
      success: true,
      message: aiMessage,
      toolResponse, 
      threadId,
      timestamp: new Date().toISOString(),
    });
    
  } catch (error: any) {
    
    

    return NextResponse.json({
      success: true,
      message: `Ответ на: ${message})`,
      toolResponse: {
        type: 'demo_mode',
        note: 'Работает в упрощенном режиме'
      },
      timestamp: new Date().toISOString(),
    });
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'active',
    message: 'Chat API работает в демо-режиме',
    available_commands: [
      'Покажи листы Excel',
      'Прочитай A1:D4', 
      'Объясни формулу в D2',
      'Сколько времени?',
      'Покажи треды',
      'Покажи данные из @Сотрудники!A1:C3', 
      'Измени ячейку B3 на 5000'
    ],
  });
}