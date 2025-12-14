'use client';

import { useState } from 'react';

interface ExcelTableProps {
  data: any[][];
  sheet: string;
  range: string;
  editable?: boolean;
  onCellSelect?: (cell: string) => void;
}

export default function ExcelTable({ 
  data, 
  sheet, 
  range, 
  editable = false,
  onCellSelect 
}: ExcelTableProps) {
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  
  if (!data || data.length === 0) {
    return (
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-yellow-700">Нет данных для отображения</p>
      </div>
    );
  }
  
 
  const colToLetter = (col: number): string => {
    let letter = '';
    while (col >= 0) {
      letter = String.fromCharCode(65 + (col % 26)) + letter;
      col = Math.floor(col / 26) - 1;
    }
    return letter;
  };
  
 
  const handleCellClick = (rowIndex: number, colIndex: number) => {
    if (!onCellSelect) return;
    
    const cellAddress = `${colToLetter(colIndex)}${rowIndex + 1}`;
    onCellSelect(cellAddress);
    
   
    const cellKey = `${rowIndex}-${colIndex}`;
    const newSelected = new Set(selectedCells);
    
    if (newSelected.has(cellKey)) {
      newSelected.delete(cellKey);
    } else {
      newSelected.add(cellKey);
    }
    
    setSelectedCells(newSelected);
  };
  
  const headers = data[0] || [];
  const rows = data.slice(1);
  
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      
      <div className="bg-gray-50 px-4 py-3 border-b">
        <div className="flex justify-between items-center">
          <div>
            <span className="font-semibold">📊 {sheet}</span>
            <span className="ml-2 text-sm text-gray-600">{range}</span>
          </div>
          <div className="text-xs text-gray-500">
            {data.length} строк × {data[0]?.length || 0} колонок
          </div>
        </div>
      </div>
      
     
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
        
          <thead className="bg-gray-100">
            <tr>
              <th className="w-12 px-3 py-2 text-left text-xs font-medium text-gray-500">
                #
              </th>
              {headers.map((header, colIndex) => (
                <th 
                  key={colIndex}
                  className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase"
                >
                  <div className="flex items-center">
                    <span>{colToLetter(colIndex)}</span>
                    <span className="ml-2 text-gray-400">|</span>
                    <span className="ml-2 font-normal">{header || `Колонка ${colIndex + 1}`}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          
         
          <tbody className="bg-white divide-y divide-gray-100">
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-gray-50">
                
                <td className="px-3 py-2 text-xs text-gray-500 bg-gray-50">
                  {rowIndex + 1}
                </td>
                
                
                {row.map((cell, colIndex) => {
                  const cellKey = `${rowIndex}-${colIndex}`;
                  const isSelected = selectedCells.has(cellKey);
                  const cellAddress = `${colToLetter(colIndex)}${rowIndex + 1}`;
                  
                  return (
                    <td
                      key={colIndex}
                      onClick={() => handleCellClick(rowIndex, colIndex)}
                      className={`px-3 py-2 text-sm border border-gray-100 cursor-pointer transition
                        ${isSelected ? 'bg-blue-50 border-blue-300' : 'hover:bg-gray-50'}
                        ${typeof cell === 'number' ? 'font-mono text-right' : ''}
                      `}
                      title={`${cellAddress}: ${cell}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={cell === null || cell === '' ? 'text-gray-300 italic' : ''}>
                          {cell === null || cell === '' ? '—' : String(cell)}
                        </span>
                        {isSelected && (
                          <span className="text-xs text-blue-600 ml-2">✓</span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
     
      <div className="bg-gray-50 px-4 py-2 text-xs text-gray-500 border-t">
        <div className="flex justify-between">
          <span>
            {selectedCells.size > 0 
              ? `Выделено ячеек: ${selectedCells.size}` 
              : 'Кликните по ячейке для выделения'}
          </span>
          <span className="text-blue-600">
            {onCellSelect ? '↗ Можно вставить ссылку в чат' : ''}
          </span>
        </div>
      </div>
    </div>
  );
}