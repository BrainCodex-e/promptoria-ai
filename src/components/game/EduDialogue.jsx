import React, { useState, useEffect } from 'react';
import { useGame } from './GameProvider';
import { WG_EDU_QUESTS, CONCEPTS, currentEduQuest, currentEduStep, objectiveMet, objectiveStatus } from '@/lib/curriculum';

// Forest Guide (דאטה) educational dialogue engine. Drives the teach → question →
// gameplay → apply → feedback → turn-in flow from the quest step data. Wrong
// answers never punish — they explain and let the player retry. Rewards are
// granted only on turn-in.
export default function EduDialogue({ onClose }) {
  const game = useGame();
  const edu = game.player.edu;
  const knowledge = game.player.knowledge;
  const regionDone = game.player.completed.includes('training');
  const quest = currentEduQuest(edu);

  const [lineIdx, setLineIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => { setLineIdx(0); setSelected(null); setFeedback(null); }, [edu.questIndex, edu.stepIndex]);

  // Mark a concept "introduced" when its teach step first appears.
  useEffect(() => {
    const step = currentEduStep(edu);
    if (step && step.type === 'teach' && step.concept) {
      game.eduSetKnowledge(step.concept, 'introduced');
    }
  }, [edu.questIndex, edu.stepIndex]);

  // Not started yet
  if (edu.questIndex < 0 && !regionDone) {
    return (
      <Shell onClose={onClose}>
        <p><b>דאטה:</b> "ברוכים הבאים ליער הלחישות. משהו משנה את היער לאחרונה — ונראה שזה קשור לבינה מלאכותית ולמידה. אעזור לכם ללמוד את היסודות, שלב אחר שלב."</p>
        <p>בכל משימה נלמד רעיון אחד, נתרגל אותו, ואז ניישם אותו ביער. נא לחזור אליי אחרי כל שלב כדי להמשיך.</p>
        <Actions>
          <button className="pixel-button" onClick={() => { game.eduStart(); }}>התחילו את המסע הלימודי</button>
          <button className="text-btn" onClick={onClose}>אחזור מאוחר יותר</button>
        </Actions>
      </Shell>
    );
  }

  // All quests complete
  if (!quest || regionDone) {
    return (
      <Shell onClose={onClose}>
        <p><b>דאטה:</b> "היער שב לאיזון בזכותך. למדת את יסודות הבינה המלאכותית — מהי AI, דרך למידה מונחית ועד גנרליזציה. הדרך ליער הלחישות 02 פתוחה כעת — צאו מזרחה אל השער."</p>
        <Actions><button className="pixel-button" onClick={onClose}>סגור</button></Actions>
      </Shell>
    );
  }

  const step = currentEduStep(edu);
  if (!step) return null;

  // Gameplay step
  if (step.type === 'gameplay') {
    const obj = step.objective;
    const met = objectiveMet(obj, edu.progress);
    const st = objectiveStatus(obj, edu.progress);
    return (
      <Shell onClose={onClose} title={`משימה ${quest.id}/6 — ${quest.title}`}>
        <p><b>דאטה:</b> "{step.text}"</p>
        <div className="wg-dialog-stage"><b>יעד:</b> {obj.kind === 'elite' ? 'קרב אליט' : st.text} {met ? '✓' : ''}</div>
        {met ? (
          <Actions>
            <button className="pixel-button" onClick={() => game.eduAdvance()}>מצוין! המשיך</button>
          </Actions>
        ) : (
          <Actions>
            <button className="pixel-button" onClick={onClose}>צאו לדרך — חזרו אליי בסיום</button>
          </Actions>
        )}
      </Shell>
    );
  }

  // Teach step
  if (step.type === 'teach') {
    const lines = step.lines;
    const last = lineIdx >= lines.length - 1;
    return (
      <Shell onClose={onClose} title={`משימה ${quest.id}/6 — ${quest.title}`}>
        <p className="wg-dialog-line">{lines[lineIdx]}</p>
        <div className="progress-dots">{lines.map((_, i) => <i key={i} className={'dot' + (i < lineIdx ? ' done' : i === lineIdx ? ' on' : '')} />)}</div>
        <Actions>
          <button className="pixel-button" onClick={() => last ? game.eduAdvance() : setLineIdx(lineIdx + 1)}>{last ? 'המשך' : 'הבא'}</button>
          <button className="text-btn" onClick={onClose}>אחזור מאוחר יותר</button>
        </Actions>
      </Shell>
    );
  }

  // Question / apply / recall step
  if (step.type === 'question' || step.type === 'apply' || step.type === 'recall') {
    const q = step.q;
    const isCorrect = selected && selected === q.correct;
    const label = step.type === 'apply' ? 'אתגר יישום' : step.type === 'recall' ? 'תזכורת' : 'בדיקת הבנה';
    return (
      <Shell onClose={onClose} title={`משימה ${quest.id}/6 — ${quest.title}`}>
        <div className="wg-dialog-stage">{label}</div>
        <p className="wg-dialog-line"><b>{q.prompt}</b></p>
        <div className="choices" style={{ flexDirection: 'column' }}>
          {q.answers.map(a => {
            const showCorrect = isCorrect && a.key === q.correct;
            const showWrong = selected === a.key && !isCorrect;
            return (
              <button
                key={a.key}
                className={'choice' + (showCorrect ? ' correct' : showWrong ? ' wrong' : '')}
                disabled={!!isCorrect}
                onClick={() => {
                  setSelected(a.key);
                  if (a.key === q.correct) {
                    setFeedback({ correct: true, text: q.correctExplanation });
                    if (step.concept) game.eduSetKnowledge(step.concept, 'practiced');
                  } else {
                    setFeedback({ correct: false, text: q.wrong[a.key] });
                  }
                }}
              >
                <b>{a.key}.</b> {a.text}
              </button>
            );
          })}
        </div>
        {feedback && (
          <div className={'feedback ' + (feedback.correct ? 'good' : 'hint')}>
            {feedback.correct ? '✓ ' : 'ℹ '}{feedback.text}
          </div>
        )}
        <Actions>
          {isCorrect
            ? <button className="pixel-button" onClick={() => game.eduAdvance()}>המשך</button>
            : selected && !isCorrect
              ? <button className="text-btn" onClick={() => { setSelected(null); setFeedback(null); }}>נסו שוב</button>
              : <button className="text-btn" onClick={onClose}>אחזור מאוחר יותר</button>}
        </Actions>
      </Shell>
    );
  }

  // Turn-in step
  if (step.type === 'turnin') {
    return (
      <Shell onClose={onClose} title={`משימה ${quest.id}/6 — ${quest.title}`}>
        <p><b>דאטה:</b> "סיימתם את המשימה! הנה מה שלמדתם היום:"</p>
        <ul className="wg-objectives" style={{ paddingLeft: 0 }}>
          {step.summary.map((s, i) => <li key={i} className="done"><span className="wg-check">✓</span><span className="wg-text">{s}</span></li>)}
        </ul>
        <div className="found-list">מושגים ששולטו: {(quest.masterConcepts || []).map(c => CONCEPTS[c]?.title).join(', ')}</div>
        <Actions>
          <button className="pixel-button" onClick={() => { game.eduCompleteQuest(); onClose(); }}>סיום משימה וקבלת תגמול</button>
        </Actions>
      </Shell>
    );
  }

  return null;
}

function Shell({ onClose, title, children }) {
  return (
    <div className="dialogue-overlay" dir="rtl" role="dialog" aria-modal="true">
      <div className="dialogue-box" style={{ '--accent': '#16a34a', maxWidth: 640 }}>
        <div className="portrait" style={{ background: '#16a34a' }} aria-hidden="true"><span>🧚</span></div>
        <div className="dialogue-content">
          {title && <h3 style={{ color: '#14532d' }}>{title}</h3>}
          {children}
        </div>
      </div>
    </div>
  );
}

function Actions({ children }) {
  return <div className="dialogue-actions" style={{ marginTop: '.8rem' }}>{children}</div>;
}