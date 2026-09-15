import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const APP_URL = 'http://127.0.0.1:4174/';
const CDP_URL = 'http://127.0.0.1:9333';
const avatars = [
  ['wizard', 'קוסם'], ['elf', 'לוחמת'], ['archer', 'קשת'], ['dwarf', 'גמד לוחם'],
];
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const waitHttp = async (url, timeout = 15_000) => {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    try { if ((await fetch(url)).ok) return; } catch {}
    await delay(100);
  }
  throw new Error(`Timed out waiting for ${url}`);
};

const vite = spawn('npm', ['run', 'dev', '--', '--host', '127.0.0.1', '--port', '4174'], { stdio: 'ignore' });
const chromeProfile = mkdtempSync(join(tmpdir(), 'promptoria-complete-'));
const chrome = spawn('google-chrome', [
  '--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--remote-debugging-port=9333', `--user-data-dir=${chromeProfile}`, 'about:blank',
], { stdio: 'ignore' });

let socket;
const stop = () => { socket?.close(); vite.kill('SIGTERM'); chrome.kill('SIGTERM'); rmSync(chromeProfile, { recursive: true, force: true, maxRetries: 3 }); };
process.on('SIGINT', () => { stop(); process.exit(130); });

try {
  await waitHttp(APP_URL);
  await waitHttp(`${CDP_URL}/json/list`);
  const targets = await (await fetch(`${CDP_URL}/json/list`)).json();
  const page = targets.find(target => target.type === 'page' && target.url === 'about:blank');
  assert.ok(page, 'Chrome page target was not created');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });

  let messageId = 0;
  const pending = new Map();
  const exceptions = [];
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      pending.get(message.id)(message);
      pending.delete(message.id);
    }
    if (message.method === 'Runtime.exceptionThrown') {
      const detail = message.params.exceptionDetails;
      exceptions.push(detail.exception?.description || `${detail.text} at ${detail.url}:${detail.lineNumber + 1}`);
    }
  };
  const send = (method, params = {}) => new Promise(resolve => {
    const id = ++messageId;
    pending.set(id, resolve);
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (response.result?.exceptionDetails) throw new Error(response.result.exceptionDetails.text);
    return response.result?.result?.value;
  };
  const waitFor = async (expression, message, timeout = 8_000) => {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      if (await evaluate(expression)) return;
      await delay(50);
    }
    throw new Error(message);
  };
  const pressKey = async key => {
    const code = key === ' ' ? 'Space' : key.length === 1 ? `Key${key.toUpperCase()}` : key;
    const windowsVirtualKeyCode = { Enter: 13, Escape: 27, ' ': 32, ArrowUp: 38, ArrowDown: 40 }[key] || key.toUpperCase().charCodeAt(0);
    const text = key === 'Enter' ? '\r' : key.length === 1 ? key : '';
    await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, text, unmodifiedText: text, windowsVirtualKeyCode });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode });
    await delay(80);
  };
  const clickText = async text => {
    const clicked = await evaluate(`(() => { const button = [...document.querySelectorAll('button')].find(node => node.textContent.includes(${JSON.stringify(text)})); button?.click(); return !!button; })()`);
    assert.equal(clicked, true, `Missing button: ${text}`);
    await delay(80);
  };
  const touch = async (label, hold = 90) => {
    const down = await evaluate(`(() => { const button = document.querySelector('.touch-controls [aria-label=${JSON.stringify(label)}]'); if (!button) return false; button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'touch' })); return true; })()`);
    assert.equal(down, true, `Missing touch control: ${label}`);
    await delay(hold);
    await evaluate(`document.querySelector('.touch-controls [aria-label=${JSON.stringify(label)}]').dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1, pointerType: 'touch' }))`);
    await delay(80);
  };
  const sceneValue = expression => evaluate(`(() => { const game = window.__promptoriaGame; const scene = game?.scene.getScene(game.registry.get('activeScene')); return scene && (${expression}); })()`);
  const teleport = async (x, y = 600) => {
    await sceneValue(`scene.player.setPosition(${x}, ${y}).setVelocity(0, 0), true`);
    await delay(120);
  };
  const setInput = async (selector, value) => {
    const changed = await evaluate(`(() => { const input = document.querySelector(${JSON.stringify(selector)}); if (!input) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, ${JSON.stringify(value)}); input.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
    assert.equal(changed, true, `Missing input: ${selector}`);
    await delay(40);
  };
  const enterStage = async (stageId, portalX) => {
    await waitFor(`window.__promptoriaGame?.registry.get('activeScene') === 'Town'`, `${stageId}: hub did not load`);
    await teleport(portalX);
    await waitFor(`window.__promptoriaGame.scene.getScene('Town')._lastPortal?.stage.id === ${JSON.stringify(stageId)}`, `${stageId}: portal proximity failed`);
    await pressKey('e');
    await waitFor(`[...document.querySelectorAll('button')].some(button => button.textContent.includes('התחילו משימה') || button.textContent.includes('היכנסו לזירה'))`, `${stageId}: briefing did not open`);
    assert.equal(await evaluate(`document.activeElement?.tagName === 'BUTTON'`), true, `${stageId}: briefing did not receive keyboard focus`);
    await clickText(stageId === 'boss' ? 'היכנסו לזירה' : 'התחילו משימה');
    await waitFor(`window.__promptoriaGame?.registry.get('activeScene') === 'Region' && window.__promptoriaGame.scene.getScene('Region').regionId === ${JSON.stringify(stageId)}`, `${stageId}: region did not start`);
  };
  const continueStage = async (stageId) => {
    await waitFor(`document.body.innerText.includes(${JSON.stringify(stageId === 'boss' ? 'סיימתם את ההרפתקה' : 'המשימה הושלמה')})`, `${stageId}: completion screen missing`);
    await clickText(stageId === 'boss' ? 'חזרה לכפר' : 'המשך');
    await waitFor(`window.__promptoriaGame?.registry.get('activeScene') === 'Town'`, `${stageId}: did not return to hub`);
    await delay(400);
  };
  const completeQuiz = async (count, successText) => {
    for (let question = 0; question < count; question++) {
      const before = await evaluate('document.body.innerText');
      const optionTexts = await evaluate(`(() => { const root = [...document.querySelectorAll('div')].find(node => node.style.zIndex === '50'); return [...root.querySelectorAll('button')].map(button => button.textContent).filter(text => !/סיום|לשאלה|סגירה|ניסיון|סיוע/.test(text)); })()`);
      let solved = false;
      for (const option of optionTexts) {
        await clickText(option);
        if ((await evaluate('document.body.innerText')).includes(successText)) { solved = true; break; }
      }
      assert.equal(solved, true, `Question ${question + 1} has no accepted answer`);
      await clickText(question === count - 1 ? 'סיום' : 'לשאלה הבאה');
      if (question < count - 1) await waitFor(`document.body.innerText !== ${JSON.stringify(before)}`, 'Next question did not load');
    }
  };

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 1, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Page.navigate', { url: APP_URL });
  await waitFor(`location.href === ${JSON.stringify(APP_URL)}`, 'Game page did not navigate');
  await evaluate(`localStorage.removeItem('promptoria-v2'); location.reload()`);
  await waitFor(`!!document.querySelector('.onboarding')`, 'Onboarding did not load');

  for (const [avatarId, avatarLabel] of avatars) {
    await evaluate(`localStorage.removeItem('promptoria-v2'); location.reload()`);
    await waitFor(`!!document.querySelector('.onboarding')`, `${avatarId}: clean onboarding did not load`);
    await clickText('להוראות המשחק');
    assert.equal(await evaluate(`document.querySelectorAll('.controls-grid kbd').length`), 8, `${avatarId}: keyboard guide is incomplete`);
    assert.equal(await evaluate(`document.body.innerText.includes('המקלדת בלבד')`), true, `${avatarId}: keyboard-only guidance is missing`);
    await clickText('לבחירת דמות');
    await evaluate(`document.querySelector('[aria-label=${JSON.stringify(avatarLabel)}]').click()`);
    await clickText('יוצאים להרפתקה');
    await waitFor(`window.__promptoriaGame?.registry.get('activeScene') === 'Town'`, `${avatarId}: fresh hub did not load`, 15_000);
    assert.equal(await evaluate(`JSON.parse(localStorage.getItem('promptoria-v2')).completed.length`), 0, `${avatarId}: save was not clean`);
    assert.equal(await evaluate(`document.querySelectorAll('.touch-controls button').length`), 7, `${avatarId}: touch controls missing`);
    assert.equal(await evaluate(`document.querySelector('.action-bar [aria-label="מפה"]') === null`), true, `${avatarId}: obsolete map menu is still visible`);
    await pressKey('i');
    await waitFor(`!!document.querySelector('#inventory-title')`, `${avatarId}: backpack did not open from the keyboard`);
    assert.equal(await evaluate(`document.querySelector('.inventory-summary')?.innerText.includes('0/5')`), true, `${avatarId}: backpack summary is missing`);
    assert.equal(await evaluate(`document.querySelectorAll('.fact-item.locked').length`), 5, `${avatarId}: backpack fact slots are incomplete`);
    await pressKey('Escape');
    await waitFor(`!document.querySelector('#inventory-title')`, `${avatarId}: backpack did not close with Escape`);

    const startX = await sceneValue('scene.player.x');
    await touch('ימינה', 220);
    const rightX = await sceneValue('scene.player.x');
    assert.ok(rightX > startX, `${avatarId}: touch right failed`);
    await touch('שמאלה', 220);
    assert.ok(await sceneValue('scene.player.x') < rightX, `${avatarId}: touch left failed`);
    await touch('קפיצה', 100);
    assert.ok(await sceneValue('scene.player.body.velocity.y') < 0, `${avatarId}: touch jump failed`);
    await delay(1_200);
    await teleport(startX);
    const standingHeight = await sceneValue('scene.player.body.height');
    await evaluate(`document.querySelector('.touch-controls [aria-label="התכופפות"]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'touch' }))`);
    await delay(100);
    assert.ok(await sceneValue('scene.player.body.height') < standingHeight, `${avatarId}: touch crouch failed`);
    await evaluate(`document.querySelector('.touch-controls [aria-label="התכופפות"]').dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1, pointerType: 'touch' }))`);
    await touch('תקיפה');
    assert.ok(await sceneValue('scene.player.attackUntil') > 0, `${avatarId}: touch attack failed`);

    await enterStage('stage1', 220);
    for (let attempt = 0; attempt < 10 && await sceneValue('scene.enemies.some(enemy => enemy.alive)'); attempt++) {
      const targetX = await sceneValue(`scene.enemies.find(enemy => enemy.alive).sprite.x`);
      await teleport(targetX - 105);
      await sceneValue('scene.facing = 1, true');
      await touch('תקיפה');
      await delay(350);
      await sceneValue(`scene.factDrops.children.each(drop => drop.setPosition(scene.player.body.center.x, scene.player.body.center.y)), true`);
      await delay(350);
    }
    await sceneValue(`scene.factDrops.children.each(drop => drop.setPosition(scene.player.body.center.x, scene.player.body.center.y)), true`);
    await delay(350);
    const stage1State = await sceneValue(`({ kills: scene.kills, facts: scene.factsCollected, alive: scene.enemies.filter(enemy => enemy.alive).length, drops: scene.factDrops.countActive(true), health: scene.playerHealth.current, locked: scene.locked })`);
    assert.equal(stage1State.facts, 5, `${avatarId}: Stage 1 fact collection failed (${JSON.stringify(stage1State)})`);
    await waitFor(`document.body.innerText.includes('בודקים מה אספנו')`, `${avatarId}: Stage 1 quiz did not open`);
    await completeQuiz(3, '✓ נכון!');
    assert.equal(await evaluate(`document.body.innerText.includes('המשימה הושלמה') && !document.body.innerText.includes('בודקים מה אספנו')`), true, `${avatarId}: Stage 1 quiz looped instead of completing`);
    await continueStage('stage1');

    await enterStage('stage2', 470);
    await teleport(1000);
    await pressKey('e');
    await waitFor(`document.body.innerText.includes('אוטומציה היא כלל')`, `${avatarId}: Stage 2 console failed`);
    assert.equal(await evaluate(`document.activeElement?.tagName === 'SELECT'`), true, `${avatarId}: Stage 2 did not focus its first keyboard control`);
    await clickText('הרצת האוטומציה');
    await clickText('עכשיו נתקן');
    await clickText('מוכנים לפתוח');
    let codeSolved = false;
    for (let first = 1; first <= 5 && !codeSolved; first++) for (let second = 1; second <= 5 && !codeSolved; second++) for (let last = 1; last <= 5 && !codeSolved; last++) {
      if (second === first || last === first || last === second) continue;
      await setInput('#automation-code', `${first}${second}${first}${last}`);
      await clickText('בדיקת הקוד');
      codeSolved = (await evaluate('document.body.innerText')).includes('הכלל שהפעלתם:');
    }
    assert.equal(codeSolved, true, `${avatarId}: Stage 2 code never opened`);
    await evaluate(`(() => { const button = [...document.querySelectorAll('button')].find(node => node.getAttribute('aria-label') === 'פתיחת תיבת הפרס'); button.focus(); button.click(); })()`);
    await waitFor(`(() => { const image = document.querySelector('img[src$="automation-charm.png"]'); return image?.complete && image.naturalWidth > 0; })()`, `${avatarId}: Stage 2 prize image did not load`);
    await waitFor(`document.activeElement?.textContent.includes('לקחת את הפרס')`, `${avatarId}: Stage 2 reward did not retain keyboard focus`);
    await clickText('לקחת את הפרס');
    await continueStage('stage2');

    await enterStage('stage3', 720);
    for (let index = 0; index < 3; index++) {
      await sceneValue(`(() => { const fragment = scene.stage3Fragments.children.entries.find(item => item.active); fragment.setPosition(scene.player.x, scene.player.y); return true; })()`);
      await delay(180);
    }
    await teleport(1640);
    await pressKey('e');
    await waitFor(`!!document.querySelector('#rag-answer')`, `${avatarId}: Stage 3 console failed`);
    await setInput('#rag-answer', 'RAG');
    await clickText('בדיקה');
    await waitFor(`document.body.innerText.includes('✓ הפעלתם את סדר ה־RAG:')`, `${avatarId}: RAG answer failed`);
    const stage3Options = await evaluate(`(() => { const root = [...document.querySelectorAll('div')].find(node => node.style.zIndex === '50'); return [...root.querySelectorAll('button')].map(button => button.textContent).filter(text => !/בדיקה|סיום|סגירה/.test(text)); })()`);
    let stage3Solved = false;
    for (const option of stage3Options) {
      await clickText(option);
      if ((await evaluate('document.body.innerText')).includes('✓ נכון')) { stage3Solved = true; break; }
    }
    assert.equal(stage3Solved, true, `${avatarId}: Stage 3 follow-up failed`);
    await clickText('סיום המסלול');
    assert.equal(await evaluate(`document.body.innerText.includes('המשימה הושלמה') && !document.body.innerText.includes('מפענחים את השיטה')`), true, `${avatarId}: Stage 3 puzzle stayed open after completion`);
    await continueStage('stage3');

    await enterStage('stage4', 1080);
    await teleport(1000);
    if (!(await evaluate(`document.body.innerText.includes('מעבדת התמונות')`))) await pressKey('e');
    await waitFor(`document.body.innerText.includes('מעבדת התמונות')`, `${avatarId}: Prompt Lab did not open`);
    for (let index = 0; index < 4; index++) {
      await evaluate(`document.querySelectorAll('fieldset')[${index}].querySelector('[data-precise="true"]').click()`);
      await delay(40);
    }
    await clickText('יצירת תמונה');
    await waitFor(`[...document.querySelectorAll('button')].some(button => button.textContent.includes('סיום המעבדה'))`, `${avatarId}: Prompt Lab correct result failed`);
    await clickText('סיום המעבדה');
    await continueStage('stage4');

    await enterStage('stage5', 1330);
    await waitFor(`document.body.innerText.includes('מה עושים עכשיו?') && document.body.innerText.includes('מסוף הסריקה')`, `${avatarId}: Stage 5 room instructions missing`);
    await teleport(430);
    await pressKey('e');
    await waitFor(`document.body.innerText.includes('שלוש האבנים התכולות')`, `${avatarId}: Stage 5 path instructions missing`);
    for (const x of [520, 570, 620]) await teleport(x);
    const switchOrder = await sceneValue('scene.stage5SwitchOrder');
    for (const switchId of switchOrder) {
      const x = await sceneValue(`scene.stage5Objects.find(object => object.id === ${JSON.stringify(switchId)}).x`);
      await teleport(x);
      await pressKey('e');
    }
    const guardX = await sceneValue('scene.enemies.find(enemy => enemy.alive).sprite.x');
    await teleport(guardX - 70);
    await sceneValue('scene.facing = 1, true');
    await touch('תקיפה');
    await delay(400);
    await teleport(1270);
    await delay(150);
    await teleport(1540);
    await waitFor(`document.body.innerText.includes('מי עשה מה?')`, `${avatarId}: Stage 5 review failed`);
    const firstAnswer = await evaluate('document.activeElement?.textContent');
    await pressKey('ArrowDown');
    assert.notEqual(await evaluate('document.activeElement?.textContent'), firstAnswer, `${avatarId}: answer arrows did not move focus`);
    await completeQuiz(3, '✓ ');
    assert.equal(await evaluate(`document.body.innerText.includes('המשימה הושלמה') && !document.body.innerText.includes('מי עשה מה?')`), true, `${avatarId}: Stage 5 review looped instead of completing`);
    await continueStage('stage5');

    await enterStage('stage6', 1580);
    for (let index = 0; index < 6; index++) {
      const crystalX = await sceneValue('scene.stage6Crystals.find(crystal => !crystal.placed).homeX');
      await teleport(crystalX);
      await pressKey('e');
      const gate = await sceneValue('scene.stage6Carried.task.gate');
      await teleport(gate === 'ai' ? 250 : 1550);
      await waitFor(`window.__promptoriaGame.scene.getScene('Region').stage6Done === ${index + 1}`, `${avatarId}: Stage 6 crystal ${index + 1} failed`);
    }
    await teleport(900);
    await continueStage('stage6');

    await enterStage('boss', 900);
    await waitFor(`document.body.innerText.includes('רגע לפני הקרב')`, `${avatarId}: boss instructions missing`);
    await clickText('מתחילים');
    const bossAnswerPositions = [];
    for (let phase = 0; phase < 3; phase++) {
      await waitFor(`document.body.innerText.includes('קוראים לפני שנלחמים')`, `${avatarId}: boss reading screen ${phase + 1} missing`);
      await sceneValue('scene._telegraphBossProjectile(), true');
      assert.equal(await sceneValue('scene.bossProjectiles.countActive(true)'), 0, `${avatarId}: boss fired while reading phase ${phase + 1}`);
      await clickText('מתחילים את הסיבוב');
      await waitFor(`window.__promptoriaGame.scene.getScene('Region').locked === false`, `${avatarId}: boss round ${phase + 1} did not start`);
      bossAnswerPositions.push(await sceneValue('scene.bossPedestals.findIndex(pedestal => pedestal.source.reliable)'));
      const sourceX = await sceneValue('scene.bossPedestals.find(pedestal => pedestal.source.reliable).x');
      await teleport(sourceX);
      await pressKey('e');
      await waitFor(`window.__promptoriaGame.scene.getScene('Region').bossShielded === false`, `${avatarId}: boss shield ${phase + 1} failed`);
      const attackX = await sceneValue('scene.boss.x - 280');
      await teleport(attackX);
      await sceneValue('scene.facing = 1, true');
      for (let hit = 0; hit < 3; hit++) { await touch('תקיפה'); await delay(300); }
      if (phase < 2) await waitFor(`(() => { const scene = window.__promptoriaGame.scene.getScene('Region'); return scene.bossPhase === ${phase + 1} && scene.bossShielded === true; })()`, `${avatarId}: boss phase ${phase + 2} failed`);
    }
    assert.equal(new Set(bossAnswerPositions).size, 3, `${avatarId}: boss correct source stayed in one position`);
    await continueStage('boss');
    assert.equal(await evaluate(`JSON.parse(localStorage.getItem('promptoria-v2')).bossDone`), true, `${avatarId}: victory was not saved`);
    await pressKey('q');
    await waitFor(`document.body.innerText.includes('אתגר סופי') && document.body.innerText.includes('שומר ההזיות')`, `${avatarId}: boss is missing from the quest log`);
    await clickText('פתח יומן לקחים');
    await waitFor(`document.body.innerText.includes('7/7 נלמדו')`, `${avatarId}: completed lessons are missing from the journal`);
    assert.equal(await evaluate(`document.querySelectorAll('.badge-card.locked').length`), 0, `${avatarId}: completed journal still contains locked lessons`);
    await pressKey('Escape');

    await enterStage('stage1', 220);
    await teleport(120);
    await touch('כניסה לשער');
    await waitFor(`window.__promptoriaGame?.registry.get('activeScene') === 'Town'`, `${avatarId}: touch return portal failed`);
    console.log(`✓ ${avatarId}: clean save, six stages, boss, and touch controls`);
  }

  assert.deepEqual(exceptions, [], `Browser exceptions: ${exceptions.join(', ')}`);
  console.log('Complete clean-save touch run passed for all four characters.');
} finally {
  stop();
}
