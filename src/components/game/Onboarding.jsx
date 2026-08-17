import React, { useState } from 'react';
import { avatars } from '@/lib/gameData';
import { useGame } from './GameProvider';

export default function Onboarding() {
  const { start } = useGame();
  const [name, setName] = useState('');
  const [avatarId, setAvatarId] = useState('wizard');
  const [saving, setSaving] = useState(false);
  const submit = e => { e.preventDefault(); if (!name.trim()) return; setSaving(true); start(name.trim().slice(0, 18), avatarId); };
  return (
    <main className="onboarding" dir="rtl">
      <form className="pixel-panel" onSubmit={submit}>
        <div className="logo">🏰</div>
        <h1 className="pixel-title">פרומפטוריה</h1>
        <p className="subtitle">מסע בעולם הבינה המלאכותית</p>
        <p className="story">ערפל הבלבול כיסה את הממלכה. אספו את שבע אבני החוכמה והפכו לשומר/ת הבינה!</p>
        <label htmlFor="nick">בחרו כינוי (לא שם אמיתי)</label>
        <input id="nick" maxLength={18} value={name} onChange={e => setName(e.target.value)} className="pixel-input" placeholder="כינוי הרפתקני" />
        <fieldset>
          <legend>בחרו דמות</legend>
          <div className="avatar-row">
            {avatars.map(a => (
              <button type="button" key={a.id} onClick={() => setAvatarId(a.id)} className={avatarId === a.id ? 'avatar selected' : 'avatar'} aria-label={a.label}>
                <span className={`avatar-preview ${a.id}`} aria-hidden="true">
                  {a.preview.map(file => <i key={file} style={{ backgroundImage: `url(/assets/characters/${file})` }} />)}
                </span>
                <b>{a.label}</b>
              </button>
            ))}
          </div>
        </fieldset>
        <button className="pixel-button" disabled={!name.trim() || saving}>{saving ? 'פותחים שער…' : 'יוצאים להרפתקה'}</button>
        <p className="note">לא נבקש שם אמיתי, בית ספר או פרטים אישיים.</p>
      </form>
    </main>
  );
}
