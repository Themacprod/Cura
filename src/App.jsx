import React, { useState } from 'react';
import { DndContext, useDraggable, useDroppable } from '@dnd-kit/core';
import './App.css';

// --- 1. Sub-Components for Drag & Drop ---

// The Shift Badge that can be picked up
function DraggableShift({ id, shiftCode, shiftStyle }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });
  
  // Applies movement styling when dragged
  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 50, // Ensures it floats above the table
    cursor: 'grabbing'
  } : { cursor: 'grab' };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`shift-badge ${shiftStyle}`}
    >
      {shiftCode}
    </div>
  );
}

// The Table Cell that can receive a dropped shift
function DroppableCell({ id, children }) {
  const { isOver, setNodeRef } = useDroppable({ id });
  
  // Highlight the cell when a shift is dragged over it
  const style = {
    backgroundColor: isOver ? '#f0fdf4' : undefined, // Light green highlight
    transition: 'background-color 0.2s ease'
  };

  return (
    <td ref={setNodeRef} style={style} className="shift-cell">
      {children}
    </td>
  );
}


// --- 2. Main Application ---

export default function App() {
  const dates = [
    { day: 'SAM', date: '01/02' }, { day: 'DIM', date: '02/02' },
    { day: 'LUN', date: '03/02' }, { day: 'MAR', date: '04/02' },
    { day: 'MER', date: '05/02' }, { day: 'JEU', date: '06/02' },
    { day: 'VEN', date: '07/02' },
  ];

  // We use State here so the UI updates when we drop a shift!
  const [nurses, setNurses] = useState([
    {
      id: 1,
      name: 'Villedieu Alice',
      contract: '100%',
      balance: '+10h02',
      schedule: ['R.H.', 'R.H.', 'JSDC*', 'R.C.', 'URG9', 'R.C.', 'R.H.']
    },
    {
      id: 2,
      name: 'Albert Marion',
      contract: '80%',
      balance: '+14h35',
      schedule: ['JSDC*', 'JSDC*', 'RCS', 'R.H.', 'R.C.', 'R.C.', 'Rtp']
    }
  ]);

  const getShiftStyle = (shiftCode) => {
    if (!shiftCode) return 'bg-gray-100'; // Empty state
    if (shiftCode.includes('R.H.') || shiftCode.includes('R.C.') || shiftCode.includes('Rtp')) return 'bg-green-100 text-green-800';
    if (shiftCode.includes('JSD')) return 'bg-blue-100 text-blue-800';
    if (shiftCode.includes('URG')) return 'bg-red-100 text-red-800';
    return 'bg-gray-100 text-gray-800'; // Default
  };

  // 1. The Dictionary: Map shift codes to their duration in MINUTES
  const shiftDictionary = {
    "URG8": 330,   // 05h30 = (5 * 60) + 30
    "URG9": 330,   // 05h30
    "ART8": 450,   // 07h30
    "JSDN": 720,   // 12h00
    "JSDC*": 732,  // 12h12
    "NSDC*": 732,  // 12h12 (Nuit)
    "R.H.": 0,     // Repos
    "R.C.": 0,     // Repos
    "Rtp": 0,      // Repos
    "RCS": 0,      // Repos
    "A": 0,        // Absence?
  };

  // 2. Helper: Convert string "+10h02" to total minutes (602)
  const balanceToMinutes = (balanceStr) => {
    const isNegative = balanceStr.startsWith('-');
    const cleanStr = balanceStr.replace('+', '').replace('-', '');
    const [hours, minutes] = cleanStr.split('h').map(Number);
  
    const totalMinutes = (hours * 60) + (minutes || 0);
    return isNegative ? -totalMinutes : totalMinutes;
  };

  // 3. Helper: Convert total minutes (602) back to "+10h02"
  const minutesToBalance = (totalMinutes) => {
    const isNegative = totalMinutes < 0;
    const absMinutes = Math.abs(totalMinutes);
  
    const hours = Math.floor(absMinutes / 60);
    const minutes = absMinutes % 60;
  
    const sign = isNegative ? '-' : '+';
    const paddedMinutes = minutes.toString().padStart(2, '0');
  
    return `${sign}${hours}h${paddedMinutes}`;
  };

  // --- 3. The Logic: What happens when a shift is dropped ---
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return; 

    const [_, fromNurseId, fromDayIndex] = active.id.split('-');
    const [__, toNurseId, toDayIndex] = over.id.split('-');

    if (fromDayIndex !== toDayIndex) {
        alert("Pour l'instant, vous ne pouvez échanger des postes que sur le même jour.");
        return;
    }

    setNurses((prevNurses) => {
      const newNurses = JSON.parse(JSON.stringify(prevNurses));

      const nurseAIndex = newNurses.findIndex(n => n.id === parseInt(fromNurseId));
      const nurseBIndex = newNurses.findIndex(n => n.id === parseInt(toNurseId));

      // 1. Identify the shifts being swapped
      const shiftA = newNurses[nurseAIndex].schedule[fromDayIndex];
      const shiftB = newNurses[nurseBIndex].schedule[toDayIndex];

      // 2. Lookup their durations in minutes (default to 0 if not found)
      const durationA = shiftDictionary[shiftA] || 0;
      const durationB = shiftDictionary[shiftB] || 0;

      // 3. Calculate the NET impact for each nurse
      // Nurse A gives away Shift A, but receives Shift B
      const netChangeNurseA = durationB - durationA; 
      // Nurse B gives away Shift B, but receives Shift A
      const netChangeNurseB = durationA - durationB;

      // 4. Update the balances
      const currentMinsA = balanceToMinutes(newNurses[nurseAIndex].balance);
      const currentMinsB = balanceToMinutes(newNurses[nurseBIndex].balance);

      newNurses[nurseAIndex].balance = minutesToBalance(currentMinsA + netChangeNurseA);
      newNurses[nurseBIndex].balance = minutesToBalance(currentMinsB + netChangeNurseB);

      // 5. Swap the shifts in the schedule array
      newNurses[nurseAIndex].schedule[fromDayIndex] = shiftB;
      newNurses[nurseBIndex].schedule[toDayIndex] = shiftA;

      return newNurses;
    });
  };

  return (
    <div className="app-container">
      <h1>Planning des Sages-Femmes (Interactif)</h1>
      <div className="table-wrapper">
        
        {/* Wrap the table in DndContext */}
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
                    // Create unique IDs for Drag and Drop tracking
                    const cellId = `cell-${nurse.id}-${dayIndex}`;
                    const shiftId = `shift-${nurse.id}-${dayIndex}`;

                    return (
                      <DroppableCell key={cellId} id={cellId}>
                        {shift && shift.trim() !== "" ? (
                          <DraggableShift 
                            id={shiftId} 
                            shiftCode={shift} 
                            shiftStyle={getShiftStyle(shift)} 
                          />
                        ) : null}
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
    </div>
  );
}