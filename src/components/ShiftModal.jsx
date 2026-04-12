import React from 'react';
import { availableShifts, getShiftStyle } from '../utils/timeHelpers';

export default function ShiftModal({ editingCell, onClose, onSelect }) {
  if (!editingCell) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        
        <div className="modal-header">
          <h2>Choisir un poste</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        
        <div className="shift-grid">
          <div 
            className="shift-option text-red-600 bg-red-50 border-red-200"
            onClick={() => onSelect(editingCell.nurseId, editingCell.dayIndex, "")}
          >
            Effacer (Vide)
          </div>

          {availableShifts.map(option => (
            <div 
              key={option} 
              className={`shift-option ${getShiftStyle(option)}`} 
              onClick={() => onSelect(editingCell.nurseId, editingCell.dayIndex, option)}
            >
              {option}
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}