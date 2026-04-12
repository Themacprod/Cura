import React from 'react';
import { useDroppable } from '@dnd-kit/core';

export default function DroppableCell({ id, onClick, children }) {
  const { isOver, setNodeRef } = useDroppable({ id });
  
  const style = { 
    backgroundColor: isOver ? '#f0fdf4' : undefined, 
    transition: 'background-color 0.2s ease' 
  };

  return (
    <td ref={setNodeRef} style={style} className="shift-cell" onClick={onClick}>
      {children}
    </td>
  );
}