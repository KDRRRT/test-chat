import { NextRequest, NextResponse } from 'next/server';

const DEMO_SHEETS = ['Сотрудники', 'Товары', 'Финансы'];

const DEMO_DATA: Record<string, any[][]> = {
  'Сотрудники': [
    ['Имя', 'Email', 'Сумма', 'Формула'],
    ['Иван Иванов', 'ivan@example.com', 1000, '=C2*1.2'],
    ['Мария Петрова', 'maria@example.com', 2500, '=C3*1.2'],
    ['Алексей Сидоров', 'alex@example.com', 1800, '=C4*1.2'],
    ['Ольга Николаева', 'olga@example.com', 3200, '=C5*1.2'],
    ['Сумма', '', '=SUM(C2:C5)', '=D6/4'],
  ],
  'Товары': [
    ['Продукт', 'Количество', 'Цена', 'Итого'],
    ['Ноутбук', 5, 50000, '=B2*C2'],
    ['Монитор', 10, 15000, '=B3*C3'],
    ['Клавиатура', 15, 3000, '=B4*C4'],
    ['Мышь', 20, 1500, '=B5*C5'],
  ],
  'Финансы': [
    ['Месяц', 'Доход', 'Расход', 'Прибыль'],
    ['Январь', 500000, 300000, '=B2-C2'],
    ['Февраль', 550000, 320000, '=B3-C3'],
    ['Март', 600000, 350000, '=B4-C4'],
  ]
};

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const action = searchParams.get('action');
    
    

    
    if (action === 'sheets') {
      return NextResponse.json({ 
        success: true,
        sheets: DEMO_SHEETS,
        count: DEMO_SHEETS.length,
       
      });
    }
    
    if (action === 'read') {
      const sheet = searchParams.get('sheet') || 'Сотрудники';
      const range = searchParams.get('range') || 'A1:D10';
      
     
      
      const data = DEMO_DATA[sheet] || DEMO_DATA['Сотрудники'];
      
      return NextResponse.json({
        success: true,
        sheet,
        range,
        data,
        totalRows: data.length,
        totalCols: data[0]?.length || 0,
      });
    }
    
   
    return NextResponse.json({
      success: true,
      message: 'Excel API (демо)',
      available_actions: ['sheets', 'read'],
      sheets: DEMO_SHEETS,
      example: '/api/excel?action=read&sheet=Сотрудники&range=A1:D5',
    });
    
  } catch (error: any) {
   
    

    return NextResponse.json({
      success: false,
      error: error.message,
      message: 'Демо-данные (fallback)',
      sheets: DEMO_SHEETS,
      data: DEMO_DATA['Сотрудники'],
    }, { status: 200 }); 
  }
}

export async function POST(request: NextRequest) {
  return NextResponse.json({
    success: true,
    message: 'Демо-режим: запись отключена',
    
  });
}