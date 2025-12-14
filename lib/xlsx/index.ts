import * as XLSX from 'xlsx';
import path from 'path';



const EXCEL_PATH = path.join(process.cwd(), 'public', 'example.xlsx');


function initExcelFile() {

  const demoData = [
    ['Имя', 'Email', 'Сумма', 'Формула'],
    ['Иван Иванов', 'ivan@example.com', 1000, '=C2*1.2'],
    ['Мария Петрова', 'maria@example.com', 2500, '=C3*1.2'],
    ['Алексей Сидоров', 'alex@example.com', 1800, '=C4*1.2'],
    ['Ольга Николаева', 'olga@example.com', 3200, '=C5*1.2'],
    ['Сумма', '', '=SUM(C2:C5)', '=D6/4'],
  ];
  
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet(demoData);
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Сотрудники');
  
  const sheet2Data = [
    ['Продукт', 'Количество', 'Цена', 'Итого'],
    ['Ноутбук', 5, 50000, '=B2*C2'],
    ['Монитор', 10, 15000, '=B3*C3'],
    ['Клавиатура', 15, 3000, '=B4*C4'],
  ];
  const worksheet2 = XLSX.utils.aoa_to_sheet(sheet2Data);
  XLSX.utils.book_append_sheet(workbook, worksheet2, 'Товары');
  
  return workbook;
}


export const excelService = {
  getSheets(): string[] {
    const workbook = initExcelFile();
    return workbook.SheetNames;
  },
  
  readRange(sheet: string, range: string): any[][] {
    const workbook = initExcelFile();
    const worksheet = workbook.Sheets[sheet];
    
    if (!worksheet) {
      throw new Error(`Лист "${sheet}" не найден. Доступные: ${workbook.SheetNames.join(', ')}`);
    }
    

    const allData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
    
    
    return allData;
  },
  
  explainFormula(sheet: string, cell: string): string {
    const workbook = initExcelFile();
    const worksheet = workbook.Sheets[sheet];
    
    if (!worksheet) {
      return `Лист "${sheet}" не найден`;
    }
    

    const formulas: Record<string, string> = {
      'D2': '=C2*1.2 — умножает сумму (1000) на 1.2, добавляя 20% НДС',
      'D3': '=C3*1.2 — умножает сумму (2500) на 1.2, добавляя 20% НДС',
      'D4': '=C4*1.2 — умножает сумму (1800) на 1.2, добавляя 20% НДС',
      'D5': '=C5*1.2 — умножает сумму (3200) на 1.2, добавляя 20% НДС',
      'C6': '=SUM(C2:C5) — суммирует все значения в столбце C',
      'D6': '=D6/4 — среднее значение с НДС',
    };
    
    return formulas[cell] || `Ячейка ${cell} содержит данные таблицы`;
  },
  
  updateCell(sheet: string, cell: string, value: any): { oldValue: any; newValue: any } {
    
    
    return { 
      oldValue: 'демо-значение', 
      newValue: value 
    };
  }
};