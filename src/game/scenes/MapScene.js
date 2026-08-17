import Phaser from 'phaser';
import { getMap } from '@/game/maps';
import MapGenerator from '@/game/MapGenerator';
import { input } from '../inputState';
import { gameEvents } from '../gameEvents';
import { WG_LOCATIONS, WG_OBJECTS } from '@/lib/whisperingGroveQuests';

/**
 * Generic data-driven map scene. Loads any map by id via the MapGenerator and
 * handles player movement, climbing, interaction, monsters and portals.
 */
export default class MapScene extends Phaser.Scene {
  constructor() { super('Map'); }

  init(data) {
    this.mapId = data.mapId;
    this.avatar = data.avatar;
    this.progress = data.progress || {};
    this.muted = false;
    this.reducedMotion = false;
  }

  create() {
    const mapData = getMap(this.mapId);
    if (!mapData) { this.scene.start('Town', { avatar: this.avatar, progress: this.progress }); return; }
    this.mapData = mapData;
    this.H = mapData.height;
    this.facing = 1;
    this.climbing = false;
    this.registry.set('activeScene', 'Map');

    this.Hcam = mapData.height + 320; // margin below ground so the camera can frame the ground higher on screen
    this.cameras.main.setBounds(0, 0, mapData.width, this.Hcam);
    this.physics.world.setBounds(0, 0, mapData.width, this.Hcam);
    this.cameras.main.setZoom(0.7);
    this.cameras.main.setRoundPixels(true);

    this.gen = new MapGenerator(this, mapData).build();

    // Player at the map's spawn point
    const sx = mapData.spawn.x, sy = this.H - mapData.spawn.y;
    this.player = this.physics.add.sprite(sx, sy, 'player_idle')
      .setOrigin(0.5, 1).setScale(1.5).setCollideWorldBounds(true).setBounce(0).setDepth(35);
    this.player.body.setSize(28, 64).setOffset(18, 16);
    this.player.play('player-idle');
    this.dustSprite = this.add.sprite(this.player.x, this.player.y, 'fx_walk_dust')
      .setScale(1.5).setDepth(34).setAlpha(0);

    this._dropTimer = 0;
    // One-way platforms: ground is solid; elevated platforms only block when the
    // player is falling and was above the platform top last frame.
    this.physics.add.collider(this.player, this.gen.platforms, null, (player, platform) => {
      if (platform.getData('solid')) return true;
      if (this._dropTimer > 0) return false;
      if (player.body.velocity.y < 0) return false; // jumping up — pass through
      const prevBottom = player.body.prev.y + player.body.height;
      return prevBottom <= platform.body.y + 2; // was above the top → land
    });

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,E,S,SPACE');
    this.input.keyboard.on('keydown-E', () => this._tryInteract());
    this.input.keyboard.on('keydown-S', () => this._swing());
    this.input.keyboard.on('keydown-J', () => gameEvents.emit('openJournal'));
    this.input.keyboard.on('keydown-UP', () => {
      // ↑ enters a portal when you're not holding a vine/rope (otherwise it climbs).
      if (!this._climbOverlap && this._lastPortal) this._enterPortal(this._lastPortal);
    });

    this._updateCamera(true);
    // Debug overlay (toggle with B) — hidden during normal gameplay
    this.debugText = this.add.text(10, 10, '', { fontSize: '13px', fontFamily: 'monospace', color: '#00ff00', backgroundColor: '#000000cc' }).setScrollFactor(0).setDepth(100).setVisible(false);
    this.input.keyboard.on('keydown-B', () => this.debugText.setVisible(!this.debugText.visible));

    // Whispering-Grove-specific quest content (interact objects + elite spawn).
    // Only built on the grove map; no map art is changed.
    this.isWG = this.mapId === 'whispering_grove';
    this._visitedLocations = new Set();
    this.questObjects = [];
    if (this.isWG) {
      this.questObjects = WG_OBJECTS.map(o => {
        const wy = this.H - o.y;
        const beacon = this.add.sprite(o.x, wy - 70, 'fx_exclamation').setScale(2.5).setDepth(36).play('exclaim');
        return { ...o, wy, beacon };
      });
      this._spawnEliteOff = gameEvents.on('spawnElite', ({ x, y }) => {
        this.gen.spawnElite(x, y);
        gameEvents.emit('subtitle', '⚠ השומר הקדמון התעורר!');
        this._playBlip(200);
      });
      this.events.on('shutdown', () => { if (this._spawnEliteOff) this._spawnEliteOff(); });
    }

    this.events.on('resume', () => {
      input.left = input.right = input.jump = false;
      this.climbing = false;
      if (this.player) this.player.body.setAllowGravity(true);
    });
  }

  update() {
    if (!this.player) return;

    // Current-frame climbable overlap
    this._climbOverlap = null;
    if (this.gen.climbableGroup) {
      this.physics.overlap(this.player, this.gen.climbableGroup, (p, z) => { this._climbOverlap = z; });
    }

    const left = input.left || this.cursors.left.isDown || this.keys.A.isDown;
    const right = input.right || this.cursors.right.isDown || this.keys.D.isDown;
    const climbUp = this.cursors.up.isDown;
    const climbDown = this.cursors.down.isDown;
    const jumpHeld = input.jump || this.cursors.space.isDown || this.keys.SPACE.isDown;
    const jumpPressed = jumpHeld && !this._jumpHeld;
    this._jumpHeld = jumpHeld;
    const onClimbable = !!this._climbOverlap;
    const onGround = this.player.body.blocked.down;
    // Drop through a one-way platform: down + jump while grounded.
    if (jumpPressed && climbDown && onGround) this._dropTimer = 12;
    if (this._dropTimer > 0) this._dropTimer--;

    // Climbing state machine — only grab when the player intentionally presses
    // up/down while overlapping a vine/rope, so jumping past one doesn't freeze.
    if (this._climbCooldown > 0) this._climbCooldown--;
    if (onClimbable && (climbUp || climbDown) && !this.climbing && !(this._climbCooldown > 0)) {
      this.climbing = true;
      this.player.body.setAllowGravity(false);
    }
    if (this.climbing) {
      if (!onClimbable) { this.climbing = false; this.player.body.setAllowGravity(true); }
      else if (climbUp) this.player.setVelocityY(-130);
      else if (climbDown) this.player.setVelocityY(130);
      else this.player.setVelocityY(0); // hang
    }

    // Horizontal
    const speed = this.climbing ? 90 : 180;
    if (left && !right) { this.player.setVelocityX(-speed); this.player.flipX = true; this.facing = -1; }
    else if (right && !left) { this.player.setVelocityX(speed); this.player.flipX = false; this.facing = 1; }
    else if (!this.climbing) { this.player.setVelocityX(0); }

    // Jump (also pops off a vine/rope)
    if (jumpPressed) {
      if (this.climbing) {
        // Leap off the vine/rope: pop up and away in the held/facing direction,
        // with a short cooldown so you don't instantly re-grab the same vine.
        this.climbing = false;
        this.player.body.setAllowGravity(true);
        const jdir = left ? -1 : right ? 1 : this.facing;
        this.player.setVelocityY(-500);
        this.player.setVelocityX(jdir * 240);
        this._climbCooldown = 18;
        this._playBlip(520);
      }
      else if (onGround) { this.player.setVelocityY(-540); this._playBlip(520); }
    }

    // Animation
    let next = 'player-idle';
    if (this.climbing) next = 'player-climb';
    else if (!onGround) next = 'player-jump';
    else if (Math.abs(this.player.body.velocity.x) > 5) next = 'player-run';
    if (this.player.anims.currentAnim?.key !== next) {
      this.player.anims.play(next, true);
      this._syncBodyOffset();
    }

    // Walk dust
    if (onGround && left !== right && !this.climbing) {
      this.dustSprite.setPosition(this.player.x, this.player.y);
      this.dustSprite.setAlpha(0.8).play('dust', true);
    } else this.dustSprite.setAlpha(0);

    // Monsters
    this.gen.updateMonsters();

    // Quest reach zones — emit once per location when the player enters.
    if (this.isWG) {
      // Emit reach for any zone the player is currently inside, throttled. The
      // provider dedups per-objective, so this also catches the case where the
      // player was already in a zone before the reach objective became active.
      this._reachTimer = (this._reachTimer || 0) + 1;
      if (this._reachTimer % 20 === 0) {
        for (const [id, z] of Object.entries(WG_LOCATIONS)) {
          const inX = z.xMin != null ? (this.player.x >= z.xMin && this.player.x <= z.xMax) : true;
          const inY = z.yMax != null ? (this.player.y <= z.yMax) : true;
          if (inX && inY) gameEvents.emit('reach', id);
        }
      }
    }

    // Proximity: NPC, chest, portal, quest object
    let nearNPC = null, nearChest = null, nearPortal = null, nearQuestObject = null;
    this.gen.npcs.forEach(n => {
      if (Math.abs(n.x - this.player.x) < 70 && Math.abs(n.y - this.player.y) < 110) nearNPC = n;
    });
    this.gen.chests.forEach(c => {
      if (!c.opened && Math.abs(c.x - this.player.x) < 70 && Math.abs(c.y - this.player.y) < 80) nearChest = c;
    });
    this.gen.portals.forEach(p => {
      if (Math.abs(p.x - this.player.x) < 70 && Math.abs(p.y - this.player.y) < 160) nearPortal = p;
    });
    (this.questObjects || []).forEach(o => {
      if (o.beacon && o.beacon.alpha > 0 && Math.abs(o.x - this.player.x) < 60 && Math.abs(o.wy - this.player.y) < 90) nearQuestObject = o;
    });

    if (nearNPC !== this._lastNPC || nearChest !== this._lastChest || nearPortal !== this._lastPortal || nearQuestObject !== this._lastQuestObject) {
      this._lastNPC = nearNPC; this._lastChest = nearChest; this._lastPortal = nearPortal; this._lastQuestObject = nearQuestObject;
      gameEvents.emit('nearby', {
        npc: nearNPC ? nearNPC.npcKey : null,
        portal: nearPortal ? nearPortal.id : null,
        chest: nearChest ? nearChest.id : null,
        questObject: nearQuestObject ? nearQuestObject.id : null,
        locked: false,
      });
    }

    if (input.interact) { this._tryInteract(); input.interact = false; }
    if (input.swing) { this._swing(); input.swing = false; }

    this._updateCamera();
    if (this.debugText && this.debugText.visible) {
      const cam = this.cameras.main;
      const vw = cam.width / cam.zoom, vh = cam.height / cam.zoom;
      this.debugText.setText([
        `Player World: (${Math.round(this.player.x)}, ${Math.round(this.player.y)})`,
        `Camera: (${Math.round(cam.scrollX)}, ${Math.round(cam.scrollY)})`,
        `Player Screen: (${Math.round(this.player.x - cam.scrollX)}, ${Math.round(this.player.y - cam.scrollY)})`,
        `Viewport: ${Math.round(vw)}x${Math.round(vh)}`,
      ].join('\n'));
    }
    this._pt = (this._pt || 0) + 1;
    if (this._pt % 15 === 0) gameEvents.emit('player', { x: this.player.x, y: this.player.y });
  }

  // Explicit world-space camera follow. The player is framed at ~40% from the
  // left and ~60% from the top, clamped to the (extended) world bounds.
  _updateCamera(snap = false) {
    const cam = this.cameras.main;
    const vw = cam.width / cam.zoom;
    const vh = cam.height / cam.zoom;
    let tx = this.player.x - vw * 0.40;
    let ty = this.player.y - vh * 0.60;
    tx = Phaser.Math.Clamp(tx, 0, Math.max(0, this.mapData.width - vw));
    ty = Phaser.Math.Clamp(ty, 0, Math.max(0, this.Hcam - vh));
    if (snap) { cam.scrollX = tx; cam.scrollY = ty; }
    else {
      cam.scrollX = Phaser.Math.Linear(cam.scrollX, tx, 0.12);
      cam.scrollY = Phaser.Math.Linear(cam.scrollY, ty, 0.12);
    }
  }

  _syncBodyOffset() {
    const f = this.player.frame;
    if (!f) return;
    this.player.body.setOffset((f.realWidth - 28) / 2, f.realHeight - 64);
  }

  _tryInteract() {
    if (this._lastNPC) { this._playBlip(330); gameEvents.emit('interact', { npcKey: this._lastNPC.npcKey }); }
    else if (this._lastQuestObject) {
      const o = this._lastQuestObject;
      if (o.beacon) { o.beacon.setAlpha(0).stop(); }
      this._playBlip(550);
      gameEvents.emit('interactObject', { id: o.id, x: o.x, y: o.wy });
    }
    else if (this._lastChest) { this._openChest(this._lastChest); }
    else if (this._lastPortal) { this._enterPortal(this._lastPortal); }
  }

  _openChest(c) {
    if (c.opened) return;
    c.opened = true;
    c.sprite.play('chest_open');
    this._playBlip(660);
    gameEvents.emit('collect', { id: 'chest_' + c.id, text: '🎉 ארגז אוצר ביער הלחישות!' });
  }

  _enterPortal(p) {
    const dest = p.destination;
    // The road to Whispering Grove 02 stays locked until the 6-stage chain is done.
    if (p.id === 'exit_wg_01' && !(this.progress && this.progress.completed && this.progress.completed.includes('training'))) {
      gameEvents.emit('subtitle', 'הדרך ליער הלחישות 02 נעולה — השלימו את 6 המשימות אצל דאטה.');
      return;
    }
    this._playBlip(440);
    if (dest.map === 'town') {
      this.scene.start('Town', { avatar: this.avatar, progress: this.progress, fromRegion: 'training' });
    } else if (getMap(dest.map)) {
      this.scene.start('Map', { mapId: dest.map, avatar: this.avatar, progress: this.progress });
    } else {
      gameEvents.emit('subtitle', 'המפה הבאה בקרוב…');
    }
  }

  _swing() {
    if (this._swinging) return;
    this._swinging = true;
    this._playBlip(280);
    const cx = this.player.x + this.facing * 34, cy = this.player.y - 44;
    const fx = this.add.graphics().setDepth(13);
    fx.lineStyle(5, 0x06b6d4, 1);
    fx.beginPath();
    fx.arc(cx, cy, 30, this.facing > 0 ? -0.9 : Math.PI - 0.9, this.facing > 0 ? 0.9 : Math.PI + 0.9, false);
    fx.strokePath();
    this.tweens.add({ targets: fx, alpha: { from: 1, to: 0 }, duration: 250, onComplete: () => fx.destroy() });

    this.gen.monsters.forEach(m => {
      if (!m.getData('alive') || !m.active) return;
      if (Phaser.Math.Distance.Between(m.x, m.y, cx, cy) < 70) {
        const hp = (m.getData('hp') || 1) - 1;
        m.setData('hp', hp);
        if (hp > 0) {
          this._playBlip(500);
          const bs = m.getData('baseScale') || 2;
          this.tweens.add({ targets: m, scaleX: bs * 1.15, scaleY: bs * 1.15, duration: 80, yoyo: true });
          this._floatText(m.x, m.y - 40, '!', '#fca5a5');
          return;
        }
        m.setData('alive', false);
        this._playBlip(700);
        const isElite = !!m.getData('elite');
        const type = m.getData('type');
        const spawn = m.getData('spawn');
        this.tweens.add({ targets: m, alpha: 0, scaleX: 0.2, scaleY: 0.2, duration: 300, onComplete: () => m.destroy() });
        if (isElite) {
          gameEvents.emit('eliteDefeated');
          gameEvents.emit('subtitle', '✨ הבסת את השומר הקדמון!');
        } else {
          gameEvents.emit('kill', { type });
          gameEvents.emit('subtitle', '✨ הבסת יצור יער!');
          if (spawn) this.time.delayedCall(6000, () => this.gen.respawn(spawn));
        }
        this._floatText(m.x, m.y - 40, isElite ? 'שומר!' : '+1', '#fde047');
      }
    });

    this.tweens.add({
      targets: this.player, angle: { from: 0, to: this.facing * -15 }, duration: 90, yoyo: true, ease: 'Quad.out',
      onComplete: () => { this.player.setAngle(0); this._swinging = false; }
    });
  }

  _floatText(x, y, text, color) {
    const t = this.add.text(x, y, text, { fontSize: '20px', fontFamily: 'Arial', color, stroke: '#000000', strokeThickness: 4, fontStyle: 'bold' }).setOrigin(0.5).setDepth(50);
    this.tweens.add({ targets: t, y: y - 50, alpha: 0, duration: 800, ease: 'Sine.out', onComplete: () => t.destroy() });
  }

  _playBlip(freq) {
    if (this.muted) return;
    try {
      const ac = this._ac || (this._ac = new (window.AudioContext || window.webkitAudioContext)());
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = freq; o.type = 'square'; o.connect(g); g.connect(ac.destination);
      g.gain.setValueAtTime(0.06, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.12);
      o.start(); o.stop(ac.currentTime + 0.12);
    } catch (e) {}
  }
}