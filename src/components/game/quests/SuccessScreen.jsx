import React from 'react';
export default function SuccessScreen({ item, badge, onClose, extra }) {
  return (
    <div className="success-screen">
      <h2>✨ משימה הושלמה!</h2>
      {item && <p>קיבלתם חפץ קסום: <b>{item}</b></p>}
      {badge && <p>תג חדש: <b>🏅 {badge}</b></p>}
      {extra}
      <button className="pixel-button" onClick={onClose}>חזרה לכפר</button>
    </div>
  );
}
