import React from 'react';
import { useDraggable } from '@dnd-kit/core';

export default function DraggableShift({ id, shiftCode, shiftStyle }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });
  
  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 50, 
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