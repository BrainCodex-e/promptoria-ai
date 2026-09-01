import React, { useState } from 'react';
import QuestShell from './QuestShell';
import { useGame } from '../GameProvider';
import { regions } from '@/lib/gameData';
import { aiTutor, detectPersonalInfo } from '@/lib/aiService';

const topics = ['חקלאות בחלל', 'עיר צפה', 'חיות מדברות', 'מסע בזמן'];
const audiences = ['ילדים', 'בני נוער', 'כל המשפחה'];
const moods = ['מצחיק', 'מרגש', 'מסתורי'];
const formats = ['סיפור קצר', 'מצגת', 'תוכנית יום'];

export default function QuestCreative({ id, onClose, onComplete }) {
  const game = useGame();
  const region = regions.find(r => r.id === id);
  const [sel, setSel] = useState({ topic: '', audience: '', mood: '', format: '' });
  const [idea, setIdea] = useState(null);
  const [edit, setEdit] = useState('');
  const [loading, setLoading] = useState(false);
  const [warn, setWarn] = useState('');
  const [solved, setSolved] = useState(false);
  const ready = Object.values(sel).every(Boolean);
  const create = async () => {
    setLoading(true);
    const r = await aiTutor('creative_idea', sel);
    setIdea(r); setEdit(r.title + '\n\n' + r.content); setLoading(false);
  };
  const approve = () => {
    const pi = detectPersonalInfo(edit);
    if (pi.found) { setWarn('זוהה מידע אישי אפשרי (' + pi.reasons.join(', ') + '). מחקו אותו לפני אישור.'); return; }
    onComplete(id); setSolved(true);
  };
  if (solved) return <QuestShell id={id} onClose={onClose}><div className="success-screen"><h2>🎨 יצירה מקורית!</h2><p>הבחירה והיצירה שלכם — ה־AI רק הציע. קיבלתם <b>{region.item}</b> · 🏅 {region.badge}</p><button className="pixel-button" onClick={onClose}>חזרה לכפר</button></div></QuestShell>;
  const pick = (k, v) => setSel({ ...sel, [k]: v });
  return (
    <QuestShell id={id} onClose={onClose}>
      {!idea ? (
        <>
          <p className="instruction">שלבו נושא, קהל, אווירה ופורמט — וה־AI יציע רעיון. אתם תחליטו מה לשמור.</p>
          {[
            ['topic', 'נושא', topics], ['audience', 'קהל', audiences], ['mood', 'אווירה', moods], ['format', 'פורמט', formats],
          ].map(([k, l, arr]) => (
            <div className="prompt-part" key={k}><b>{l}</b>
              <div className="choices">{arr.map(o => <button key={o} onClick={() => pick(k, o)} className={sel[k] === o ? 'choice active' : 'choice'}>{o}</button>)}</div>
            </div>
          ))}
          <button className="pixel-button" disabled={!ready || loading} onClick={create}>{loading ? 'מדמיין…' : 'צרו רעיון'}</button>
        </>
      ) : (
        <>
          <h4>הרעיון שלכם</h4>
          <p className="feedback good">💡 {idea.suggestion}</p>
          <textarea className="pixel-input" rows={6} value={edit} onChange={e => { setEdit(e.target.value); setWarn(''); }} aria-label="עריכת הרעיון" />
          {warn && <p className="feedback hint">⚠ {warn}</p>}
          <p className="instruction">ערכו, שנו, ואשרו — ההחלטה הסופית שלכם.</p>
          <button className="pixel-button" onClick={approve}>אישור וסיום</button>
        </>
      )}
    </QuestShell>
  );
}
