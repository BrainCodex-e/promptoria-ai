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
        <p className="onboarding-subtitle">הרפתקה בעולם ה־AI</p>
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
          <p className="journey-time">⏱ משך ההרפתקה המתוכנן: 30–35 דקות</p>
          <button className="pixel-button" autoFocus onClick={() => setStep('controls')}>להוראות המשחק ←</button>
        </> : step === 'controls' ? <>
          <h2 className="onboarding-heading">איך משחקים עם המקלדת?</h2>
          <div className="controls-grid" aria-label="מקשי המשחק">
            <span><kbd>← →</kbd><b>תנועה</b><small>אפשר גם A ו־D</small></span>
            <span><kbd>רווח</kbd><b>קפיצה</b><small>דילוג מעל מכשולים</small></span>
            <span><kbd>E</kbd><b>פעולה</b><small>שיחה, בדיקה ואיסוף</small></span>
            <span><kbd>↑</kbd><b>כניסה לשער</b><small>עמדו ליד שער פתוח</small></span>
            <span><kbd>J / S</kbd><b>תקיפה</b><small>הפעולה המיוחדת של הדמות</small></span>
            <span><kbd>↓</kbd><b>התכופפות</b><small>התחמקות מסכנה גבוהה</small></span>
            <span><kbd>Q</kbd><b>יומן משימות</b><small>בדקו מה צריך לעשות עכשיו</small></span>
            <span><kbd>I</kbd><b>תרמיל</b><small>קראו עובדות ובדקו פרסים</small></span>
          </div>
          <p className="keyboard-note">אפשר לשחק בכל המשחק בעזרת המקלדת בלבד. עוברים בין אפשרויות עם Tab, מאשרים עם Enter וסוגרים חלון עם Esc.</p>
          <button className="pixel-button" autoFocus onClick={() => setStep('avatar')}>הבנתי — לבחירת דמות ←</button>
          <button className="text-btn" onClick={() => setStep('intro')}>חזרה להסבר</button>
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
          <button className="text-btn" onClick={() => setStep('controls')}>חזרה להוראות</button>
        </>}
        <p className="note">המשחק אנונימי: לא נבקש שם, בית ספר או פרטים אישיים.</p>
      </section>
    </main>
  );
}
