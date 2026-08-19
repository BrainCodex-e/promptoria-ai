import React, { useState } from 'react';
import { avatars } from '@/lib/gameData';
import { useGame } from './GameProvider';

export default function Onboarding() {
  const { start } = useGame();
  const [step, setStep] = useState('intro');
  const [avatarId, setAvatarId] = useState('wizard');
  const [saving, setSaving] = useState(false);
  const submit = () => { setSaving(true); start(avatarId); };
  return (
    <main className="onboarding" dir="rtl">
      <section className="pixel-panel">
        <div className="logo">🏰</div>
        <h1 className="pixel-title">שומרי הבינה</h1>
        <p className="onboarding-subtitle">הרפתקה בעולם ה-AI</p>
        {step === 'intro' ? <>
          <p className="story">מרכז המכונות השתבש. בכל משימה תפתרו בעיה אחרת ותגלו מתי AI עוזר — ומתי כלי פשוט, אוטומציה או מקור אמין עדיפים.</p>
          <div className="learn-grid" aria-label="מה נלמד במשחק">
            <span>🔧<b>פעולה ישירה</b><small>לפתור בעיה פשוטה בלי לסבך</small></span>
            <span>🔄<b>אוטומציה</b><small>ללמד מחשב לחזור על כללים</small></span>
            <span>🔎<b>חיפוש ואימות</b><small>למצוא מידע ולבדוק את המקור</small></span>
            <span>🧠<b>חשיבה עם AI</b><small>לשקול אפשרויות ולא לסמוך בעיניים עצומות</small></span>
            <span>🤝<b>אדם ו־AI</b><small>לתת ל־AI להציע ולכם לבדוק ולפעול</small></span>
            <span>⚖<b>יכולות וגבולות</b><small>לדעת מתי נדרשת החלטה אנושית</small></span>
          </div>
          <p className="story"><b>איך משחקים?</b> הולכים עם WASD או החצים, קופצים ברווח, לוחצים E ליד חפצים ותוקפים ב־J או S.</p>
          <p className="journey-time">⏱ משך ההרפתקה המתוכנן: 30–35 דקות</p>
          <button className="pixel-button" onClick={() => setStep('avatar')}>הבנתי — לבחירת דמות ←</button>
        </> : <>
          <fieldset>
            <legend>בחרו את הגיבור או הגיבורה שלכם</legend>
            <div className="avatar-row">
              {avatars.map(a => (
                <button type="button" key={a.id} onClick={() => setAvatarId(a.id)} className={avatarId === a.id ? 'avatar selected' : 'avatar'} aria-label={a.label}>
                  <span className={`avatar-preview ${a.id}`} aria-hidden="true">
                    {a.preview.map(file => <i key={file} style={{ backgroundImage: `url(/assets/characters/${file})` }} />)}
                  </span>
                  <b>{a.label}</b><small>{a.description}</small>
                </button>
              ))}
            </div>
          </fieldset>
          <button className="pixel-button" onClick={submit} disabled={saving}>{saving ? 'פותחים שער…' : 'יוצאים להרפתקה'}</button>
          <button className="text-btn" onClick={() => setStep('intro')}>חזרה להסבר</button>
        </>}
        <p className="note">המשחק אנונימי: לא נבקש שם, בית ספר או פרטים אישיים.</p>
      </section>
    </main>
  );
}
