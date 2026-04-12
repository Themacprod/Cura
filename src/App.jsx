import React, { useState } from 'react';
import { DndContext, useDraggable, useDroppable } from '@dnd-kit/core';
import './App.css';

// --- 1. Shift Dictionary (Minutes) & Time Helpers ---
const shiftDictionary = {
  "URG8": 330, "URG9": 330, "ART8": 450, "BBMAT": 450, "CS8": 450, "CS8*": 450,
  "JSDN": 720, "JSDC*": 732, "NSDN": 720, "NSDC*": 732, "GHR": 480, "CCS": 570,
  "CADG": 702, "POSTN": 450, "GYN830": 450, "ETP": 450, "RECHO": 450, "ORTH": 450,
  "R.H.": 0, "R.C.": 0, "Rtp": 0, "RCS": 0, "A": 0, "F.C.": 0
};

// Extracted from your legend - used for the modal grid
const availableShifts = Object.keys(shiftDictionary);

const balanceToMinutes = (balanceStr) => {
  const isNegative = balanceStr.startsWith('-');
  const cleanStr = balanceStr.replace('+', '').replace('-', '');
  const [hours, minutes] = cleanStr.split('h').map(Number);
  return isNegative ? -((hours * 60) + (minutes || 0)) : ((hours * 60) + (minutes || 0));
};

const minutesToBalance = (totalMins) => {
  const isNegative = totalMins < 0;
  const absMins = Math.abs(totalMins);
  const hours = Math.floor(absMins / 60);
  const minutes = absMins % 60;
  return `${isNegative ? '-' : '+'}${hours}h${minutes.toString().padStart(2, '0')}`;
};

// --- 2. Sub-Components for Drag & Drop ---
function DraggableShift({ id, shiftCode, shiftStyle }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });
  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 50, cursor: 'grabbing'
  } : { cursor: 'grab' };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes} className={`shift-badge ${shiftStyle}`}>
      {shiftCode}
    </div>
  );
}

function DroppableCell({ id, onClick, children }) {
  const { isOver, setNodeRef } = useDroppable({ id });
  const style = { backgroundColor: isOver ? '#f0fdf4' : undefined, transition: 'background-color 0.2s ease' };

  return (
    <td ref={setNodeRef} style={style} className="shift-cell" onClick={onClick}>
      {children}
    </td>
  );
}

// --- 3. Main Application ---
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

  // Tracks which cell's modal is currently open
  const [editingCell, setEditingCell] = useState(null);

  const getShiftStyle = (shiftCode) => {
    if (!shiftCode) return 'bg-gray-100';
    if (shiftCode.includes('R.H.') || shiftCode.includes('R.C.') || shiftCode.includes('Rtp') || shiftCode.includes('RCS')) return 'bg-green-100 text-green-800';
    if (shiftCode.includes('JSD') || shiftCode.includes('NSD')) return 'bg-blue-100 text-blue-800';
    if (shiftCode.includes('URG')) return 'bg-red-100 text-red-800';
    return 'bg-gray-100 text-gray-800';
  };

  // Drag and Drop (Swap) Logic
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

  // Changing a shift manually via the Modal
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

      {/* --- The Blurred Modal Menu --- */}
      {editingCell && (
        <div className="modal-overlay" onClick={() => setEditingCell(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            
            <div className="modal-header">
              <h2>Choisir un poste</h2>
              <button className="close-btn" onClick={() => setEditingCell(null)}>&times;</button>
            </div>
            
            <div className="shift-grid">
              <div 
                className="shift-option text-red-600 bg-red-50 border-red-200"
                onClick={() => handleShiftSelect(editingCell.nurseId, editingCell.dayIndex, "")}
              >
                Effacer (Vide)
              </div>

              {availableShifts.map(option => (
                <div 
                  key={option} 
                  className={`shift-option ${getShiftStyle(option)}`} 
                  onClick={() => handleShiftSelect(editingCell.nurseId, editingCell.dayIndex, option)}
                >
                  {option}
                </div>
              ))}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}