import React, { useState } from 'react';
import { DndContext } from '@dnd-kit/core';

// Import our new components and utilities
import DraggableShift from './components/DraggableShift';
import DroppableCell from './components/DroppableCell';
import ShiftModal from './components/ShiftModal';
import { shiftDictionary, balanceToMinutes, minutesToBalance, getShiftStyle } from './utils/timeHelpers';

import './App.css'; // Keep your styles here

export default function App() {
  const dates = [
    { day: 'SAM', date: '01/02' }, { day: 'DIM', date: '02/02' },
    { day: 'LUN', date: '03/02' }, { day: 'MAR', date: '04/02' },
    { day: 'MER', date: '05/02' }, { day: 'JEU', date: '06/02' },
    { day: 'VEN', date: '07/02' },
  ];

  const [nurses, setNurses] = useState([
    { id: 1, name: 'Villedieu Alice', contract: '100%', balance: '+10h02', schedule: ['R.H.', 'R.H.', 'JSDC*', 'R.C.', 'URG9', 'R.C.', 'R.H.'] },
    { id: 2, name: 'Albert Marion', contract: '80%', balance: '+14h35', schedule: ['JSDC*', 'JSDC*', 'RCS', 'R.H.', 'R.C.', 'R.C.', 'Rtp'] }
  ]);

  const [editingCell, setEditingCell] = useState(null);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return; 

    const [_, fromNurseId, fromDayIndex] = active.id.split('-');
    const [__, toNurseId, toDayIndex] = over.id.split('-');

    if (fromDayIndex !== toDayIndex) {
        alert("Échange permis uniquement sur le même jour.");
        return;
    }

    setNurses((prev) => {
      const newNurses = JSON.parse(JSON.stringify(prev));
      const nA = newNurses.findIndex(n => n.id === parseInt(fromNurseId));
      const nB = newNurses.findIndex(n => n.id === parseInt(toNurseId));

      const shiftA = newNurses[nA].schedule[fromDayIndex];
      const shiftB = newNurses[nB].schedule[toDayIndex];

      const netChangeA = (shiftDictionary[shiftB] || 0) - (shiftDictionary[shiftA] || 0); 
      const netChangeB = (shiftDictionary[shiftA] || 0) - (shiftDictionary[shiftB] || 0);

      newNurses[nA].balance = minutesToBalance(balanceToMinutes(newNurses[nA].balance) + netChangeA);
      newNurses[nB].balance = minutesToBalance(balanceToMinutes(newNurses[nB].balance) + netChangeB);

      newNurses[nA].schedule[fromDayIndex] = shiftB;
      newNurses[nB].schedule[toDayIndex] = shiftA;

      return newNurses;
    });
  };

  const handleShiftSelect = (nurseId, dayIndex, newShiftCode) => {
    setNurses((prev) => {
      const newNurses = JSON.parse(JSON.stringify(prev));
      const nIndex = newNurses.findIndex(n => n.id === nurseId);
      
      const oldShiftCode = newNurses[nIndex].schedule[dayIndex];
      const durationOld = shiftDictionary[oldShiftCode] || 0;
      const durationNew = shiftDictionary[newShiftCode] || 0;
      
      const netChange = durationNew - durationOld;
      
      newNurses[nIndex].balance = minutesToBalance(balanceToMinutes(newNurses[nIndex].balance) + netChange);
      newNurses[nIndex].schedule[dayIndex] = newShiftCode;

      return newNurses;
    });
    
    setEditingCell(null);
  };

  return (
    <div className="app-container">
      <h1>Planning des Sages-Femmes</h1>
      
      <div className="table-wrapper">
        <DndContext onDragEnd={handleDragEnd}>
          <table className="planning-table">
            <thead>
              <tr>
                <th className="sticky-corner">Sage Femme</th>
                {dates.map((d, index) => (
                  <th key={index} className="sticky-header date-cell">
                    <div>{d.day}</div>
                    <div className="date-number">{d.date}</div>
                  </th>
                ))}
                <th className="sticky-header balance-header">Cumul D/C</th>
              </tr>
            </thead>
            <tbody>
              {nurses.map((nurse) => (
                <tr key={nurse.id}>
                  <td className="sticky-col nurse-info">
                    <strong>{nurse.name}</strong>
                    <span className="contract-badge">{nurse.contract}</span>
                  </td>

                  {nurse.schedule.map((shift, dayIndex) => {
                    const cellId = `cell-${nurse.id}-${dayIndex}`;
                    const shiftId = `shift-${nurse.id}-${dayIndex}`;

                    return (
                      <DroppableCell 
                        key={cellId} 
                        id={cellId} 
                        onClick={() => setEditingCell({ nurseId: nurse.id, dayIndex })}
                      >
                        {shift && shift.trim() !== "" ? (
                          <DraggableShift id={shiftId} shiftCode={shift} shiftStyle={getShiftStyle(shift)} />
                        ) : (
                          <div className="text-gray-300 text-xs">+</div>
                        )}
                      </DroppableCell>
                    );
                  })}

                  <td className="balance-cell">
                    <span className={nurse.balance.startsWith('+') ? 'balance-positive' : 'balance-negative'}>
                      {nurse.balance}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </DndContext>
      </div>

      {/* The clean imported Modal component */}
      <ShiftModal 
        editingCell={editingCell} 
        onClose={() => setEditingCell(null)} 
        onSelect={handleShiftSelect} 
      />

    </div>
  );
}