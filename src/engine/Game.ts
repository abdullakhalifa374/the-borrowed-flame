import { AudioEngine } from '../audio/AudioEngine';
import { BATTLES } from '../data/battles';
import { DIALOGUES } from '../data/dialogues';
import { getLoreNode, SHARD_MEMORIES } from '../data/lore';
import { ROOMS } from '../data/world';
import { createFreshGameState, SaveManager } from '../storage/SaveManager';
import { DialogueChoice, DialogueLine, EndingId, GameState, MetaProgress, MusicThemeId, Rect, RoomDef, SettingsState } from '../types';
import { ModalKind, UIManager } from '../ui/UIManager';
import { BattleEngine, BattleResult } from './BattleEngine';
import { PROLOGUE_SLIDES, PrologueRenderer } from './PrologueScene';
import { WorldRenderer } from './WorldRenderer';

type Mode = 'title' | 'prologue' | 'explore' | 'dialogue' | 'battle' | 'ending';

interface InteractTarget {
  x: number;
  y: number;
  label: string;
  onTrigger: () => void;
}

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private ui: UIManager;
  private audio: AudioEngine;
  private renderer: WorldRenderer;
  private prologueRenderer = new PrologueRenderer();
  private prologueIndex = 0;

  private meta: MetaProgress;
  private state: GameState | null = null;
  private mode: Mode = 'title';
  private activeModal: ModalKind = null;
  private battle: BattleEngine | null = null;

  private soulSight = false;
  private transitioning = false;
  private keys = new Set<string>();
  private dashPressed = false;
  private confirmPressed = false;
  private shiftPressed = false;
  private teaPressed = false;
  private touchMove = { x: 0, y: 0 };
  private dpadPointerId: number | null = null;
  private dpadOrigin = { x: 0, y: 0 };
  private isTouchDevice = false;
  private titleSelectedIdx = 0;
  private titleSkyOverride: 'auto' | 'dawn' | 'dusk' = 'auto';
  private savedMasterVol = 0.85;
  private activeMusicTheme: MusicThemeId = 'title';
  private viewW = 960;
  private viewH = 540;
  private lastCanvasDpr = 1;
  private prevPadButtons: boolean[] = [];

  // Camera & Shake
  private camera = { x: 0, y: 0, shakeX: 0, shakeY: 0, shakeTimer: 0, shakeMag: 0 };
  private stepAccum = 0;

  // Dialogue state
  private dialogueQueue: DialogueLine[] = [];
  private dialogueIndex = 0;
  private dialogueCharIndex = 0;
  private dialogueCharAccum = 0;
  private dialogueFinishedLine = false;
  private dialogueLineTriggered = false;
  private dialogueSelectedChoice = 0;

  private nearestInteract: InteractTarget | null = null;
  private lastPromptLabel: string | null = null;
  private lastTime = 0;
  private autoSaveTimer = 0;

  constructor(canvas: HTMLCanvasElement, uiRoot: HTMLElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.meta = SaveManager.loadMeta();
    this.audio = new AudioEngine(this.meta.settings);
    this.renderer = new WorldRenderer();
    this.isTouchDevice =
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches;
    this.syncTouchClass();

    this.ui = new UIManager(uiRoot, {
      onNewGame: (slotId) => this.startNewGame(slotId),
      onContinueSlot: (slotId) => this.loadGame(slotId),
      onDeleteSlot: (slotId) => SaveManager.deleteSlot(slotId),
      onToggleSoulSight: () => this.toggleSoulSight(),
      onTalkAuren: () => this.talkToAuren(),
      onInteract: () => this.triggerInteract(),
      onOpenModal: (m) => this.setModal(m),
      onUpdateSettings: (s, persist = true) => this.updateSettings(s, persist),
      onAdvanceDialogue: () => this.advanceDialogue(),
      onChooseDialogue: (c) => this.chooseDialogue(c),
      onReturnTitle: () => this.enterTitle(),
      onStartEpilogue: () => this.startEpilogue(),
      onSaveNow: () => this.saveNow(true),
      onAdvancePrologue: () => this.advancePrologue(),
      onSkipPrologue: () => this.finishPrologue(),
      onUnlockAudio: () => {
        this.audio.unlock();
        if (this.mode === 'title') this.renderTitleView();
      },
      onBattleDash: () => {
        this.dashPressed = true;
      },
      onToggleMute: () => this.toggleMute(),
      onToggleTitleSky: () => this.toggleTitleSky(),
      onPlayMusicBoxTrack: (theme) => this.playMusicBoxTrack(theme),
      onExportSave: () => this.exportSaveBackup(),
      onImportSave: (raw) => this.importSaveBackup(raw),
      onDismissBattleGuide: () => this.dismissBattleGuide(),
      onPauseBattle: () => {
        if (this.mode === 'battle' && !this.activeModal) this.setModal('pause');
      },
    });

    this.bindInput();
    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());
    window.addEventListener('orientationchange', () => window.setTimeout(() => this.handleResize(), 80));
    window.visualViewport?.addEventListener('resize', () => this.handleResize());
    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      new ResizeObserver(() => this.handleResize()).observe(this.canvas.parentElement);
    }

    this.enterTitle();
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  private handleResize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width > 0 ? rect.width : window.innerWidth));
    const h = Math.max(1, Math.round(rect.height > 0 ? rect.height : window.innerHeight));
    const bufW = Math.floor(w * dpr);
    const bufH = Math.floor(h * dpr);
    this.viewW = w;
    this.viewH = h;
    if (this.canvas.width !== bufW || this.canvas.height !== bufH || this.lastCanvasDpr !== dpr) {
      this.canvas.width = bufW;
      this.canvas.height = bufH;
      this.lastCanvasDpr = dpr;
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private resetMovementInputs(): void {
    this.keys.clear();
    this.dpadPointerId = null;
    this.touchMove.x = 0;
    this.touchMove.y = 0;
    this.dashPressed = false;
    this.confirmPressed = false;
    this.shiftPressed = false;
    this.teaPressed = false;
    this.syncStickVisuals(false, 0, 0);
  }

  private syncStickVisuals(active: boolean, knobDx: number, knobDy: number): void {
    const floatStick = document.getElementById('floating-stick') as HTMLElement | null;
    if (floatStick) {
      if (active) {
        floatStick.style.display = 'block';
        floatStick.style.left = `${this.dpadOrigin.x}px`;
        floatStick.style.top = `${this.dpadOrigin.y}px`;
        const floatKnob = floatStick.querySelector('.touch-knob') as HTMLElement | null;
        if (floatKnob) floatKnob.style.transform = `translate(${knobDx}px, ${knobDy}px)`;
      } else {
        floatStick.style.display = 'none';
        const floatKnob = floatStick.querySelector('.touch-knob') as HTMLElement | null;
        if (floatKnob) floatKnob.style.transform = 'translate(0px, 0px)';
      }
    }
    document.querySelectorAll('.touch-dpad').forEach((pad) => {
      pad.classList.toggle('is-floating', active);
      const knob = pad.querySelector('.touch-knob') as HTMLElement | null;
      if (knob) {
        knob.style.transform = active
          ? `translate(${knobDx * 0.78}px, ${knobDy * 0.78}px)`
          : 'translate(0px, 0px)';
      }
    });
  }

  private bindInput(): void {
    const unlockAudio = () => {
      if (!this.audio.isUnlocked()) {
        this.audio.unlock();
      }
    };
    window.addEventListener('touchstart', unlockAudio, { passive: true });
    window.addEventListener('touchend', unlockAudio, { passive: true });
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('click', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    window.addEventListener('blur', () => this.resetMovementInputs());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.resetMovementInputs();
    });

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }
      this.keys.add(code);

      if (this.activeModal) {
        if (this.activeModal === 'battle_guide') {
          if (code === 'Space' || code === 'Enter' || code === 'KeyE' || code === 'Escape') {
            this.dismissBattleGuide();
          }
          return;
        }
        if (code === 'Escape' || (code === 'KeyJ' && this.activeModal === 'journal') || (code === 'KeyM' && this.activeModal === 'map')) {
          this.setModal(null);
        }
        return;
      }

      if (this.mode === 'title') {
        const btns = this.ui.getTitleMenuButtons();
        if (btns.length > 0) {
          if (code === 'ArrowUp' || code === 'KeyW') {
            this.titleSelectedIdx = (this.titleSelectedIdx - 1 + btns.length) % btns.length;
            this.audio.playSfx('ui_hover');
            this.ui.updateTitleSelection(this.titleSelectedIdx);
            return;
          }
          if (code === 'ArrowDown' || code === 'KeyS') {
            this.titleSelectedIdx = (this.titleSelectedIdx + 1) % btns.length;
            this.audio.playSfx('ui_hover');
            this.ui.updateTitleSelection(this.titleSelectedIdx);
            return;
          }
          if (code === 'Enter' || code === 'Space' || code === 'KeyE') {
            btns[this.titleSelectedIdx]?.click();
            return;
          }
        }
        return;
      }

      if (this.mode === 'prologue') {
        if (code === 'KeyE' || code === 'Space' || code === 'Enter' || code === 'KeyZ') {
          this.advancePrologue();
        } else if (code === 'Escape') {
          this.finishPrologue();
        }
        return;
      }

      if (this.mode === 'dialogue') {
        if (code === 'Escape') {
          this.setModal('pause');
          return;
        }
        const line = this.dialogueQueue[this.dialogueIndex];
        const avail = line && this.state
          ? (line.choices ?? []).filter((c) => !c.condition || c.condition(this.state!))
          : [];
        if (this.dialogueFinishedLine && avail.length > 0 && this.state) {
          if (code === 'ArrowUp' || code === 'KeyW') {
            this.dialogueSelectedChoice = (this.dialogueSelectedChoice - 1 + avail.length) % avail.length;
            this.audio.playSfx('ui_hover');
            this.ui.renderDialogue(line, line.text, true, this.state, this.dialogueSelectedChoice);
            return;
          }
          if (code === 'ArrowDown' || code === 'KeyS') {
            this.dialogueSelectedChoice = (this.dialogueSelectedChoice + 1) % avail.length;
            this.audio.playSfx('ui_hover');
            this.ui.renderDialogue(line, line.text, true, this.state, this.dialogueSelectedChoice);
            return;
          }
          if (code === 'Digit1' && avail[0]) { this.chooseDialogue(avail[0]); return; }
          if (code === 'Digit2' && avail[1]) { this.chooseDialogue(avail[1]); return; }
          if (code === 'Digit3' && avail[2]) { this.chooseDialogue(avail[2]); return; }
          if (code === 'KeyE' || code === 'Space' || code === 'Enter' || code === 'KeyZ') {
            this.chooseDialogue(avail[this.dialogueSelectedChoice] ?? avail[0]);
            return;
          }
        } else if (code === 'KeyE' || code === 'Space' || code === 'Enter' || code === 'KeyZ') {
          this.advanceDialogue();
        }
        return;
      }

      if (this.mode === 'battle' && this.battle) {
        if (code === 'Escape') {
          this.setModal('pause');
          return;
        }
        if (code === 'Space') {
          this.dashPressed = true;
        }
        if (code === 'KeyE' || code === 'Enter' || code === 'KeyZ') {
          this.confirmPressed = true;
        }
        if (code === 'KeyQ' || code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX') {
          this.shiftPressed = true;
        }
        if (code === 'KeyR') {
          this.teaPressed = true;
        }
        return;
      }

      if (this.mode === 'explore') {
        if (code === 'KeyE' || code === 'Enter' || code === 'Space' || code === 'KeyZ') {
          this.triggerInteract();
        } else if (code === 'KeyQ' || code === 'KeyX') {
          this.toggleSoulSight();
        } else if (code === 'KeyT') {
          this.talkToAuren();
        } else if (code === 'KeyJ') {
          this.setModal('journal');
        } else if (code === 'KeyM') {
          this.setModal('map');
        } else if (code === 'Escape') {
          this.setModal('pause');
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    // PPSSPP-style Floating Dynamic Origin + Follow Analog Stick (Explore & Fight!)
    const JOY_MAX_R = 38;
    const JOY_DEADZONE = 2.5;
    const JOY_FOLLOW_R = 46;

    const updateStickFromEvent = (e: PointerEvent) => {
      let dx = e.clientX - this.dpadOrigin.x;
      let dy = e.clientY - this.dpadOrigin.y;
      let dist = Math.hypot(dx, dy);

      // Floating follow when thumb drifts beyond outer follow radius
      if (dist > JOY_FOLLOW_R) {
        const excess = dist - JOY_FOLLOW_R;
        this.dpadOrigin.x += (dx / dist) * excess;
        this.dpadOrigin.y += (dy / dist) * excess;
        const headerBottom =
          this.mode === 'battle'
            ? (document.querySelector('.astrolabe-header')?.getBoundingClientRect().bottom ?? 64) + 28
            : 64;
        this.dpadOrigin.x = Math.max(20, Math.min(this.viewW * 0.56, this.dpadOrigin.x));
        this.dpadOrigin.y = Math.max(headerBottom, Math.min(this.viewH - 18, this.dpadOrigin.y));
        dx = e.clientX - this.dpadOrigin.x;
        dy = e.clientY - this.dpadOrigin.y;
        dist = Math.hypot(dx, dy);
      }

      if (dist <= JOY_DEADZONE) {
        this.touchMove.x = 0;
        this.touchMove.y = 0;
        this.syncStickVisuals(true, dx, dy);
        return;
      }

      const clamped = Math.min(JOY_MAX_R, dist);
      const norm = (clamped - JOY_DEADZONE) / (JOY_MAX_R - JOY_DEADZONE);
      const mag = Math.pow(Math.max(0, Math.min(1, norm)), 0.85);
      const ux = dx / dist;
      const uy = dy / dist;
      this.touchMove.x = ux * mag;
      this.touchMove.y = uy * mag;
      this.syncStickVisuals(true, ux * clamped, uy * clamped);
    };

    const resetDpad = () => {
      this.dpadPointerId = null;
      this.touchMove.x = 0;
      this.touchMove.y = 0;
      this.syncStickVisuals(false, 0, 0);
    };

    document.addEventListener('pointerdown', (e) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Tap anywhere outside choices/dialogue box to advance dialogue smoothly on touch screens
      if (
        this.mode === 'dialogue' &&
        !this.activeModal &&
        !target.closest('button, a, .dialogue-choices, .dialogue-frame')
      ) {
        this.advanceDialogue();
        return;
      }

      if (this.activeModal || this.transitioning) return;
      if (this.mode !== 'explore' && this.mode !== 'battle') return;
      if (this.dpadPointerId !== null) return;

      const isExplicitPad = !!target.closest('.touch-dpad');
      if (!isExplicitPad) {
        if (!this.shouldShowTouch() && e.pointerType !== 'touch') return;
        if (
          target.closest(
            'button, a, input, select, .hud-crest, .hud-task-card, .hud-actions, .touch-btns, .astro-touch-btns, .astrolabe-header, .dialogue-frame, .modal-card'
          )
        ) {
          return;
        }
        if (e.clientX > this.viewW * 0.56) return;
        if (this.mode === 'battle') {
          const headerBottom = document.querySelector('.astrolabe-header')?.getBoundingClientRect().bottom ?? 0;
          if (e.clientY < headerBottom) return;
        }
      }

      this.dpadPointerId = e.pointerId;
      this.dpadOrigin.x = e.clientX;
      this.dpadOrigin.y = e.clientY;
      try {
        (target as Element).setPointerCapture?.(e.pointerId);
      } catch {
        // ignore if unsupported
      }
      updateStickFromEvent(e);
    });

    window.addEventListener(
      'pointermove',
      (e) => {
        if (this.dpadPointerId !== null && e.pointerId === this.dpadPointerId) {
          updateStickFromEvent(e);
        }
      },
      { passive: true }
    );

    window.addEventListener('pointerup', (e) => {
      if (this.dpadPointerId !== null && e.pointerId === this.dpadPointerId) {
        resetDpad();
      }
    });

    window.addEventListener('pointercancel', (e) => {
      if (this.dpadPointerId !== null && e.pointerId === this.dpadPointerId) {
        resetDpad();
      }
    });
  }

  private syncTouchClass(): void {
    document.body.classList.toggle('is-touch', this.shouldShowTouch());
  }

  private isDawnUnlocked(): boolean {
    return this.meta.endingsSeen.includes('dawn') || this.meta.endingsSeen.includes('echo');
  }

  private isTitleDawnSky(): boolean {
    if (!this.isDawnUnlocked()) return false;
    return this.titleSkyOverride !== 'dusk';
  }

  private setMusicTheme(theme: MusicThemeId): void {
    this.activeMusicTheme = theme;
    this.audio.setTheme(theme);
  }

  private renderTitleView(): void {
    this.ui.renderTitle(this.meta, {
      isTouch: this.shouldShowTouch(),
      isMuted: this.meta.settings.masterVolume <= 0.001,
      isDawnSky: this.isTitleDawnSky(),
      canToggleSky: this.isDawnUnlocked(),
      selectedIdx: this.titleSelectedIdx,
    });
  }

  private toggleMute(): void {
    this.audio.unlock();
    const cur = this.meta.settings.masterVolume;
    if (cur > 0.001) {
      this.savedMasterVol = cur;
      this.updateSettings({ ...this.meta.settings, masterVolume: 0 });
    } else {
      this.updateSettings({ ...this.meta.settings, masterVolume: this.savedMasterVol > 0.05 ? this.savedMasterVol : 0.85 });
    }
    if (this.mode === 'title') this.renderTitleView();
  }

  private toggleTitleSky(): void {
    if (!this.isDawnUnlocked()) return;
    this.titleSkyOverride = this.isTitleDawnSky() ? 'dusk' : 'dawn';
    this.audio.setAmbience(this.isTitleDawnSky() ? 'wind' : 'ocean');
    this.audio.playSfx('ui_hover');
    if (this.mode === 'title') this.renderTitleView();
  }

  private playMusicBoxTrack(theme: MusicThemeId): void {
    this.audio.unlock();
    const nextTheme: MusicThemeId = this.activeMusicTheme === theme && theme !== 'title' ? 'title' : theme;
    this.setMusicTheme(nextTheme);
    this.audio.playSfx('ui_hover');
    if (this.activeModal === 'memories') {
      this.ui.updateMusicBoxPlaying(this.activeMusicTheme);
    }
  }

  private exportSaveBackup(): void {
    const json = SaveManager.exportAllJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'borrowed-flame-save.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    this.audio.playSfx('ui_select');
    this.ui.showToast('Backup Exported', 'Saved borrowed-flame-save.json locally.');
  }

  private importSaveBackup(raw: string): void {
    const res = SaveManager.importAllJSON(raw);
    if (!res.ok) {
      this.audio.playSfx('puzzle_fail');
      this.ui.showToast('Import Failed', res.error ?? 'Could not restore backup file.');
      return;
    }
    this.meta = SaveManager.loadMeta();
    this.audio.updateSettings(this.meta.settings);
    this.syncTouchClass();
    this.audio.playSfx('puzzle_ok');
    this.ui.showToast(
      'Backup Restored',
      res.importedSlots > 0
        ? `Restored ${res.importedSlots} local save slot${res.importedSlots > 1 ? 's' : ''} and endings.`
        : 'Restored settings and ending progress.'
    );
    if (this.mode !== 'title') {
      if (this.state) {
        const reloaded = SaveManager.loadSlot(this.state.slotId);
        if (reloaded) {
          this.activeModal = null;
          this.ui.renderModal(null, null, this.meta);
          this.loadGame(reloaded.slotId);
          return;
        }
      }
      this.enterTitle();
      return;
    }
    this.renderTitleView();
    if (this.activeModal) {
      this.ui.renderModal(this.activeModal, this.state, this.meta, {
        isTouch: this.shouldShowTouch(),
        inBattle: false,
        activeMusicTheme: this.activeMusicTheme,
      });
    }
  }

  private dismissBattleGuide(): void {
    if (this.state) {
      this.state.flags['seen_battle_guide'] = true;
      SaveManager.saveSlot(this.state);
    }
    this.setModal(null);
  }

  private enterTitle(): void {
    this.mode = 'title';
    this.activeModal = null;
    this.battle = null;
    this.soulSight = false;
    this.titleSelectedIdx = 0;
    this.syncTouchClass();
    this.setMusicTheme('title');
    this.audio.setAmbience(this.isTitleDawnSky() ? 'wind' : 'ocean');
    this.ui.renderModal(null, null, this.meta);
    this.renderTitleView();
  }

  private syncMetaFlags(state: GameState): void {
    if (this.meta.completedRuns > 0) state.flags['ng_plus_run'] = true;
    if (this.meta.endingsSeen.includes('amber')) state.flags['seen_amber_ever'] = true;
    if (this.meta.endingsSeen.includes('iron')) state.flags['seen_iron_ever'] = true;
  }

  private startNewGame(slotId: number): void {
    this.audio.unlock();
    this.audio.playSfx('ui_select');
    this.state = createFreshGameState(slotId, this.meta.settings.gentleFlame);
    this.syncMetaFlags(this.state);
    SaveManager.saveSlot(this.state);
    this.startPrologue();
  }

  private startPrologue(): void {
    this.mode = 'prologue';
    this.prologueIndex = 0;
    this.audio.unlock();
    this.setMusicTheme('prologue');
    this.audio.setAmbience('ocean');
    this.ui.renderPrologue(this.prologueIndex, PROLOGUE_SLIDES.length, PROLOGUE_SLIDES[0], this.shouldShowTouch());
  }

  private advancePrologue(): void {
    if (this.mode !== 'prologue') return;
    this.audio.unlock();
    this.audio.playSfx('ui_select');
    this.prologueIndex += 1;
    if (this.prologueIndex >= PROLOGUE_SLIDES.length) {
      this.finishPrologue();
    } else {
      this.ui.renderPrologue(this.prologueIndex, PROLOGUE_SLIDES.length, PROLOGUE_SLIDES[this.prologueIndex], this.shouldShowTouch());
    }
  }

  private finishPrologue(): void {
    if (!this.state) return;
    this.audio.playSfx('bell_great');
    this.enterRoom(this.state.roomId, this.state.playerX, this.state.playerY, false);
  }

  private loadGame(slotId: number): void {
    this.audio.unlock();
    const loaded = SaveManager.loadSlot(slotId);
    if (!loaded) {
      this.startNewGame(slotId);
      return;
    }
    this.audio.playSfx('ui_select');
    this.state = loaded;
    this.syncMetaFlags(this.state);
    this.enterRoom(loaded.roomId, loaded.playerX, loaded.playerY, true);
  }

  private startEpilogue(): void {
    if (!this.state) return;
    this.state.epilogueMode = true;
    this.soulSight = false;
    this.enterRoom('wharf_pier', 640, 360, true);
    this.ui.showToast('First Morning', 'Walk the sunlit Wharf and Village of Lyr to speak with your friends.');
  }

  private enterRoom(roomId: string, x: number, y: number, immediate = false): void {
    if (!this.state) return;
    const room = ROOMS[roomId];
    if (!room) return;

    const applyRoom = () => {
      if (!this.state) return;
      this.resetMovementInputs();
      this.state.roomId = roomId;
      this.state.playerX = x;
      this.state.playerY = y;
      if (!this.state.visitedRooms.includes(roomId)) {
        this.state.visitedRooms.push(roomId);
      }
      const shouldPlayEnterDialogue =
        !!room.enterDialogueId && (!room.enterFlag || !this.state.flags[room.enterFlag]);
      if (room.enterFlag) {
        this.state.flags[room.enterFlag] = true;
      }

      this.mode = 'explore';
      this.battle = null;
      this.renderer.snapCompanion(x, y);
      this.setMusicTheme(this.state.epilogueMode ? 'dawn' : room.music);
      this.audio.setAmbience(this.state.epilogueMode ? 'wind' : room.ambience);

      this.refreshExploreHud();
      this.ui.showAreaBanner(room.name, this.state.epilogueMode ? 'Sunlight Over the Vale' : room.subtitle);
      this.saveNow(false);

      if (shouldPlayEnterDialogue && room.enterDialogueId) {
        this.startDialogue(room.enterDialogueId);
      }
    };

    if (immediate) {
      applyRoom();
      return;
    }

    this.transitioning = true;
    this.ui.setCurtain(true);
    window.setTimeout(() => {
      applyRoom();
      window.setTimeout(() => {
        this.ui.setCurtain(false);
        this.transitioning = false;
      }, 160);
    }, 340);
  }

  private shouldShowTouch(): boolean {
    if (this.meta.settings.showTouchControls === 'always') return true;
    if (this.meta.settings.showTouchControls === 'off') return false;
    return this.isTouchDevice;
  }

  private refreshExploreHud(): void {
    if (!this.state || this.mode !== 'explore') return;
    this.ui.renderExploreHud(this.state, this.soulSight, this.nearestInteract?.label ?? null, this.shouldShowTouch());
    this.lastPromptLabel = this.nearestInteract?.label ?? null;
  }

  private toggleSoulSight(): void {
    if (!this.state || this.mode !== 'explore' || this.state.epilogueMode) return;
    this.soulSight = !this.soulSight;
    this.audio.playSfx('soul_toggle');
    this.refreshExploreHud();
  }

  private talkToAuren(): void {
    if (!this.state || this.mode !== 'explore') return;
    const room = ROOMS[this.state.roomId];
    if (this.state.epilogueMode && room?.id !== 'wharf_pier' && room?.id !== 'lyr_square') {
      this.startDialogue('epilogue_reflect');
      return;
    }
    if (room?.aurenCommentId) {
      this.startDialogue(room.aurenCommentId);
    }
  }

  private setModal(modal: ModalKind): void {
    if (modal !== null) {
      this.resetMovementInputs();
    }
    if (modal === null && this.mode === 'battle' && (this.activeModal === 'settings' || this.activeModal === 'controls')) {
      this.activeModal = 'pause';
      this.audio.playSfx('ui_hover');
      this.ui.renderModal('pause', this.state, this.meta, {
        isTouch: this.shouldShowTouch(),
        inBattle: true,
        activeMusicTheme: this.activeMusicTheme,
      });
      return;
    }
    this.activeModal = modal;
    this.audio.playSfx(modal ? 'ui_select' : 'ui_hover');
    this.ui.renderModal(modal, this.state, this.meta, {
      isTouch: this.shouldShowTouch(),
      inBattle: this.mode === 'battle',
      activeMusicTheme: this.activeMusicTheme,
    });
  }

  private updateSettings(s: SettingsState, persist = true): void {
    this.meta.settings = s;
    this.audio.updateSettings(s);
    if (persist) SaveManager.saveMeta(this.meta);
    this.syncTouchClass();
    if (this.state) {
      const prevMax = this.state.maxHp;
      const nextMax = s.gentleFlame ? 150 : 100;
      if (nextMax !== prevMax && prevMax > 0) {
        const ratio = this.state.hp / prevMax;
        this.state.maxHp = nextMax;
        this.state.hp = Math.max(1, Math.min(nextMax, Math.round(ratio * nextMax)));
      }
      if (this.mode === 'explore') this.refreshExploreHud();
    }
    if (this.battle) {
      this.battle.updateSettings(s);
    }
    if (this.mode === 'title') {
      this.renderTitleView();
    }
  }

  private saveNow(notify: boolean): void {
    if (!this.state) return;
    SaveManager.saveSlot(this.state);
    if (notify) {
      this.audio.playSfx('ui_select');
      this.ui.showToast('Journey Remembered', `Saved locally to Slot ${this.state.slotId}.`);
    }
  }

  // ================= DIALOGUE SYSTEM =================
  private startDialogue(scriptId: string): void {
    if (!this.state) return;
    const script = DIALOGUES[scriptId];
    if (!script) return;
    const lines = typeof script.lines === 'function' ? script.lines(this.state) : script.lines;
    if (!lines || lines.length === 0) return;

    this.resetMovementInputs();
    this.mode = 'dialogue';
    this.dialogueQueue = lines;
    this.dialogueIndex = 0;
    this.beginDialogueLine();
  }

  private beginDialogueLine(): void {
    if (!this.state) return;
    const line = this.dialogueQueue[this.dialogueIndex];
    if (!line) {
      this.endDialogue();
      return;
    }
    this.dialogueCharIndex = 0;
    this.dialogueCharAccum = 0;
    this.dialogueFinishedLine = false;
    this.dialogueLineTriggered = false;
    this.dialogueSelectedChoice = 0;

    this.applyLineSideEffects(line);
    this.ui.renderDialogue(line, '', false, this.state, 0);
  }

  private applyLineSideEffects(line: DialogueLine): void {
    if (!this.state || this.dialogueLineTriggered) return;
    this.dialogueLineTriggered = true;

    if (line.setFlags) {
      for (const f of line.setFlags) {
        this.state.flags[f] = true;
        if (f === 'crypt_unlocked' && !this.meta.secretCryptUnlockedEver) {
          this.meta.secretCryptUnlockedEver = true;
          SaveManager.saveMeta(this.meta);
        }
      }
    }
    if (line.delta) {
      if (line.delta.empathy) this.state.empathy += line.delta.empathy;
      if (line.delta.reliance) this.state.reliance += line.delta.reliance;
      if (line.delta.resolve) this.state.resolve += line.delta.resolve;
      if (line.delta.hp) this.state.hp = Math.max(1, Math.min(this.state.maxHp, this.state.hp + line.delta.hp));
      if (line.delta.tea) this.state.teaCount = Math.max(0, Math.min(this.state.maxTea, line.delta.tea));
    }
    if (line.unlockLore) {
      for (const lid of line.unlockLore) this.unlockLore(lid);
    }
    if (line.ringBell && !this.state.bellsRung.includes(line.ringBell)) {
      this.state.bellsRung.push(line.ringBell);
      // Cumulative sample-accurate resonant bell chord: 1 note -> ... -> full 5-note Dawn chord!
      const chordNotes = [50, 57, 62, 66, 69];
      const count = Math.min(5, this.state.bellsRung.length);
      this.audio.playBellChord(chordNotes.slice(0, count), 0.19, 4.8, 0.52);
      this.renderer.triggerBellWave(this.state.playerX, this.state.playerY);
      this.triggerShake(6, 0.7);
      this.ui.triggerFlash('gold');
      this.ui.pulseHudChip('bell');
      this.ui.showToast('Bell Awakened', `Bell ${line.ringBell} of 5 now resonates across the Vale.`);
      this.saveNow(false);
    }
    if (line.effect === 'shake') this.triggerShake(7, 0.4);
    if (line.effect === 'flash_gold') this.ui.triggerFlash('gold');
    if (line.effect === 'flash_white') this.ui.triggerFlash('white');
    if (line.effect === 'fade_slow') {
      this.ui.setCurtain(true);
      window.setTimeout(() => this.ui.setCurtain(false), 750);
    }
    if (line.effect === 'bell_toll' && !line.ringBell) this.audio.playSfx('bell_great');
    if (line.effect === 'heal') {
      this.audio.playSfx('heal');
      this.saveNow(false);
    }
  }

  private unlockLore(loreId: string): void {
    if (!this.state) return;
    if (this.state.loreUnlocked.includes(loreId)) return;
    this.state.loreUnlocked.push(loreId);
    const node = getLoreNode(loreId);
    if (node) {
      this.audio.playSfx('shard');
      this.ui.pulseHudChip('lore');
      this.ui.showToast('Constellation Star Lit', node.title);
    }
  }

  private advanceDialogue(): void {
    if (!this.state || this.mode !== 'dialogue') return;
    const line = this.dialogueQueue[this.dialogueIndex];
    if (!line) {
      this.endDialogue();
      return;
    }

    if (!this.dialogueFinishedLine) {
      this.dialogueCharIndex = line.text.length;
      this.dialogueFinishedLine = true;
      this.ui.renderDialogue(line, line.text, true, this.state);
      return;
    }

    // If choices are present, wait for player to click a choice
    const availChoices = (line.choices ?? []).filter((c) => !c.condition || c.condition(this.state!));
    if (availChoices.length > 0) return;

    this.audio.playSfx('ui_hover');

    // Check line-end actions
    if (line.triggerEnding) {
      this.triggerEnding(line.triggerEnding);
      return;
    }
    if (line.startBattle) {
      this.ui.clearDialogue();
      this.startBattle(line.startBattle);
      return;
    }
    if (line.teleport) {
      this.ui.clearDialogue();
      this.enterRoom(line.teleport.room, line.teleport.x, line.teleport.y);
      return;
    }
    if (line.nextScript) {
      this.startDialogue(line.nextScript);
      return;
    }

    this.dialogueIndex += 1;
    if (this.dialogueIndex < this.dialogueQueue.length) {
      this.beginDialogueLine();
    } else {
      this.endDialogue();
    }
  }

  private chooseDialogue(choice: DialogueChoice): void {
    if (!this.state) return;
    this.audio.playSfx('ui_select');
    if (choice.setFlags) {
      for (const f of choice.setFlags) this.state.flags[f] = true;
    }
    if (choice.delta) {
      if (choice.delta.empathy) this.state.empathy += choice.delta.empathy;
      if (choice.delta.reliance) this.state.reliance += choice.delta.reliance;
      if (choice.delta.resolve) this.state.resolve += choice.delta.resolve;
      if (choice.delta.hp) this.state.hp = Math.min(this.state.maxHp, this.state.hp + choice.delta.hp);
    }
    if (choice.unlockLore) {
      for (const l of choice.unlockLore) this.unlockLore(l);
    }
    if (choice.triggerEnding) {
      this.triggerEnding(choice.triggerEnding);
      return;
    }
    if (choice.startBattle) {
      this.ui.clearDialogue();
      this.startBattle(choice.startBattle);
      return;
    }
    if (choice.next) {
      this.startDialogue(choice.next);
      return;
    }
    this.endDialogue();
  }

  private endDialogue(): void {
    this.ui.clearDialogue();
    this.mode = 'explore';
    this.refreshExploreHud();
  }

  // ================= BATTLE SYSTEM =================
  private startBattle(battleId: string): void {
    if (!this.state) return;
    const def = BATTLES[battleId];
    if (!def) return;

    this.resetMovementInputs();
    this.mode = 'battle';
    this.activeMusicTheme = def.music;
    this.battle = new BattleEngine(
      def,
      this.state,
      this.meta.settings,
      this.audio,
      () => {
        if (this.battle) this.ui.renderBattleHud(this.battle, this.shouldShowTouch());
      },
      (result) => this.onBattleComplete(def.id, result)
    );
    this.ui.renderBattleHud(this.battle, this.shouldShowTouch());
    if (!this.state.flags['seen_battle_guide']) {
      this.setModal('battle_guide');
    }
  }

  private onBattleComplete(battleId: string, res: BattleResult): void {
    this.resetMovementInputs();
    if (!this.state) return;
    const def = BATTLES[battleId];
    const room = ROOMS[this.state.roomId];

    if (res.outcome === 'defeated') {
      // Gentle compassionate recovery · never punish or wipe save!
      this.state.hp = this.state.maxHp;
      this.state.teaCount = Math.max(this.state.teaCount, 2);
      this.battle = null;
      this.mode = 'explore';
      if (room) this.setMusicTheme(room.music);
      this.refreshExploreHud();
      this.ui.showToast('Auren Caught You', 'Warmth restored. Take a breath and face them again when ready.');
      return;
    }

    this.state.hp = Math.max(Math.round(this.state.maxHp * 0.4), res.endingHp);
    this.state.teaCount = this.battle?.teaCount ?? this.state.teaCount;
    this.state.invokeCount += res.invokeUsed;
    this.state.reliance += res.invokeUsed * 2;
    this.state.empathy += res.empathyGained;
    this.state.resolve += res.resolveGained;

    if (res.outcome === 'soothed') {
      if (!this.state.soothedSpirits.includes(battleId)) this.state.soothedSpirits.push(battleId);
      for (const f of def.onSootheFlags) this.state.flags[f] = true;
    } else {
      if (!this.state.shatteredSpirits.includes(battleId)) this.state.shatteredSpirits.push(battleId);
      for (const f of def.onShatterFlags) this.state.flags[f] = true;
    }

    if (def.unlockLoreOnWin) {
      for (const l of def.unlockLoreOnWin) this.unlockLore(l);
    }

    this.battle = null;
    this.mode = 'explore';
    if (room) this.setMusicTheme(def.isFinale ? 'finale_3' : room.music);
    this.saveNow(false);

    const postDialogue = res.outcome === 'soothed' ? def.onSootheDialogue : def.onShatterDialogue;
    if (postDialogue) {
      this.startDialogue(postDialogue);
    } else {
      this.refreshExploreHud();
    }
  }

  private triggerEnding(ending: EndingId): void {
    if (!this.state) return;
    this.ui.clearDialogue();
    this.ui.setTouchControlsVisible(false);
    this.mode = 'ending';
    this.state.flags['ending_triggered'] = true;
    this.state.activeEnding = ending;
    this.meta = SaveManager.recordEnding(ending, this.state.playTimeSeconds);
    SaveManager.saveSlot(this.state);

    if (ending === 'dawn' || ending === 'echo') {
      this.setMusicTheme('dawn');
      this.audio.setAmbience('wind');
    } else {
      this.setMusicTheme('title');
      this.audio.setAmbience('ocean');
    }

    this.ui.renderEnding(ending, this.state, this.meta);
  }

  // ================= INTERACTIONS & PUZZLES =================
  private triggerInteract(): void {
    if (this.mode !== 'explore' || !this.nearestInteract) return;
    this.audio.playSfx('ui_select');
    this.nearestInteract.onTrigger();
  }

  private handleChimeRing(chimeIndex: number, midi: number, x: number, y: number): void {
    if (!this.state) return;
    this.audio.playBellTone(midi, 3.6, 0.72);
    this.renderer.triggerBellWave(x, y);

    if (this.state.flags['chime_puzzle_solved']) {
      this.ui.showToast('Viaduct Chime', 'The bronze note rings clearly through the rain.');
      return;
    }

    this.state.chimeSequence.push(chimeIndex);
    if (this.state.chimeSequence.length > 3) {
      this.state.chimeSequence.shift();
    }

    const seq = this.state.chimeSequence;
    if (seq.length === 3 && seq[0] === 1 && seq[1] === 3 && seq[2] === 2) {
      this.state.flags['chime_puzzle_solved'] = true;
      this.audio.playSfx('puzzle_ok');
      this.triggerShake(5, 0.45);
      this.unlockLore('lore_chime_prayer');
      this.ui.showToast('Chord Complete!', 'Low → High → Middle! The eastern Viaduct gate unseals!');
      this.saveNow(false);
    } else {
      const names = ['', 'Low', 'Middle', 'High'];
      this.ui.showToast('Chime Struck', `Resonating: ${seq.map((n) => names[n]).join(' → ')}`);
    }
  }

  private collectShard(shardId: string): void {
    if (!this.state || this.state.shardsFound.includes(shardId)) return;
    this.state.shardsFound.push(shardId);
    this.state.hp = Math.min(this.state.maxHp, this.state.hp + 15);
    this.audio.playSfx('shard');
    this.ui.pulseHudChip('shard');
    const mem = SHARD_MEMORIES[shardId];
    this.ui.showToast(
      mem ? `${mem.title} (${this.state.shardsFound.length}/12)` : `Memory Shard (${this.state.shardsFound.length}/12)`,
      mem ? `"${mem.line}"` : `${this.state.shardsFound.length} / 12 crystallized echoes collected.`
    );
    this.saveNow(false);
    this.refreshExploreHud();
  }

  private triggerShake(mag: number, duration: number): void {
    if (!this.meta.settings.screenShake) return;
    this.camera.shakeMag = mag;
    this.camera.shakeTimer = duration;
  }

  // ================= MAIN LOOP =================
  private pollGamepad(): void {
    if (!navigator.getGamepads) return;
    const pad = Array.from(navigator.getGamepads()).find((p) => p && p.connected);
    if (!pad) {
      this.prevPadButtons = [];
      return;
    }

    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !this.prevPadButtons[idx];

    if (justPressed(9)) {
      if (this.activeModal === 'battle_guide') this.dismissBattleGuide();
      else if (this.activeModal) this.setModal(null);
      else if (this.mode === 'explore' || this.mode === 'battle' || this.mode === 'dialogue') this.setModal('pause');
    } else if (this.activeModal) {
      if (justPressed(1)) {
        if (this.activeModal === 'battle_guide') this.dismissBattleGuide();
        else this.setModal(null);
      } else if (justPressed(0) && this.activeModal === 'battle_guide') {
        this.dismissBattleGuide();
      }
    } else if (this.mode === 'title') {
      const btns = this.ui.getTitleMenuButtons();
      if (btns.length > 0) {
        if (justPressed(12)) {
          this.titleSelectedIdx = (this.titleSelectedIdx - 1 + btns.length) % btns.length;
          this.audio.playSfx('ui_hover');
          this.ui.updateTitleSelection(this.titleSelectedIdx);
        } else if (justPressed(13)) {
          this.titleSelectedIdx = (this.titleSelectedIdx + 1) % btns.length;
          this.audio.playSfx('ui_hover');
          this.ui.updateTitleSelection(this.titleSelectedIdx);
        } else if (justPressed(0)) {
          btns[this.titleSelectedIdx]?.click();
        }
      }
    } else if (this.mode === 'prologue') {
      if (justPressed(0)) this.advancePrologue();
      else if (justPressed(1)) this.finishPrologue();
    } else if (this.mode === 'dialogue') {
      const line = this.dialogueQueue[this.dialogueIndex];
      const avail = line && this.state ? (line.choices ?? []).filter((c) => !c.condition || c.condition(this.state!)) : [];
      if (this.dialogueFinishedLine && avail.length > 0 && this.state) {
        if (justPressed(12)) {
          this.dialogueSelectedChoice = (this.dialogueSelectedChoice - 1 + avail.length) % avail.length;
          this.audio.playSfx('ui_hover');
          this.ui.renderDialogue(line, line.text, true, this.state, this.dialogueSelectedChoice);
        } else if (justPressed(13)) {
          this.dialogueSelectedChoice = (this.dialogueSelectedChoice + 1) % avail.length;
          this.audio.playSfx('ui_hover');
          this.ui.renderDialogue(line, line.text, true, this.state, this.dialogueSelectedChoice);
        } else if (justPressed(0)) {
          this.chooseDialogue(avail[this.dialogueSelectedChoice] ?? avail[0]);
        }
      } else if (justPressed(0)) {
        this.advanceDialogue();
      }
    } else if (this.mode === 'battle' && this.battle) {
      if (justPressed(0)) this.confirmPressed = true;
      if (justPressed(1)) this.dashPressed = true;
      if (justPressed(2)) this.shiftPressed = true;
      if (justPressed(3)) this.teaPressed = true;
    } else if (this.mode === 'explore') {
      if (justPressed(0)) this.triggerInteract();
      if (justPressed(2)) this.toggleSoulSight();
      if (justPressed(3)) this.talkToAuren();
      if (justPressed(8)) this.setModal('map');
    }

    this.prevPadButtons = pad.buttons.map((b) => Boolean(b.pressed));
  }

  private loop(now: number): void {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    // Keep backing canvas pixel-locked to rendered CSS size on mobile orientation / URL-bar shifts
    const cw = Math.max(1, Math.round(this.canvas.clientWidth || window.innerWidth));
    const ch = Math.max(1, Math.round(this.canvas.clientHeight || window.innerHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cw !== this.viewW || ch !== this.viewH || dpr !== this.lastCanvasDpr) {
      this.handleResize();
    }
    const w = this.viewW;
    const h = this.viewH;

    this.pollGamepad();

    if (this.mode === 'title') {
      if (this.isTitleDawnSky()) {
        this.renderer.renderEndingDawnScene(this.ctx, w, h, dt);
      } else {
        this.renderer.renderTitleScene(this.ctx, w, h, dt);
      }
    } else if (this.mode === 'ending') {
      const isDawn = this.state?.activeEnding === 'dawn' || this.state?.activeEnding === 'echo';
      const dawnFn = (this.renderer as unknown as { renderEndingDawnScene?: (c: CanvasRenderingContext2D, ww: number, hh: number, d: number) => void }).renderEndingDawnScene;
      if (isDawn && typeof dawnFn === 'function') {
        dawnFn.call(this.renderer, this.ctx, w, h, dt);
      } else {
        this.renderer.renderTitleScene(this.ctx, w, h, dt);
      }
    } else if (this.mode === 'prologue') {
      this.prologueRenderer.render(this.ctx, w, h, dt, this.prologueIndex);
    } else if (this.mode === 'battle' && this.battle) {
      if (!this.activeModal) {
        const { mx, my } = this.readMovementVector();
        this.battle.update(dt, w, h, {
          mx,
          my,
          dashPressed: this.dashPressed,
          confirmPressed: this.confirmPressed,
          shiftPressed: this.shiftPressed,
          teaPressed: this.teaPressed,
          touchTarget: null,
        });
      }
      this.dashPressed = false;
      this.confirmPressed = false;
      this.shiftPressed = false;
      this.teaPressed = false;
      this.battle.render(this.ctx, w, h);
    } else if (this.state) {
      const room = ROOMS[this.state.roomId];
      if (room) {
        if (!this.activeModal) {
          this.state.playTimeSeconds += dt;
          this.autoSaveTimer += dt;
          if (this.autoSaveTimer > 30) {
            this.autoSaveTimer = 0;
            SaveManager.saveSlot(this.state);
          }
        }

        let isMoving = false;
        if (this.mode === 'explore' && !this.activeModal && !this.transitioning) {
          isMoving = this.updateExploration(dt, room);
        } else if (this.mode === 'dialogue') {
          this.updateDialogueTypewriter(dt);
          this.ui.updatePortraitTick(now / 1000, !this.dialogueFinishedLine);
        }

        this.updateCamera(dt, w, h, room);
        this.renderer.renderWorld(this.ctx, w, h, dt, room, this.state, this.soulSight, this.camera, isMoving);
      }
    }

    requestAnimationFrame((t) => this.loop(t));
  }

  private readMovementVector(): { mx: number; my: number } {
    let mx = this.touchMove.x;
    let my = this.touchMove.y;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) my -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) my += 1;

    const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()) : [];
    const pad = pads.find((p) => p && p.connected);
    if (pad) {
      if (Math.abs(pad.axes[0] ?? 0) > 0.2) mx += pad.axes[0];
      if (Math.abs(pad.axes[1] ?? 0) > 0.2) my += pad.axes[1];
      if (pad.buttons[14]?.pressed) mx -= 1;
      if (pad.buttons[15]?.pressed) mx += 1;
      if (pad.buttons[12]?.pressed) my -= 1;
      if (pad.buttons[13]?.pressed) my += 1;
    }

    const len = Math.hypot(mx, my);
    if (len > 1) {
      mx /= len;
      my /= len;
    }
    return { mx, my };
  }

  private updateExploration(dt: number, room: RoomDef): boolean {
    if (!this.state) return false;
    const { mx, my } = this.readMovementVector();
    const isMoving = Math.abs(mx) > 0.05 || Math.abs(my) > 0.05;

    if (isMoving) {
      if (Math.abs(mx) > Math.abs(my)) {
        this.state.playerDir = mx < 0 ? 'left' : 'right';
      } else {
        this.state.playerDir = my < 0 ? 'up' : 'down';
      }

      const rawMag = Math.min(1, Math.hypot(mx, my));
      const brisk = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
      const speed = brisk ? 284 : this.dpadPointerId !== null ? 210 + rawMag * 46 : 210;
      const nx = this.state.playerX + mx * speed * dt;
      const ny = this.state.playerY + my * speed * dt;

      if (!this.collides(nx, this.state.playerY, room)) {
        this.state.playerX = nx;
      }
      if (!this.collides(this.state.playerX, ny, room)) {
        this.state.playerY = ny;
      }

      this.stepAccum += dt;
      if (this.stepAccum > (brisk ? 0.24 : 0.32)) {
        this.stepAccum = 0;
        const surface =
          room.floorTheme === 'cathedral_water' || room.floorTheme === 'quiet_sea'
            ? 'water'
            : room.floorTheme === 'wharf_wood' || room.floorTheme === 'teahouse_wood'
            ? 'wood'
            : room.floorTheme === 'reed_marsh'
            ? 'marsh'
            : room.floorTheme === 'orchard_glass'
            ? 'glass'
            : 'stone';
        this.audio.playSfx('step', surface);
      }
    }

    if (!isMoving) {
      this.stepAccum = Math.min(this.stepAccum, 0.08);
    }

    // Check room exits
    for (const ex of room.exits) {
      if (
        this.state.playerX > ex.x &&
        this.state.playerX < ex.x + ex.w &&
        this.state.playerY > ex.y &&
        this.state.playerY < ex.y + ex.h
      ) {
        if (ex.flagRequired && !this.state.flags[ex.flagRequired]) {
          // Push player cleanly outside exit bounds along inward normal (prevents mobile infinite-loop!)
          const cx = ex.x + ex.w / 2;
          const cy = ex.y + ex.h / 2;
          if (cy < room.height * 0.25) this.state.playerY = ex.y + ex.h + 18;
          else if (cy > room.height * 0.75) this.state.playerY = ex.y - 18;
          else if (cx < room.width * 0.25) this.state.playerX = ex.x + ex.w + 18;
          else this.state.playerX = ex.x - 18;
          if (ex.lockedDialogueId) this.startDialogue(ex.lockedDialogueId);
          return false;
        }
        this.enterRoom(ex.targetRoom, ex.targetX, ex.targetY);
        return false;
      }
    }

    // Find nearest interactable NPC or Prop
    let best: InteractTarget | null = null;
    let bestDist = 78;

    for (const npc of room.npcs) {
      if (npc.soulOnly && !this.soulSight) continue;
      if (npc.flagRequired && !this.state.flags[npc.flagRequired]) continue;
      if (npc.flagHidden && this.state.flags[npc.flagHidden]) continue;
      const d = Math.hypot(npc.x - this.state.playerX, npc.y - this.state.playerY);
      if (d < bestDist) {
        bestDist = d;
        best = {
          x: npc.x,
          y: npc.y,
          label: `Speak with ${npc.name}`,
          onTrigger: () => this.startDialogue(npc.dialogueId),
        };
      }
    }

    for (const p of room.props) {
      if (p.soulOnly && !this.soulSight) continue;
      if (p.flagRequired && !this.state.flags[p.flagRequired]) continue;
      if (p.flagHidden && this.state.flags[p.flagHidden]) continue;
      if (p.shardId && this.state.shardsFound.includes(p.shardId)) continue;
      if (!p.interactId && !p.shardId) continue;

      const d = Math.hypot(p.x - this.state.playerX, p.y - this.state.playerY);
      const reach = p.kind === 'banquet_table' ? 120 : p.kind === 'great_bell' ? 105 : 78;
      if (d < reach && d < bestDist) {
        bestDist = d;
        if (p.shardId) {
          const sid = p.shardId;
          best = {
            x: p.x,
            y: p.y,
            label: 'Gather Memory Shard',
            onTrigger: () => this.collectShard(sid),
          };
        } else if (p.kind === 'chime_bell' && p.chimeIndex && p.chimeNote) {
          const idx = p.chimeIndex;
          const note = p.chimeNote;
          best = {
            x: p.x,
            y: p.y,
            label: `Strike ${p.label ?? 'Chime'}`,
            onTrigger: () => this.handleChimeRing(idx, note, p.x, p.y),
          };
        } else if (p.interactId) {
          const id = p.interactId;
          best = {
            x: p.x,
            y: p.y,
            label: p.label ?? 'Inspect',
            onTrigger: () => this.startDialogue(id),
          };
        }
      }
    }

    this.nearestInteract = best;
    const nextLabel = best?.label ?? null;
    if (nextLabel !== this.lastPromptLabel) {
      this.lastPromptLabel = nextLabel;
      this.ui.updateInteractPrompt(nextLabel, this.shouldShowTouch());
    }

    return isMoving;
  }

  private collides(px: number, py: number, room: RoomDef): boolean {
    if (!this.state) return true;
    const r = 13;
    const hitRect = (rc: Rect) => px + r > rc.x && px - r < rc.x + rc.w && py + r > rc.y && py - r < rc.y + rc.h;

    if (px < r || py < r || px > room.width - r || py > room.height - r) return true;
    for (const w of room.walls) {
      if (hitRect(w)) return true;
    }

    // Soul Sight Bridges: rebuilt & always walkable in Epilogue Mode!
    // Otherwise block chasm when Soul Sight is OFF (with padded edge margin so player never snags!)
    if (room.soulBridges && !this.soulSight && !this.state.epilogueMode) {
      for (const b of room.soulBridges) {
        const currentlyInside =
          this.state.playerX + r >= b.x - 4 &&
          this.state.playerX - r <= b.x + b.w + 4 &&
          this.state.playerY + r >= b.y - 4 &&
          this.state.playerY - r <= b.y + b.h + 4;
        if (!currentlyInside && hitRect(b)) return true;
      }
    }

    for (const p of room.props) {
      if (!p.solid) continue;
      if (p.soulOnly && !this.soulSight) continue;
      if (p.flagRequired && !this.state.flags[p.flagRequired]) continue;
      if (p.flagHidden && this.state.flags[p.flagHidden]) continue;
      const halfW = p.kind === 'banquet_table' ? 118 : p.kind === 'boat' ? 46 : p.kind === 'bookshelf' ? 40 : 20;
      const halfH = p.kind === 'banquet_table' ? 28 : p.kind === 'boat' ? 16 : 16;
      if (Math.abs(px - p.x) < halfW + r * 0.6 && Math.abs(py - p.y) < halfH + r * 0.6) {
        return true;
      }
    }
    return false;
  }

  private updateCamera(dt: number, w: number, h: number, room: RoomDef): void {
    if (!this.state) return;
    let targetX = this.state.playerX - w / 2;
    let targetY = this.state.playerY - h / 2;

    if (room.width <= w) targetX = -(w - room.width) / 2;
    else targetX = Math.max(0, Math.min(room.width - w, targetX));

    if (room.height <= h) targetY = -(h - room.height) / 2;
    else targetY = Math.max(0, Math.min(room.height - h, targetY));

    this.camera.x += (targetX - this.camera.x) * Math.min(1, dt * 8);
    this.camera.y += (targetY - this.camera.y) * Math.min(1, dt * 8);

    if (this.camera.shakeTimer > 0) {
      this.camera.shakeTimer = Math.max(0, this.camera.shakeTimer - dt);
      const scale = this.camera.shakeTimer * 2;
      this.camera.shakeX = (Math.random() - 0.5) * 2 * this.camera.shakeMag * Math.min(1, scale);
      this.camera.shakeY = (Math.random() - 0.5) * 2 * this.camera.shakeMag * Math.min(1, scale);
    } else {
      this.camera.shakeX = 0;
      this.camera.shakeY = 0;
    }
  }

  private updateDialogueTypewriter(dt: number): void {
    if (!this.state || this.dialogueFinishedLine) return;
    const line = this.dialogueQueue[this.dialogueIndex];
    if (!line) return;

    const charsPerSec =
      this.meta.settings.textSpeed === 'fast' ? 68 : this.meta.settings.textSpeed === 'slow' ? 28 : 44;
    this.dialogueCharAccum += dt * charsPerSec;

    let changed = false;
    while (this.dialogueCharAccum >= 1 && this.dialogueCharIndex < line.text.length) {
      const ch = line.text[this.dialogueCharIndex];
      const rem = line.text.slice(this.dialogueCharIndex);
      const stopIdx = rem.search(/[.!?]/);
      const sentenceSeg = stopIdx >= 0 ? rem.slice(0, stopIdx + 1) : rem.slice(0, 16);
      const moodHint = sentenceSeg.includes('?') ? 'question' : sentenceSeg.includes('!') ? 'exclaim' : 'normal';
      this.dialogueCharIndex += 1;
      const pauseUnits =
        ch === '.' || ch === '!' || ch === '?'
          ? 5
          : ch === ',' || ch === ';' || ch === ':'
          ? 2.6
          : 1;
      this.dialogueCharAccum -= pauseUnits;
      this.audio.playVoiceBlip(line.voice, ch, moodHint);
      changed = true;
    }

    if (this.dialogueCharIndex >= line.text.length) {
      this.dialogueFinishedLine = true;
      changed = true;
    }

    if (changed) {
      this.ui.renderDialogue(
        line,
        line.text.slice(0, this.dialogueCharIndex),
        this.dialogueFinishedLine,
        this.state,
        this.dialogueSelectedChoice
      );
    }
  }
}
