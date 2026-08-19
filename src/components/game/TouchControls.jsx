import React, { useState, useEffect } from 'react';
import { input } from '../../game/inputState';

export default function TouchControls() {
  const [show, setShow] = useState(false);
  useEffect(() => { setShow(typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches && (navigator.maxTouchPoints > 0)); }, []);
  if (!show) return null;
  const hold = k => ({
    onPointerDown: e => { e.preventDefault(); input[k] = true; },
    onPointerUp: e => { e.preventDefault(); input[k] = false; },
    onPointerLeave: () => { input[k] = false; },
  });
  return (
    <div className="touch-controls" aria-hidden="true">
      <div className="touch-left">
        <button {...hold('left')} aria-label="שמאל">◀</button>
        <button {...hold('right')} aria-label="ימין">▶</button>
      </div>
      <div className="touch-right">
        <button onPointerDown={e => { e.preventDefault(); input.jump = true; }} onPointerUp={e => { e.preventDefault(); input.jump = false; }} aria-label="קפיצה">⤴</button>
        <button {...hold('down')} aria-label="התכופפות">▼</button>
        <button onPointerDown={e => { e.preventDefault(); input.swing = true; }} aria-label="הנפה">✋</button>
        <button onPointerDown={e => { e.preventDefault(); input.interact = true; }} aria-label="אינטראקציה">E</button>
        <button onPointerDown={e => { e.preventDefault(); input.up = true; }} aria-label="שער">↑</button>
      </div>
    </div>
  );
}
