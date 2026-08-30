import React, { useState, useEffect } from 'react';
import { input, resetInput } from '../../game/inputState';

export default function TouchControls() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0);
    window.addEventListener('blur', resetInput);
    return () => { window.removeEventListener('blur', resetInput); resetInput(); };
  }, []);
  if (!show) return null;
  const hold = k => ({
    onPointerDown: e => { e.preventDefault(); input[k] = true; },
    onPointerUp: e => { e.preventDefault(); input[k] = false; },
    onPointerCancel: () => { input[k] = false; },
    onPointerLeave: () => { input[k] = false; },
  });
  const press = k => ({ onPointerDown: e => { e.preventDefault(); input[k] = true; } });
  return (
    <div className="touch-controls" role="group" aria-label="פקדי מגע">
      <div className="touch-left">
        <button type="button" {...hold('left')} aria-label="שמאלה">◀</button>
        <button type="button" {...hold('right')} aria-label="ימינה">▶</button>
      </div>
      <div className="touch-right">
        <button type="button" {...hold('jump')} aria-label="קפיצה">⤴</button>
        <button type="button" {...hold('down')} aria-label="התכופפות">▼</button>
        <button type="button" {...press('swing')} aria-label="תקיפה">⚔</button>
        <button type="button" {...press('interact')} aria-label="אינטראקציה">E</button>
        <button type="button" {...press('up')} aria-label="כניסה לשער">↑</button>
      </div>
    </div>
  );
}
