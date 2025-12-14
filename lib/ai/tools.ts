import { tool } from 'ai';
import { z } from 'zod';
import { excelService } from '@/lib/xlsx';


export const readExcelTool = tool({
  description: 'Прочитать данные из Excel таблицы',
  parameters: z.object({
    sheet: z.string().describe('Название листа'),
    range: z.string().describe('Диапазон ячеек (например: A1:C5)'),
  }),
  execute: async ({ sheet, range }) => {
    try {
      const data = excelService.readRange(sheet, range);
      
      return {
        success: true,
        type: 'excel_data',
        sheet,
        range,
        data,
        totalRows: data.length,
        totalCols: data[0]?.length || 0,
        message: `Данные из ${sheet}!${range} (${data.length} строк)`,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        message: `Ошибка чтения Excel: ${error.message}`,
      };
    }
  },
});

export const updateExcelTool = tool({
  description: 'ИЗМЕНИТЬ ячейку в Excel таблице (требует подтверждения)',
  parameters: z.object({
    sheet: z.string().describe('Название листа'),
    cell: z.string().describe('Адрес ячейки (например: B3)'),
    value: z.any().describe('Новое значение'),
    confirm: z.boolean().default(false).describe('Подтверждение изменения'),
  }),
  execute: async ({ sheet, cell, value, confirm }) => {
    if (!confirm) {

      return {
        requiresConfirmation: true,
        action: 'update_excel',
        sheet,
        cell,
        value,
        message: `Вы уверены, что хотите изменить ячейку ${sheet}!${cell} на "${value}"?`,
        danger: true,
        warning: 'Это изменение сохранится в файле Excel!',
      };
    }
    
    try {
      const result = excelService.updateCell(sheet, cell, value);
      
      return {
        success: true,
        type: 'excel_updated',
        sheet,
        cell,
        oldValue: result.oldValue,
        newValue: result.newValue,
        message: `Ячейка ${sheet}!${cell} обновлена\nСтарое значение: ${result.oldValue || 'пусто'}\nНовое: ${value}`,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        message: `Ошибка записи: ${error.message}`,
      };
    }
  },
});

export const listSheetsTool = tool({
  description: 'Показать все листы в Excel файле',
  parameters: z.object({}),
  execute: async () => {
    try {
      const sheets = excelService.getSheets();
      
      return {
        success: true,
        type: 'sheet_list',
        sheets,
        count: sheets.length,
        message: `Листы в файле:\n${sheets.map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        message: 'Не удалось получить список листов',
      };
    }
  },
});

export const explainFormulaTool = tool({
  description: 'Объяснить формулу в ячейке Excel',
  parameters: z.object({
    sheet: z.string().describe('Название листа'),
    cell: z.string().describe('Адрес ячейки с формулой'),
  }),
  execute: async ({ sheet, cell }) => {
    try {
      const explanation = excelService.explainFormula(sheet, cell);
      
      return {
        success: true,
        type: 'formula_explanation',
        sheet,
        cell,
        explanation,
        message: `${explanation}`,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        message: `Не удалось проанализировать ячейку ${cell}`,
      };
    }
  },
});


export const tools = {
  readExcel: readExcelTool,
  updateExcel: updateExcelTool,
  listSheets: listSheetsTool,
  explainFormula: explainFormulaTool,

};