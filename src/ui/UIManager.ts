import { LORE_NODES, SHARD_MEMORIES } from '../data/lore';
import { getTasks } from '../data/tasks';
import { ROOMS } from '../data/world';
import { BattleEngine } from '../engine/BattleEngine';
import { drawPortrait } from '../engine/PortraitRenderer';
import { PrologueSlide } from '../engine/PrologueScene';
import { SaveManager } from '../storage/SaveManager';
import { DialogueChoice, DialogueLine, EndingId, GameState, MetaProgress, MusicThemeId, SettingsState } from '../types';
import { ICONS } from './Icons';

export type ModalKind =
  | 'journal'
  | 'map'
  | 'settings'
  | 'pause'
  | 'slots'
  | 'memories'
  | 'controls'
  | 'battle_guide'
  | null;

export interface TitleRenderOptions {
  isTouch: boolean;
  isMuted: boolean;
  isDawnSky: boolean;
  canToggleSky: boolean;
  selectedIdx: number;
}

export interface ModalRenderOptions {
  isTouch?: boolean;
  inBattle?: boolean;
  activeMusicTheme?: MusicThemeId;
}

export interface UIHooks {
  onNewGame: (slotId: number) => void;
  onContinueSlot: (slotId: number) => void;
  onDeleteSlot: (slotId: number) => void;
  onToggleSoulSight: () => void;
  onTalkAuren: () => void;
  onInteract: () => void;
  onOpenModal: (modal: ModalKind) => void;
  onUpdateSettings: (s: SettingsState, persist?: boolean) => void;
  onAdvanceDialogue: () => void;
  onChooseDialogue: (choice: DialogueChoice) => void;
  onReturnTitle: () => void;
  onStartEpilogue: () => void;
  onSaveNow: () => void;
  onAdvancePrologue: () => void;
  onSkipPrologue: () => void;
  onUnlockAudio: () => void;
  onBattleDash: () => void;
  onToggleMute: () => void;
  onToggleTitleSky: () => void;
  onPlayMusicBoxTrack: (theme: MusicThemeId) => void;
  onExportSave: () => void;
  onImportSave: (raw: string) => void;
  onDismissBattleGuide: () => void;
  onPauseBattle: () => void;
}

const MUSIC_BOX_TRACKS: Array<{ id: Exclude<MusicThemeId, 'silent'>; title: string; subtitle: string }> = [
  { id: 'title', title: 'Lantern Over Still Water', subtitle: 'Title Theme · Solo Cello & Felt Piano' },
  { id: 'prologue', title: 'Before the Fifth Bell', subtitle: 'Prologue · Chamber Elegy' },
  { id: 'wharf', title: 'The Drowned Wharf', subtitle: 'Region I · Rain & Timber' },
  { id: 'village', title: 'Ashen Village of Lyr', subtitle: 'Region II · Hearth & Plucked Harp' },
  { id: 'viaduct', title: 'Clockwork Viaduct', subtitle: 'Region III · Frozen Pendulum' },
  { id: 'orchard', title: 'The Glass Orchard', subtitle: 'Region IV · Celesta Reflections' },
  { id: 'cathedral', title: 'The Sunken Cathedral', subtitle: 'Region V · Flooded Nave' },
  { id: 'battle', title: 'Bell-Astrolabe Duel', subtitle: 'Encounter · Urgent Strings & Piano' },
  { id: 'finale_1', title: 'Quiet Sea (Movement I)', subtitle: 'Finale · Threshold of Dusk' },
  { id: 'finale_2', title: 'Quiet Sea (Movement II)', subtitle: 'Finale · Radiant Grief' },
  { id: 'finale_3', title: 'Quiet Sea (Movement III)', subtitle: 'Finale · Letting Go' },
  { id: 'dawn', title: 'First Morning Over the Vale', subtitle: 'Epilogue · Sunlit Chamber' },
];

const ENDING_HINTS: Record<EndingId, { label: string; hint: string }> = {
  dawn: {
    label: 'Ending I',
    hint: 'Reach the final bell with compassion and an open hand.',
  },
  echo: {
    label: 'True Ending',
    hint: 'Seek the hidden chamber beneath the flooded stones and carry its silver promise to the end.',
  },
  amber: {
    label: 'Ending II',
    hint: 'Lean deeply on borrowed warmth and choose to keep the twilight unbroken.',
  },
  iron: {
    label: 'Ending III',
    hint: 'Refuse borrowed light and shatter what stands in your path.',
  },
};

const ENDING_TEXTS: Record<EndingId, { label: string; title: string; poem: string; dawnTheme: boolean; canEpilogue: boolean }> = {
  dawn: {
    label: 'Ending I · Resolution',
    title: 'The Dawn Belongs to You',
    poem: `The fifth bell rings clear across the mirror sea.
Auren lowers their blade of light, smiles once, and steps beyond the horizon, unburdened at last.

Far behind you, the clouds above the Vale fracture into rose and pale gold.
The brass lantern hangs cool and empty at your hip.
Your hands are smaller than a Keeper's, and completely your own.`,
    dawnTheme: true,
    canEpilogue: true,
  },
  echo: {
    label: 'True Ending · The Unspoken Promise',
    title: 'Past the Quiet Tide',
    poem: `You speak Lyra's silver words into the starlit air, and ring the Great Bell together.
For one radiant heartbeat, across the shining water, a second lantern rises on the far shore to meet Auren halfway.

When morning finally breaks over the Vale of Still Bells, you do not feel left behind.
You carry no ghost: only the warmth of having loved someone well enough to walk them to the door.`,
    dawnTheme: true,
    canEpilogue: true,
  },
  amber: {
    label: 'Ending II · Stillness',
    title: 'Amber Twilight',
    poem: `You step away from the Great Bell and fold both hands around the cracked brass lantern.
Auren's golden flame settles gently back beside your heart: warm, protective, eternal.

The sun remains one finger-width above the sea.
Nothing will ever hurt you here, and nothing will ever change.
Sometimes, on quiet nights, you still wonder what morning would have felt like on your face.`,
    dawnTheme: false,
    canEpilogue: false,
  },
  iron: {
    label: 'Ending III · Alone',
    title: 'Ashes of Iron',
    poem: `The cracked lantern shatters against the bronze rim.
Without a farewell, the twilight tears open into a pale, wind-scoured dawn.

Time moves again in the Vale of Still Bells.
You proved you never needed anyone's borrowed light, yet as you walk back toward the harbor,
your footsteps sound strangely loud in the empty morning air.`,
    dawnTheme: false,
    canEpilogue: false,
  },
};

export class UIManager {
  private root: HTMLElement;
  private hooks: UIHooks;
  private curtainEl: HTMLDivElement;
  private toastStackEl: HTMLDivElement;
  private areaBannerEl: HTMLDivElement;
  private mainLayerEl: HTMLDivElement;
  private promptLayerEl: HTMLDivElement;
  private touchLayerEl: HTMLDivElement;
  private flashLayerEl: HTMLDivElement;
  private modalLayerEl: HTMLDivElement;

  private portraitCanvas: HTMLCanvasElement | null = null;
  private activeDialogueLine: DialogueLine | null = null;
  private dialogueChoicesShownKey = '';
  private selectedLoreId: string = LORE_NODES[0].id;
  private memoriesTab: 'endings' | 'music' = 'endings';
  private pendingPulse: 'bell' | 'shard' | 'lore' | null = null;
  private bannerTimeout: number | null = null;
  private battleHudBuilt = false;
  private isTouchCached = false;
  private lastFocusedEl: HTMLElement | null = null;

  constructor(root: HTMLElement, hooks: UIHooks) {
    this.root = root;
    this.hooks = hooks;
    this.root.innerHTML = '';

    this.mainLayerEl = document.createElement('div');
    this.mainLayerEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;';

    this.promptLayerEl = document.createElement('div');
    this.promptLayerEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:22;';

    this.touchLayerEl = document.createElement('div');
    this.touchLayerEl.className = 'touch-controls';
    this.touchLayerEl.style.display = 'none';
    this.touchLayerEl.innerHTML = `
      <div class="touch-dpad" id="touch-dpad"><div class="touch-knob" id="touch-knob"></div></div>
      <div class="touch-btns">
        <button class="touch-action-btn" id="touch-soul">Soul</button>
        <button class="touch-action-btn" id="touch-act">Act</button>
      </div>
    `;
    const bindTouchBtn = (selector: string, fn: () => void) => {
      const btn = this.touchLayerEl.querySelector(selector);
      if (!btn) return;
      let tappedAt = 0;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        tappedAt = performance.now();
        fn();
      });
      btn.addEventListener('click', () => {
        if (performance.now() - tappedAt > 400) fn();
      });
    };
    bindTouchBtn('#touch-soul', () => this.hooks.onToggleSoulSight());
    bindTouchBtn('#touch-act', () => this.hooks.onInteract());

    const floatingStick = document.createElement('div');
    floatingStick.id = 'floating-stick';
    floatingStick.className = 'floating-stick';
    floatingStick.style.display = 'none';
    floatingStick.innerHTML = '<div class="touch-knob"></div>';

    this.areaBannerEl = document.createElement('div');
    this.areaBannerEl.className = 'area-banner';

    this.toastStackEl = document.createElement('div');
    this.toastStackEl.className = 'toast-stack';

    this.flashLayerEl = document.createElement('div');
    this.flashLayerEl.className = 'screen-flash';

    this.modalLayerEl = document.createElement('div');
    this.modalLayerEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:60;';

    this.curtainEl = document.createElement('div');
    this.curtainEl.className = 'curtain';

    this.root.append(
      this.mainLayerEl,
      this.promptLayerEl,
      this.touchLayerEl,
      floatingStick,
      this.areaBannerEl,
      this.toastStackEl,
      this.flashLayerEl,
      this.modalLayerEl,
      this.curtainEl
    );
  }

  public triggerFlash(kind: 'gold' | 'white'): void {
    this.flashLayerEl.className = `screen-flash ${kind} show`;
    window.setTimeout(() => {
      this.flashLayerEl.classList.remove('show');
    }, 340);
  }

  public setTouchControlsVisible(visible: boolean, epilogue = false): void {
    this.touchLayerEl.style.display = visible ? 'block' : 'none';
    const soulBtn = this.touchLayerEl.querySelector('#touch-soul') as HTMLElement | null;
    if (soulBtn) soulBtn.style.display = epilogue ? 'none' : 'flex';
  }

  public updateInteractPrompt(promptLabel: string | null, showTouch: boolean): void {
    const actBtn = this.touchLayerEl.querySelector('#touch-act');
    if (actBtn) actBtn.classList.toggle('ready', !!promptLabel);
    if (!promptLabel) {
      this.promptLayerEl.innerHTML = '';
      return;
    }
    this.promptLayerEl.innerHTML = `<button class="interact-prompt ${showTouch ? 'touch-pos' : ''}" id="hud-interact">${
      showTouch ? '' : '<kbd>E</kbd>'
    }<span>${this.esc(promptLabel)}</span></button>`;
    const promptBtn = this.promptLayerEl.querySelector('#hud-interact');
    if (promptBtn) {
      let tappedAt = 0;
      promptBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        tappedAt = performance.now();
        this.hooks.onInteract();
      });
      promptBtn.addEventListener('click', () => {
        if (performance.now() - tappedAt > 400) this.hooks.onInteract();
      });
    }
  }

  public setCurtain(visible: boolean): void {
    this.curtainEl.classList.toggle('visible', visible);
  }

  public showAreaBanner(title: string, subtitle: string): void {
    this.areaBannerEl.innerHTML = `
      <div class="area-banner-title">${this.esc(title)}</div>
      <div class="area-banner-ornament"><span></span>${ICONS.diamond}<span></span></div>
      <div class="area-banner-sub">${this.esc(subtitle)}</div>
    `;
    this.areaBannerEl.classList.add('show');
    if (this.bannerTimeout) window.clearTimeout(this.bannerTimeout);
    this.bannerTimeout = window.setTimeout(() => {
      this.areaBannerEl.classList.remove('show');
    }, 3400);
  }

  public showToast(title: string, body: string): void {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<div class="toast-title">${ICONS.diamond} ${this.esc(title)}</div><div class="toast-body">${this.esc(body)}</div>`;
    this.toastStackEl.appendChild(el);
    window.setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.5s ease';
      window.setTimeout(() => el.remove(), 500);
    }, 3400);
  }

  public renderTitle(meta: MetaProgress, opts: TitleRenderOptions): void {
    this.battleHudBuilt = false;
    this.setTouchControlsVisible(false);
    this.updateInteractPrompt(null, opts.isTouch);
    const recent = SaveManager.getMostRecentSlot();
    const endingsCount = meta.endingsSeen.length;

    const menuItems: Array<{ id: string; label: string; secondary?: boolean }> = [];
    if (recent) {
      menuItems.push({ id: 'btn-continue', label: 'Continue Journey' });
    }
    menuItems.push({ id: 'btn-new', label: recent ? 'Save Slots' : 'Begin Journey' });
    menuItems.push({ id: 'btn-memories', label: 'Memories & Music Box', secondary: true });
    menuItems.push({ id: 'btn-settings', label: 'Audio & Settings', secondary: true });
    menuItems.push({ id: 'btn-controls', label: 'Controls & Credits', secondary: true });

    const safeIdx = Math.max(0, Math.min(menuItems.length - 1, opts.selectedIdx));
    const prevFocusId = document.activeElement instanceof HTMLElement ? document.activeElement.id : '';

    this.mainLayerEl.innerHTML = `
      <div class="title-screen ${opts.isDawnSky ? 'dawn-sky' : ''}">
        <div class="title-corner-tools">
          ${
            opts.canToggleSky
              ? `<button class="title-icon-btn" id="btn-title-sky" title="${
                  opts.isDawnSky ? 'Switch to Dusk Sky' : 'Switch to Dawn Sky'
                }" aria-label="${opts.isDawnSky ? 'Switch to Dusk Sky' : 'Switch to Dawn Sky'}">${
                  opts.isDawnSky ? ICONS.moon : ICONS.sun
                }</button>`
              : ''
          }
          <button class="title-icon-btn" id="btn-title-mute" title="${
            opts.isMuted ? 'Unmute Sound' : 'Mute Sound'
          }" aria-label="${opts.isMuted ? 'Unmute Sound' : 'Mute Sound'}">${
            opts.isMuted ? ICONS.soundOff : ICONS.soundOn
          }</button>
        </div>

        <div class="title-header">
          <div class="title-kicker">A Tale of Two Souls &amp; Five Silent Bells</div>
          <h1 class="title-main">THE BORROWED FLAME</h1>
          <div class="title-ornament"><span></span>${ICONS.lantern}<span></span></div>
          <p class="title-sub">"Some lights are lent to carry us through the dark, until we learn to stand in the dawn."</p>
          ${
            endingsCount > 0
              ? `<div class="title-stars-badge">${ICONS.diamond} ${endingsCount} / 4 Endings Remembered</div>`
              : ''
          }
        </div>

        <div class="title-menu">
          ${menuItems
            .map(
              (item, idx) => `
            <button class="menu-btn ${item.secondary ? 'secondary' : ''} ${idx === safeIdx ? 'selected' : ''}" id="${item.id}" data-menu-idx="${idx}">
              ${
                item.secondary
                  ? this.esc(item.label)
                  : `<span class="btn-dia">${ICONS.diamond}</span>${this.esc(item.label)}<span class="btn-dia">${ICONS.diamond}</span>`
              }
            </button>`
            )
            .join('')}
        </div>

        <div class="title-footer">
          ${
            opts.isTouch
              ? 'Touch Joystick to Walk · Tap Buttons to Act · Saved Locally'
              : 'WASD / Arrows · Shift Brisk Step · E Interact · Q Soul Sight · T Companion · M Tasks'
          }
        </div>
      </div>
    `;

    this.mainLayerEl.querySelector('#btn-title-mute')?.addEventListener('click', () => this.hooks.onToggleMute());
    this.mainLayerEl.querySelector('#btn-title-sky')?.addEventListener('click', () => this.hooks.onToggleTitleSky());
    this.mainLayerEl.querySelector('#btn-continue')?.addEventListener('click', () => {
      if (recent) this.hooks.onContinueSlot(recent.slotId);
    });
    this.mainLayerEl.querySelector('#btn-new')?.addEventListener('click', () => {
      if (!recent) this.hooks.onNewGame(1);
      else this.hooks.onOpenModal('slots');
    });
    this.mainLayerEl.querySelector('#btn-memories')?.addEventListener('click', () => {
      this.hooks.onOpenModal('memories');
    });
    this.mainLayerEl.querySelector('#btn-settings')?.addEventListener('click', () => {
      this.hooks.onOpenModal('settings');
    });
    this.mainLayerEl.querySelector('#btn-controls')?.addEventListener('click', () => {
      this.hooks.onOpenModal('controls');
    });
    if (prevFocusId === 'btn-title-mute' || prevFocusId === 'btn-title-sky') {
      (this.mainLayerEl.querySelector(`#${prevFocusId}`) as HTMLElement | null)?.focus();
    }
  }

  public updateTitleSelection(selectedIdx: number): void {
    const btns = Array.from(this.mainLayerEl.querySelectorAll('.title-menu .menu-btn'));
    btns.forEach((b, i) => b.classList.toggle('selected', i === selectedIdx));
  }

  public getTitleMenuButtons(): HTMLButtonElement[] {
    return Array.from(this.mainLayerEl.querySelectorAll('.title-menu .menu-btn'));
  }

  public pulseHudChip(kind: 'bell' | 'shard' | 'lore'): void {
    this.pendingPulse = kind;
    this.applyPendingPulse();
  }

  private applyPendingPulse(): void {
    if (!this.pendingPulse) return;
    const selector =
      this.pendingPulse === 'bell'
        ? '#hud-bells-chip'
        : this.pendingPulse === 'shard'
        ? '#hud-shard-chip'
        : '#hud-journal';
    const el = this.mainLayerEl.querySelector(selector);
    if (!el) return;
    this.pendingPulse = null;
    el.classList.remove('hud-pulse');
    void (el as HTMLElement).offsetWidth;
    el.classList.add('hud-pulse');
    window.setTimeout(() => el.classList.remove('hud-pulse'), 1150);
  }

  public renderPrologue(index: number, total: number, slide: PrologueSlide, isTouch = false): void {
    this.battleHudBuilt = false;
    this.setTouchControlsVisible(false);
    this.updateInteractPrompt(null, isTouch);
    const isLast = index >= total - 1;
    this.mainLayerEl.innerHTML = `
      <div class="prologue-overlay" id="prologue-click">
        <button class="prologue-skip" id="prologue-skip">Skip Prologue</button>
        <div class="prologue-panel">
          <div class="prologue-kicker">${this.esc(slide.kicker)}</div>
          <p class="prologue-text">${this.esc(slide.text)}</p>
          <div class="prologue-footer">
            <div class="prologue-dots">
              ${Array.from({ length: total })
                .map((_, i) => `<span class="prologue-dot ${i === index ? 'active' : ''}"></span>`)
                .join('')}
            </div>
            <button class="hud-btn" id="prologue-next">
              <span>${isLast ? 'Awaken in the Cellar' : 'Continue'}</span>${isTouch ? '' : '<kbd>Space</kbd>'}
            </button>
          </div>
        </div>
      </div>
    `;

    this.mainLayerEl.querySelector('#prologue-skip')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.hooks.onSkipPrologue();
    });
    this.mainLayerEl.querySelector('#prologue-next')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.hooks.onAdvancePrologue();
    });
    this.mainLayerEl.querySelector('#prologue-click')?.addEventListener('click', () => {
      this.hooks.onAdvancePrologue();
    });
  }

  public renderExploreHud(
    state: GameState,
    soulSight: boolean,
    promptLabel: string | null,
    showTouch: boolean
  ): void {
    this.battleHudBuilt = false;
    this.setTouchControlsVisible(showTouch, state.epilogueMode);
    this.updateInteractPrompt(promptLabel, showTouch);
    const hpPct = Math.max(0, Math.min(100, Math.round((state.hp / state.maxHp) * 100)));
    const tasks = getTasks(state);
    const bellIcons = [1, 2, 3, 4, 5]
      .map(
        (i) =>
          `<span class="bell-icon ${state.bellsRung.includes(i) ? 'rung' : ''}" title="Bell ${i}">${ICONS.bell(
            state.bellsRung.includes(i)
          )}</span>`
      )
      .join('');

    this.mainLayerEl.innerHTML = `
      <div class="hud-top">
        <div class="hud-left-col">
          <div class="hud-crest">
            <div class="crest-emblem">${ICONS.lantern}</div>
            <div class="crest-stats">
              <div class="crest-row">
                <span class="crest-label">${state.epilogueMode ? 'Morning' : 'Warmth'}</span>
                <span class="crest-num">${state.hp}<span class="crest-dim">/${state.maxHp}</span></span>
              </div>
              <div class="crest-vessel">
                <div class="crest-vessel-fill" style="width:${hpPct}%"></div>
              </div>
              <div class="crest-meta">
                <div class="crest-bells" id="hud-bells-chip">${bellIcons}</div>
                <div class="crest-counters">
                  <span class="crest-chip" title="Chamomile Tea">${ICONS.tea} ${state.teaCount}</span>
                  <span class="crest-chip" id="hud-shard-chip" title="Memory Shards">${ICONS.shard} ${state.shardsFound.length}</span>
                </div>
              </div>
            </div>
          </div>

          <button class="hud-task-card" id="hud-task-open" title="View Current Focus & Map">
            <div class="hud-task-kicker">${ICONS.diamond} <span>Focus</span></div>
            <div class="hud-task-title">${this.esc(tasks.currentMain.title)}</div>
          </button>
        </div>

        <div class="hud-actions">
          ${
            !state.epilogueMode
              ? `<button class="hud-btn ${soulSight ? 'active-soul' : ''}" id="hud-soul" title="Toggle Soul Sight" aria-label="Toggle Soul Sight">
                  ${ICONS.eye}<span>Soul Sight</span>${showTouch ? '' : '<kbd>Q</kbd>'}
                </button>`
              : ''
          }
          <button class="hud-btn" id="hud-talk" title="Speak with Companion" aria-label="Speak with Companion">
            ${ICONS.flame}<span>${state.epilogueMode ? 'Reflect' : 'Auren'}</span>${showTouch ? '' : '<kbd>T</kbd>'}
          </button>
          <button class="hud-btn" id="hud-journal" title="Constellation Journal (${state.loreUnlocked.length}/16)" aria-label="Constellation Journal">
            ${ICONS.constellation}<span>${state.loreUnlocked.length}/16</span>${showTouch ? '' : '<kbd>J</kbd>'}
          </button>
          <button class="hud-btn" id="hud-map" title="Map & Current Focus" aria-label="Map and Current Focus">
            ${ICONS.compass}<span>Map</span>${showTouch ? '' : '<kbd>M</kbd>'}
          </button>
          <button class="hud-btn icon-only" id="hud-pause" title="Pause Menu" aria-label="Pause Menu">
            ${ICONS.menu}
          </button>
        </div>
      </div>
    `;

    this.mainLayerEl.querySelector('#hud-task-open')?.addEventListener('click', () => this.hooks.onOpenModal('map'));
    this.mainLayerEl.querySelector('#hud-soul')?.addEventListener('click', () => this.hooks.onToggleSoulSight());
    this.mainLayerEl.querySelector('#hud-talk')?.addEventListener('click', () => this.hooks.onTalkAuren());
    this.mainLayerEl.querySelector('#hud-journal')?.addEventListener('click', () => this.hooks.onOpenModal('journal'));
    this.mainLayerEl.querySelector('#hud-map')?.addEventListener('click', () => this.hooks.onOpenModal('map'));
    this.mainLayerEl.querySelector('#hud-pause')?.addEventListener('click', () => this.hooks.onOpenModal('pause'));
    this.applyPendingPulse();
  }

  public renderDialogue(
    line: DialogueLine,
    shownText: string,
    isFinished: boolean,
    state: GameState,
    selectedChoice = 0
  ): void {
    this.setTouchControlsVisible(false);
    this.updateInteractPrompt(null, false);
    this.activeDialogueLine = line;

    let box = this.mainLayerEl.querySelector('.dialogue-frame') as HTMLDivElement | null;
    if (!box) {
      box = document.createElement('div');
      box.className = 'dialogue-frame';
      box.innerHTML = `
        <div class="dialogue-nameplate" id="dlg-speaker"></div>
        <div class="dialogue-inner">
          <div class="dialogue-portrait-wrap">
            <canvas id="dialogue-portrait" width="96" height="96"></canvas>
          </div>
          <div class="dialogue-content">
            <div class="dialogue-text" id="dlg-text"></div>
            <div class="dialogue-choices" id="dlg-choices" style="display:none;"></div>
            <div class="dialogue-continue" id="dlg-continue" style="display:none;"><span>Continue</span>${ICONS.chevronDown}</div>
          </div>
        </div>
      `;
      this.mainLayerEl.appendChild(box);
      box.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        this.hooks.onAdvanceDialogue();
      });
      this.dialogueChoicesShownKey = '';
    }

    const spkEl = box.querySelector('#dlg-speaker') as HTMLElement | null;
    if (spkEl && spkEl.textContent !== line.speaker) spkEl.textContent = line.speaker;

    const txtEl = box.querySelector('#dlg-text') as HTMLElement | null;
    if (txtEl) {
      txtEl.className = `dialogue-text ${line.effect === 'whisper' ? 'whisper' : ''}`;
      if (txtEl.textContent !== shownText) txtEl.textContent = shownText;
    }

    this.portraitCanvas = box.querySelector('#dialogue-portrait');

    const availableChoices = (line.choices ?? []).filter((c) => !c.condition || c.condition(state));
    const showChoices = isFinished && availableChoices.length > 0;
    const choicesEl = box.querySelector('#dlg-choices') as HTMLElement | null;
    const contEl = box.querySelector('#dlg-continue') as HTMLElement | null;

    if (choicesEl) {
      if (showChoices) {
        const key = `${line.text}::${availableChoices.map((c) => c.text).join('|')}::${selectedChoice}`;
        choicesEl.style.display = 'flex';
        if (this.dialogueChoicesShownKey !== key) {
          this.dialogueChoicesShownKey = key;
          choicesEl.innerHTML = availableChoices
            .map(
              (c, idx) =>
                `<button class="dialogue-choice-btn ${idx === selectedChoice ? 'selected' : ''}" data-idx="${idx}"><span class="choice-dia">${ICONS.diamond}</span>${this.esc(
                  c.text
                )}</button>`
            )
            .join('');
          choicesEl.querySelectorAll('.dialogue-choice-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
              const idx = Number((btn as HTMLElement).dataset.idx);
              const chosen = availableChoices[idx];
              if (chosen) this.hooks.onChooseDialogue(chosen);
            });
          });
        }
      } else {
        this.dialogueChoicesShownKey = '';
        choicesEl.style.display = 'none';
        choicesEl.innerHTML = '';
      }
    }

    if (contEl) {
      contEl.style.display = !showChoices && isFinished ? 'flex' : 'none';
    }

    if (this.portraitCanvas) {
      drawPortrait(this.portraitCanvas, line.voice, line.expression ?? 'neutral', performance.now() / 1000, !isFinished);
    }
  }

  public updatePortraitTick(timeSec: number, isTalking = false): void {
    if (this.portraitCanvas && this.activeDialogueLine) {
      drawPortrait(
        this.portraitCanvas,
        this.activeDialogueLine.voice,
        this.activeDialogueLine.expression ?? 'neutral',
        timeSec,
        isTalking
      );
    }
  }

  public clearDialogue(): void {
    this.activeDialogueLine = null;
    this.portraitCanvas = null;
    this.dialogueChoicesShownKey = '';
    this.mainLayerEl.querySelector('.dialogue-frame')?.remove();
  }

  // In-Place Patched Astrolabe Duel HUD (ZERO DOM teardown per tick, never drops taps on mobile!)
  public renderBattleHud(battle: BattleEngine, isTouch = false): void {
    this.setTouchControlsVisible(false);
    this.updateInteractPrompt(null, isTouch);
    const touchChanged = this.isTouchCached !== isTouch;
    this.isTouchCached = isTouch;
    const hpPct = Math.max(0, Math.round((battle.bossHp / battle.def.maxHp) * 100));
    const soothePct = Math.max(0, Math.min(100, Math.round((battle.soothe / battle.def.sootheTarget) * 100)));
    const pPct = Math.max(0, Math.round((battle.playerHp / battle.playerMaxHp) * 100));
    const wickPct = Math.max(0, Math.round(battle.aurenEnergy));
    const ready = battle.isSootheReady();

    if (!this.battleHudBuilt || touchChanged || !this.mainLayerEl.querySelector('.battle-overlay')) {
      this.battleHudBuilt = true;
      this.mainLayerEl.innerHTML = `
        <div class="battle-overlay">
          <div class="astrolabe-header">
            <button class="astrolabe-pause-btn" id="bt-pause" title="Pause Duel" aria-label="Pause Duel">${ICONS.pause}</button>
            <div class="battle-boss-name">${this.esc(battle.def.name)}</div>
            <div class="battle-boss-sub">${this.esc(battle.def.subtitle)}</div>
            <div class="battle-bars">
              <div class="bar-wrap">
                <label><span>Form</span><span id="bt-hp-pct">${hpPct}%</span></label>
                <div class="bar-track"><div class="bar-fill-hp" id="bt-hp-fill" style="width:${hpPct}%"></div></div>
              </div>
              <div class="bar-wrap">
                <label><span>Understanding</span><span id="bt-soothe-pct">${soothePct}%</span></label>
                <div class="bar-track"><div class="bar-fill-soothe" id="bt-soothe-fill" style="width:${soothePct}%"></div></div>
              </div>
            </div>
            <div class="astrolabe-whisper" id="bt-whisper">${this.esc(battle.narration)}</div>
          </div>

          <div class="astrolabe-footer ${isTouch ? 'touch-deck' : ''}">
            <div class="astro-gauge">
              <span class="crest-label">Warmth</span>
              <div class="crest-vessel" style="width:104px;"><div class="crest-vessel-fill" id="bt-p-fill" style="width:${pPct}%"></div></div>
              <span class="crest-num" id="bt-p-num">${battle.playerHp}</span>
            </div>

            ${
              isTouch
                ? `<div class="astro-touch-deck">
                    <div class="touch-dpad battle-dpad" id="battle-dpad" aria-label="Movement Joystick">
                      <div class="touch-knob" id="battle-knob"></div>
                    </div>
                    <div class="astro-controls astro-touch-btns">
                      <button class="hud-btn" id="bt-shift" ${battle.def.isFinale ? 'style="opacity:0.45;"' : ''}>
                        ${ICONS.flame}<span id="bt-shift-lbl"></span>
                      </button>
                      <button class="hud-btn" id="bt-tea">
                        ${ICONS.tea}<span id="bt-tea-lbl"></span>
                      </button>
                      <button class="hud-btn dash-btn" id="bt-dash"><span>Dash</span></button>
                      <button class="hud-btn release-btn" id="bt-release" style="display:none;">
                        ${ICONS.bell(true)}<span>Release</span>
                      </button>
                    </div>
                  </div>`
                : `<div class="astro-controls">
                    <button class="hud-btn" id="bt-shift" ${battle.def.isFinale ? 'style="opacity:0.45;"' : ''}>
                      ${ICONS.flame}<span id="bt-shift-lbl"></span><kbd>Q</kbd>
                    </button>
                    <button class="hud-btn" id="bt-tea">
                      ${ICONS.tea}<span id="bt-tea-lbl"></span><kbd>R</kbd>
                    </button>
                    <button class="hud-btn release-btn" id="bt-release" style="display:none;">
                      ${ICONS.bell(true)}<span>Release Spirit</span><kbd>E</kbd>
                    </button>
                  </div>`
            }

            <div class="astro-hint">
              ${
                isTouch
                  ? 'Slide anywhere left to steer · Stand in <span style="color:#7ee3b8;">MEMORY</span> or <span style="color:#ecc06e;">STRIKE</span> chimes'
                  : 'WASD Glide · SPACE Dash · Stand in <span style="color:#7ee3b8;">MEMORY</span> or <span style="color:#ecc06e;">STRIKE</span> chimes'
              }
            </div>
          </div>
        </div>
      `;

      const bindInstantTap = (selector: string, fn: () => void) => {
        const el = this.mainLayerEl.querySelector(selector);
        if (!el) return;
        let tappedAt = 0;
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          tappedAt = performance.now();
          fn();
        });
        el.addEventListener('click', () => {
          if (performance.now() - tappedAt > 400) fn();
        });
      };

      this.mainLayerEl.querySelector('#bt-pause')?.addEventListener('click', () => this.hooks.onPauseBattle());
      bindInstantTap('#bt-shift', () => battle.toggleAurenShift());
      bindInstantTap('#bt-tea', () => battle.useTea());
      bindInstantTap('#bt-dash', () => this.hooks.onBattleDash());
      bindInstantTap('#bt-release', () => battle.triggerRelease());
    }

    // Fast, zero-flicker in-place DOM updates!
    const setW = (id: string, pct: number) => {
      const el = this.mainLayerEl.querySelector(id) as HTMLElement | null;
      if (el) el.style.width = `${pct}%`;
    };
    const setT = (id: string, text: string) => {
      const el = this.mainLayerEl.querySelector(id);
      if (el && el.textContent !== text) el.textContent = text;
    };

    setW('#bt-hp-fill', hpPct);
    setT('#bt-hp-pct', `${hpPct}%`);
    setW('#bt-soothe-fill', soothePct);
    setT('#bt-soothe-pct', `${soothePct}%`);
    setW('#bt-p-fill', pPct);
    setT('#bt-p-num', String(battle.playerHp));
    setT('#bt-whisper', battle.narration);

    const shiftBtn = this.mainLayerEl.querySelector('#bt-shift') as HTMLButtonElement | null;
    if (shiftBtn) shiftBtn.classList.toggle('active-soul', battle.aurenShiftActive);
    setT(
      '#bt-shift-lbl',
      battle.def.isFinale
        ? 'Lantern Empty'
        : this.isTouchCached
        ? `${battle.aurenShiftActive ? 'Active' : 'Shift'} ${wickPct}%`
        : `${battle.aurenShiftActive ? 'Auren Active' : 'Auren Shift'} (${wickPct}%)`
    );

    const teaBtn = this.mainLayerEl.querySelector('#bt-tea') as HTMLButtonElement | null;
    if (teaBtn) teaBtn.disabled = battle.teaCount <= 0;
    setT('#bt-tea-lbl', `Tea (${battle.teaCount})`);

    const relBtn = this.mainLayerEl.querySelector('#bt-release') as HTMLElement | null;
    if (relBtn) relBtn.style.display = ready ? 'inline-flex' : 'none';

    const dashBtn = this.mainLayerEl.querySelector('#bt-dash') as HTMLButtonElement | null;
    if (dashBtn) {
      const readyFrac = battle.getDashReadyFraction();
      dashBtn.style.opacity = readyFrac >= 0.99 ? '1' : '0.48';
    }
  }

  private getLegacyTitle(ending: EndingId, state: GameState): string {
    if (ending === 'echo') return 'Witness of the Unspoken Promise';
    if (ending === 'iron') return 'Solitary Breaker of the Dusk';
    if (ending === 'amber') return 'Keeper of Eternal Twilight';
    if (state.soothedSpirits.length >= 4 && state.invokeCount <= 1) return 'Light of Your Own Hands';
    if (state.soothedSpirits.length >= 3) return 'Listener of the Still Vale';
    if (state.invokeCount >= 4) return 'Bearer of Borrowed Fire';
    return 'Traveler of the First Morning';
  }

  public renderEnding(ending: EndingId, state: GameState, meta: MetaProgress): void {
    const info = ENDING_TEXTS[ending];
    const mins = Math.max(1, Math.round(state.playTimeSeconds / 60));
    const legacy = this.getLegacyTitle(ending, state);

    this.mainLayerEl.innerHTML = `
      <div class="ending-screen ${info.dawnTheme ? 'dawn-theme' : ''}">
        <div class="ending-label">${this.esc(info.label)}</div>
        <h1 class="ending-title">${this.esc(info.title)}</h1>
        <div class="ending-legacy">${ICONS.diamond} ${this.esc(legacy)} ${ICONS.diamond}</div>
        <div class="title-ornament" style="margin-bottom:20px;"><span></span>${ICONS.lantern}<span></span></div>
        <p class="ending-poem">${this.esc(info.poem)}</p>
        <div class="ending-stats">
          Memories: ${state.loreUnlocked.length}/16 · Shards: ${state.shardsFound.length}/12 · Endings: ${meta.endingsSeen.length}/4 · ${mins}m
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;">
          ${
            info.canEpilogue
              ? `<button class="menu-btn" id="end-epilogue">Walk Through the Sunlit Vale</button>`
              : ''
          }
          <button class="menu-btn secondary" id="end-title">Return to Title</button>
        </div>
      </div>
    `;

    this.mainLayerEl.querySelector('#end-epilogue')?.addEventListener('click', () => this.hooks.onStartEpilogue());
    this.mainLayerEl.querySelector('#end-title')?.addEventListener('click', () => this.hooks.onReturnTitle());
  }

  public renderModal(
    modal: ModalKind,
    state: GameState | null,
    meta: MetaProgress,
    opts: ModalRenderOptions = {}
  ): void {
    const bgLayers = [this.mainLayerEl, this.touchLayerEl, this.promptLayerEl] as Array<HTMLElement & { inert: boolean }>;
    if (!modal) {
      bgLayers.forEach((el) => {
        el.inert = false;
      });
      this.modalLayerEl.innerHTML = '';
      if (this.lastFocusedEl && this.lastFocusedEl.isConnected) {
        this.lastFocusedEl.focus();
      }
      this.lastFocusedEl = null;
      return;
    }

    if (!this.modalLayerEl.firstElementChild && document.activeElement instanceof HTMLElement) {
      this.lastFocusedEl = document.activeElement;
    }
    bgLayers.forEach((el) => {
      el.inert = true;
    });

    if (modal === 'journal' && state) this.renderJournalModal(state);
    else if (modal === 'map' && state) this.renderMapModal(state);
    else if (modal === 'settings') this.renderSettingsModal(meta.settings);
    else if (modal === 'pause' && state) this.renderPauseModal(state, !!opts.inBattle);
    else if (modal === 'slots') this.renderSlotsModal();
    else if (modal === 'memories') this.renderMemoriesModal(meta, opts.activeMusicTheme ?? 'title');
    else if (modal === 'controls') this.renderControlsModal(!!opts.isTouch);
    else if (modal === 'battle_guide') this.renderBattleGuideModal(!!opts.isTouch);

    const focusTarget = (this.modalLayerEl.querySelector('#modal-close, #btn-guide-go, button, input, select') as HTMLElement | null);
    focusTarget?.focus();
  }

  private renderJournalModal(state: GameState): void {
    if (!state.loreUnlocked.includes(this.selectedLoreId)) {
      this.selectedLoreId = state.loreUnlocked[0] ?? LORE_NODES[0].id;
    }
    const sel = LORE_NODES.find((n) => n.id === this.selectedLoreId) ?? LORE_NODES[0];
    const unlocked = state.loreUnlocked.includes(sel.id);

    this.modalLayerEl.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-card">
          <div class="modal-header">
            <div class="modal-title">${ICONS.constellation} CONSTELLATION OF MEMORIES (${state.loreUnlocked.length} / ${LORE_NODES.length})</div>
            <button class="modal-close" id="modal-close">Close</button>
          </div>
          <div class="modal-body">
            <div class="constellation-layout">
              <div class="constellation-canvas-wrap">
                <svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block;">
                  ${LORE_NODES.flatMap((n) =>
                    n.connections.map((cid) => {
                      const target = LORE_NODES.find((x) => x.id === cid);
                      if (!target || n.id > cid) return '';
                      const both = state.loreUnlocked.includes(n.id) && state.loreUnlocked.includes(cid);
                      return `<line x1="${n.x}" y1="${n.y}" x2="${target.x}" y2="${target.y}" stroke="${
                        both ? 'rgba(236,192,110,0.55)' : 'rgba(110,176,237,0.14)'
                      }" stroke-width="${both ? 0.65 : 0.35}" />`;
                    })
                  ).join('')}
                  ${LORE_NODES.map((n) => {
                    const isUn = state.loreUnlocked.includes(n.id);
                    const isSel = n.id === sel.id;
                    const fill = !isUn
                      ? '#25314d'
                      : n.category === 'secret'
                      ? '#bfb5e6'
                      : n.category === 'auren'
                      ? '#6eb0ed'
                      : '#ecc06e';
                    return `
                      <g class="star-node" data-lore="${n.id}" tabindex="0" role="button" aria-label="${
                        isUn ? this.esc(n.title) : 'Undiscovered Star'
                      }" style="cursor:pointer;">
                        <circle cx="${n.x}" cy="${n.y}" r="6.5" fill="transparent" />
                        ${isSel ? `<circle cx="${n.x}" cy="${n.y}" r="4.2" fill="none" stroke="#fff0c4" stroke-width="0.55" />` : ''}
                        <circle cx="${n.x}" cy="${n.y}" r="${isUn ? 2.4 : 1.5}" fill="${fill}" />
                      </g>
                    `;
                  }).join('')}
                </svg>
              </div>
              <div class="constellation-detail">
                <div class="lore-tag">${unlocked ? this.esc(sel.region) : 'UNDISCOVERED STAR'}</div>
                <div class="lore-title">${unlocked ? this.esc(sel.title) : '???'}</div>
                <div class="lore-summary">${
                  unlocked
                    ? this.esc(sel.summary)
                    : 'Explore the Vale, inspect weathered tablets, and use Soul Sight to uncover hidden memories.'
                }</div>
                ${unlocked ? `<div class="lore-quote">${this.esc(sel.inscription)}</div>` : ''}
              </div>
            </div>
            ${
              state.shardsFound.length > 0
                ? `
              <div class="shard-strip">
                <div class="task-section-title" style="margin-top:16px;">${ICONS.shard} Gathered Shard Whispers (${state.shardsFound.length} / 12)</div>
                <div class="shard-grid">
                  ${state.shardsFound
                    .map((sid) => {
                      const m = SHARD_MEMORIES[sid];
                      if (!m) return '';
                      return `<div class="shard-card"><div class="shard-card-title">${this.esc(m.title)}</div><div class="shard-card-line">"${this.esc(m.line)}"</div></div>`;
                    })
                    .join('')}
                </div>
              </div>`
                : ''
            }
          </div>
        </div>
      </div>
    `;

    this.bindModalClose();
    this.modalLayerEl.querySelectorAll('.star-node').forEach((g) => {
      const pick = (restoreFocus = false) => {
        const lid = (g as HTMLElement).dataset.lore ?? sel.id;
        this.selectedLoreId = lid;
        this.renderJournalModal(state);
        if (restoreFocus) {
          (this.modalLayerEl.querySelector(`.star-node[data-lore="${lid}"]`) as HTMLElement | null)?.focus();
        }
      };
      g.addEventListener('click', () => pick(false));
      g.addEventListener('keydown', (e) => {
        const key = (e as KeyboardEvent).key;
        if (key === 'Enter' || key === ' ') {
          e.preventDefault();
          pick(true);
        }
      });
    });
  }

  private renderValeSvgMap(state: GameState): string {
    // Hollow Knight style progressive room-by-room cartography:
    // ONLY rooms in state.visitedRooms appear; unvisited doorways appear as subtle open frontier notches!
    const roomBoxes: Record<string, { x: number; y: number; w: number; h: number; label: string; bell?: number }> = {
      wharf_cellar: { x: 56, y: 240, w: 56, h: 32, label: 'Cellar' },
      wharf_pier: { x: 48, y: 188, w: 72, h: 34, label: 'Wharf' },
      reedmere_path: { x: 143, y: 188, w: 68, h: 34, label: 'Reedmere', bell: 1 },
      lyr_teahouse: { x: 66, y: 126, w: 56, h: 32, label: 'Teahouse' },
      lyr_square: { x: 140, y: 120, w: 74, h: 44, label: 'Village of Lyr' },
      lyr_archive: { x: 149, y: 68, w: 56, h: 32, label: 'Archive' },
      lyr_hearth_hall: { x: 234, y: 98, w: 64, h: 32, label: 'Banquet Hall', bell: 2 },
      viaduct_gate: { x: 234, y: 151, w: 62, h: 32, label: 'Viaduct Gate' },
      viaduct_chimes: { x: 313, y: 151, w: 62, h: 32, label: 'Chime Hall' },
      viaduct_span: { x: 392, y: 151, w: 62, h: 32, label: 'Broken Span' },
      viaduct_belfry: { x: 471, y: 150, w: 64, h: 34, label: 'Clocktower', bell: 3 },
      orchard_entry: { x: 473, y: 102, w: 60, h: 32, label: 'Orchard Gate' },
      orchard_grove: { x: 473, y: 54, w: 60, h: 32, label: 'Glass Grove' },
      orchard_mirror: { x: 472, y: 6, w: 62, h: 32, label: 'Mirror Hall', bell: 4 },
      cathedral_nave: { x: 554, y: 6, w: 68, h: 40, label: 'Cathedral' },
      cathedral_crypt: { x: 560, y: 68, w: 56, h: 32, label: 'First Crypt' },
      cathedral_pier: { x: 640, y: 10, w: 64, h: 34, label: 'Overlook' },
      quiet_sea: { x: 722, y: 4, w: 74, h: 46, label: 'Quiet Sea', bell: 5 },
    };

    const visitedSet = new Set(state.visitedRooms.filter((id) => id in roomBoxes));
    visitedSet.add(state.roomId);
    const visitedIds = Array.from(visitedSet);

    // Compute clean dynamic bounding box so early areas are crisp and large, expanding naturally as you explore!
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const id of visitedIds) {
      const b = roomBoxes[id];
      if (!b) continue;
      minX = Math.min(minX, b.x);
      minY = Math.min(minY, b.y);
      maxX = Math.max(maxX, b.x + b.w);
      maxY = Math.max(maxY, b.y + b.h);
    }

    const rawW = Math.max(190, maxX - minX + 120);
    const rawH = Math.max(124, maxY - minY + 96);
    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    // Keep clean ~2.6:1 aspect without looking stretched
    const viewW = Math.max(rawW, rawH * 2.15);
    const viewH = Math.max(rawH, rawW / 2.65);
    const vx = cx - viewW * 0.5;
    const vy = cy - viewH * 0.5;
    const labelSize = Math.max(6.8, Math.min(10.5, viewW * 0.022));

    const drawnLinks = new Set<string>();
    const corridorSvg: string[] = [];
    const frontierSvg: string[] = [];

    for (const id of visitedIds) {
      const a = roomBoxes[id];
      const def = ROOMS[id];
      if (!a || !def) continue;

      for (const ex of def.exits) {
        if (ex.flagRequired && !state.flags[ex.flagRequired]) continue;
        const tid = ex.targetRoom;
        const b = roomBoxes[tid];
        if (!b) continue;

        const key = id < tid ? `${id}::${tid}` : `${tid}::${id}`;
        const acx = a.x + a.w * 0.5;
        const acy = a.y + a.h * 0.5;
        const bcx = b.x + b.w * 0.5;
        const bcy = b.y + b.h * 0.5;

        if (visitedSet.has(tid)) {
          if (drawnLinks.has(key)) continue;
          drawnLinks.add(key);
          const isFerry = (id === 'wharf_pier' && tid === 'cathedral_nave') || (id === 'cathedral_nave' && tid === 'wharf_pier');
          corridorSvg.push(
            `<line x1="${acx}" y1="${acy}" x2="${bcx}" y2="${bcy}" stroke="${
              isFerry ? 'rgba(132,197,255,0.55)' : 'rgba(236,192,110,0.62)'
            }" stroke-width="2.6" ${isFerry ? 'stroke-dasharray="4 4"' : ''} stroke-linecap="round" />`
          );
        } else {
          // Subtle Hollow-Knight open frontier notch pointing toward an unexplored exit!
          const dx = bcx - acx;
          const dy = bcy - acy;
          const dist = Math.hypot(dx, dy) || 1;
          const ux = dx / dist;
          const uy = dy / dist;
          const edgeX = acx + ux * (Math.abs(ux) > Math.abs(uy) ? a.w * 0.5 : a.w * 0.25);
          const edgeY = acy + uy * (Math.abs(uy) >= Math.abs(ux) ? a.h * 0.5 : a.h * 0.25);
          frontierSvg.push(
            `<line x1="${edgeX}" y1="${edgeY}" x2="${edgeX + ux * 13}" y2="${edgeY + uy * 13}" stroke="rgba(168,209,255,0.72)" stroke-width="2.2" stroke-dasharray="3 3" stroke-linecap="round" />`
          );
        }
      }
    }

    // Current player pin inside the active room
    const curBox = roomBoxes[state.roomId];
    const curRoom = ROOMS[state.roomId];
    let playerPinSvg = '';
    if (curBox && curRoom) {
      const nx = Math.max(0.18, Math.min(0.82, state.playerX / curRoom.width));
      const ny = Math.max(0.22, Math.min(0.8, state.playerY / curRoom.height));
      const px = curBox.x + nx * curBox.w;
      const py = curBox.y + ny * curBox.h;
      playerPinSvg = `
        <circle cx="${px}" cy="${py}" r="${Math.max(7, viewW * 0.022)}" fill="none" stroke="#fff0c4" stroke-width="1.3" class="map-beacon" />
        <circle cx="${px}" cy="${py}" r="${Math.max(3, viewW * 0.01)}" fill="#fff0c4" stroke="#080c17" stroke-width="1" />
      `;
    }

    return `
      <div class="vale-map-card">
        <svg viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${viewW.toFixed(1)} ${viewH.toFixed(1)}" class="vale-map-svg" aria-label="Discovered Vale Map">
          <defs>
            <radialGradient id="valeMapGlow" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stop-color="#14203b" />
              <stop offset="100%" stop-color="#070b16" />
            </radialGradient>
          </defs>
          <rect x="${vx}" y="${vy}" width="${viewW}" height="${viewH}" fill="url(#valeMapGlow)" />

          ${corridorSvg.join('')}
          ${frontierSvg.join('')}

          ${visitedIds
            .map((id) => {
              const b = roomBoxes[id];
              if (!b) return '';
              const isHere = id === state.roomId;
              const bellRung = b.bell ? state.bellsRung.includes(b.bell) : false;
              const fill = isHere ? '#1f2d4f' : '#10182b';
              const stroke = isHere ? '#ecc06e' : bellRung ? '#c4863c' : '#5874a3';
              return `
                <g>
                  <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="${
                isHere ? 2 : 1.3
              }" />
                  ${
                    b.bell
                      ? `<circle cx="${b.x + b.w - 7}" cy="${b.y + 7}" r="2.6" fill="${bellRung ? '#ecc06e' : 'none'}" stroke="${
                          bellRung ? '#fff0c4' : '#7b89a3'
                        }" stroke-width="1" />`
                      : ''
                  }
                  <text x="${b.x + b.w * 0.5}" y="${b.y - 4.5}" text-anchor="middle" fill="${
                isHere ? '#fff0c4' : '#b7c7e0'
              }" font-size="${labelSize.toFixed(1)}" font-family="Cinzel, serif">${this.esc(b.label)}</text>
                </g>
              `;
            })
            .join('')}

          ${playerPinSvg}
        </svg>
      </div>
    `;
  }

  private renderMapModal(state: GameState): void {
    const currentRoom = ROOMS[state.roomId];
    const tasks = getTasks(state);
    this.modalLayerEl.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-card" style="max-width:720px;">
          <div class="modal-header">
            <div class="modal-title">${ICONS.compass} VALE CARTOGRAPHY · ${this.esc(currentRoom?.name ?? '')}</div>
            <button class="modal-close" id="modal-close">Close</button>
          </div>
          <div class="modal-body">
            ${this.renderValeSvgMap(state)}
            <div class="map-legend">
              <span class="map-legend-item"><span class="map-dot" style="background:#fff0c4;"></span> Where you stand</span>
              <span class="map-legend-item"><span class="map-dot" style="background:#84c5ff;"></span> Unexplored path</span>
              <span class="map-legend-item" style="margin-left:auto;color:#ecc06e;">Rooms charted: ${state.visitedRooms.length}</span>
            </div>

            <div class="task-section-title" style="margin-top:16px;">Current Focus</div>
            <div class="slot-card" style="border-color:rgba(236,192,110,0.58);background:#0f172b;flex-direction:column;align-items:flex-start;gap:5px;">
              <div style="font-family:var(--font-display);font-size:0.95rem;color:#ecc06e;display:flex;align-items:center;gap:7px;">${ICONS.diamond} ${this.esc(tasks.currentMain.title)}</div>
              <div style="font-family:var(--font-story);font-size:1.08rem;color:#f2e8d5;line-height:1.45;">${this.esc(tasks.currentMain.detail)}</div>
            </div>
          </div>
        </div>
      </div>
    `;
    this.bindModalClose();
  }

  private renderSettingsModal(settings: SettingsState): void {
    this.modalLayerEl.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-card" style="max-width:580px;">
          <div class="modal-header">
            <div class="modal-title">AUDIO &amp; ACCESSIBILITY</div>
            <button class="modal-close" id="modal-close">Close</button>
          </div>
          <div class="modal-body">
            <div class="settings-grid">
              <div class="setting-row">
                <span>Master Volume</span>
                <input type="range" id="set-master" min="0" max="1" step="0.05" value="${settings.masterVolume}" />
              </div>
              <div class="setting-row">
                <span>Music Volume</span>
                <input type="range" id="set-music" min="0" max="1" step="0.05" value="${settings.musicVolume}" />
              </div>
              <div class="setting-row">
                <span>Voice &amp; SFX Volume</span>
                <input type="range" id="set-sfx" min="0" max="1" step="0.05" value="${settings.sfxVolume}" />
              </div>
              <div class="setting-row">
                <span>Rain &amp; Ambience Volume</span>
                <input type="range" id="set-amb" min="0" max="1" step="0.05" value="${settings.ambienceVolume}" />
              </div>
              <div class="setting-row">
                <div>
                  <div>Gentle Flame Mode</div>
                  <div style="font-size:0.74rem;color:#93a2bd;">Extra warmth &amp; calmer Astrolabe patterns</div>
                </div>
                <input type="checkbox" id="set-gentle" ${settings.gentleFlame ? 'checked' : ''} />
              </div>
              <div class="setting-row">
                <span>Screen Shake Effects</span>
                <input type="checkbox" id="set-shake" ${settings.screenShake ? 'checked' : ''} />
              </div>
              <div class="setting-row">
                <span>Dialogue Text Speed</span>
                <select id="set-text" style="background:#0c111f;color:#f2e8d5;border:1px solid #445373;padding:5px 8px;border-radius:2px;">
                  <option value="slow" ${settings.textSpeed === 'slow' ? 'selected' : ''}>Slow &amp; Deliberate</option>
                  <option value="normal" ${settings.textSpeed === 'normal' ? 'selected' : ''}>Normal</option>
                  <option value="fast" ${settings.textSpeed === 'fast' ? 'selected' : ''}>Fast</option>
                </select>
              </div>
              <div class="setting-row">
                <span>On-Screen Touch Controls</span>
                <select id="set-touch" style="background:#0c111f;color:#f2e8d5;border:1px solid #445373;padding:5px 8px;border-radius:2px;">
                  <option value="auto" ${settings.showTouchControls === 'auto' ? 'selected' : ''}>Auto (Touch Devices)</option>
                  <option value="always" ${settings.showTouchControls === 'always' ? 'selected' : ''}>Always On</option>
                  <option value="off" ${settings.showTouchControls === 'off' ? 'selected' : ''}>Off</option>
                </select>
              </div>
              <div class="backup-bar">
                <div>
                  <div style="font-size:0.84rem;color:#f2e8d5;">Local Save Backup</div>
                  <div style="font-size:0.74rem;color:#93a2bd;">Export or restore all local slots and endings as JSON</div>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button class="hud-btn" id="btn-export-save">${ICONS.download}<span>Export</span></button>
                  <button class="hud-btn" id="btn-import-save">${ICONS.upload}<span>Import</span></button>
                  <input type="file" id="input-import-save" accept="application/json,.json" style="display:none;" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.bindModalClose();
    this.bindBackupButtons();
    const buildSettings = (): SettingsState => ({
      ...settings,
      masterVolume: Number((this.modalLayerEl.querySelector('#set-master') as HTMLInputElement).value),
      musicVolume: Number((this.modalLayerEl.querySelector('#set-music') as HTMLInputElement).value),
      sfxVolume: Number((this.modalLayerEl.querySelector('#set-sfx') as HTMLInputElement).value),
      ambienceVolume: Number((this.modalLayerEl.querySelector('#set-amb') as HTMLInputElement).value),
      gentleFlame: (this.modalLayerEl.querySelector('#set-gentle') as HTMLInputElement).checked,
      screenShake: (this.modalLayerEl.querySelector('#set-shake') as HTMLInputElement).checked,
      textSpeed: (this.modalLayerEl.querySelector('#set-text') as HTMLSelectElement).value as SettingsState['textSpeed'],
      showTouchControls: (this.modalLayerEl.querySelector('#set-touch') as HTMLSelectElement).value as SettingsState['showTouchControls'],
    });

    this.modalLayerEl.querySelectorAll('input:not([type="file"]), select').forEach((el) => {
      el.addEventListener('input', () => this.hooks.onUpdateSettings(buildSettings(), false));
      el.addEventListener('change', () => this.hooks.onUpdateSettings(buildSettings(), true));
    });
  }

  private renderPauseModal(state: GameState, inBattle: boolean): void {
    this.modalLayerEl.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-card" style="max-width:420px;">
          <div class="modal-header">
            <div class="modal-title">${inBattle ? 'DUEL PAUSED' : 'PAUSED'}</div>
            <button class="modal-close" id="modal-close">Resume</button>
          </div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:10px;">
            <button class="menu-btn" id="p-resume">${inBattle ? 'Resume Duel' : 'Resume Journey'}</button>
            ${
              inBattle
                ? ''
                : `<button class="menu-btn secondary" id="p-save">Save Locally (Slot ${state.slotId})</button>
                   <button class="menu-btn secondary" id="p-journal">Constellation Journal</button>`
            }
            <button class="menu-btn secondary" id="p-settings">${inBattle ? 'Audio & Gentle Flame' : 'Audio & Settings'}</button>
            <button class="menu-btn secondary" id="p-controls">Controls &amp; Credits</button>
            <button class="menu-btn secondary" id="p-title">Return to Title</button>
          </div>
        </div>
      </div>
    `;
    this.bindModalClose();
    this.modalLayerEl.querySelector('#p-resume')?.addEventListener('click', () => this.hooks.onOpenModal(null));
    this.modalLayerEl.querySelector('#p-save')?.addEventListener('click', () => {
      this.hooks.onSaveNow();
      this.hooks.onOpenModal(null);
    });
    this.modalLayerEl.querySelector('#p-journal')?.addEventListener('click', () => this.hooks.onOpenModal('journal'));
    this.modalLayerEl.querySelector('#p-settings')?.addEventListener('click', () => this.hooks.onOpenModal('settings'));
    this.modalLayerEl.querySelector('#p-controls')?.addEventListener('click', () => this.hooks.onOpenModal('controls'));
    this.modalLayerEl.querySelector('#p-title')?.addEventListener('click', () => {
      this.hooks.onOpenModal(null);
      this.hooks.onReturnTitle();
    });
  }

  private renderSlotsModal(): void {
    const slots = SaveManager.listSlots();
    this.modalLayerEl.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-card" style="max-width:580px;">
          <div class="modal-header">
            <div class="modal-title">LOCAL SAVE SLOTS</div>
            <button class="modal-close" id="modal-close">Close</button>
          </div>
          <div class="modal-body">
            ${slots
              .map(({ slotId, state }) => {
                if (!state) {
                  return `
                    <div class="slot-card">
                      <div>
                        <div style="font-family:var(--font-display);color:#e4dccd;">Slot ${slotId} · Empty</div>
                        <div style="font-size:0.78rem;color:#8c99b3;">Begin a fresh journey</div>
                      </div>
                      <button class="hud-btn" data-new="${slotId}">Start New</button>
                    </div>
                  `;
                }
                const rm = ROOMS[state.roomId]?.name ?? state.roomId;
                return `
                  <div class="slot-card">
                    <div>
                      <div style="font-family:var(--font-display);color:#ecc06e;">Slot ${slotId} · ${this.esc(rm)}</div>
                      <div style="font-size:0.78rem;color:#93a2bd;">
                        Bells: ${state.bellsRung.length}/5 · Lore: ${state.loreUnlocked.length}/16 · Shards: ${state.shardsFound.length}/12
                      </div>
                    </div>
                    <div style="display:flex;gap:6px;">
                      <button class="hud-btn" data-load="${slotId}">Load</button>
                      <button class="hud-btn" data-del="${slotId}" style="border-color:rgba(224,96,112,0.45);color:#f2a0ab;">Clear</button>
                    </div>
                  </div>
                `;
              })
              .join('')}
            <div class="backup-bar" style="margin-top:14px;">
              <div>
                <div style="font-size:0.84rem;color:#f2e8d5;">Local Save Backup</div>
                <div style="font-size:0.74rem;color:#93a2bd;">Keep a local copy or transfer between browsers</div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="hud-btn" id="btn-export-save">${ICONS.download}<span>Export</span></button>
                <button class="hud-btn" id="btn-import-save">${ICONS.upload}<span>Import</span></button>
                <input type="file" id="input-import-save" accept="application/json,.json" style="display:none;" />
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.bindModalClose();
    this.bindBackupButtons();
    this.modalLayerEl.querySelectorAll('[data-new]').forEach((b) =>
      b.addEventListener('click', () => {
        this.hooks.onOpenModal(null);
        this.hooks.onNewGame(Number((b as HTMLElement).dataset.new));
      })
    );
    this.modalLayerEl.querySelectorAll('[data-load]').forEach((b) =>
      b.addEventListener('click', () => {
        this.hooks.onOpenModal(null);
        this.hooks.onContinueSlot(Number((b as HTMLElement).dataset.load));
      })
    );
    this.modalLayerEl.querySelectorAll('[data-del]').forEach((b) =>
      b.addEventListener('click', () => {
        const sid = Number((b as HTMLElement).dataset.del);
        this.hooks.onDeleteSlot(sid);
        this.renderSlotsModal();
        const nextBtn = this.modalLayerEl.querySelector(`[data-new="${sid}"], #modal-close`) as HTMLElement | null;
        nextBtn?.focus();
      })
    );
  }

  public updateMusicBoxPlaying(activeMusicTheme: MusicThemeId): void {
    this.modalLayerEl.querySelectorAll('[data-track]').forEach((btn) => {
      const track = (btn as HTMLElement).dataset.track as MusicThemeId;
      const playing = track === activeMusicTheme;
      btn.classList.toggle('playing', playing);
      const badge = btn.querySelector('.music-play-badge');
      if (badge) badge.innerHTML = playing ? ICONS.music : ICONS.play;
      const stateEl = btn.querySelector('.music-state');
      if (stateEl) stateEl.textContent = playing ? 'Playing' : 'Listen';
    });
  }

  private renderMemoriesModal(meta: MetaProgress, activeMusicTheme: MusicThemeId): void {
    const endingIds: EndingId[] = ['dawn', 'echo', 'amber', 'iron'];
    this.modalLayerEl.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-card" style="max-width:720px;">
          <div class="modal-header">
            <div class="modal-title">${ICONS.book} MEMORIES &amp; LANTERN MUSIC BOX</div>
            <button class="modal-close" id="modal-close">Close</button>
          </div>
          <div class="modal-body">
            <div class="modal-tabs">
              <button class="modal-tab ${this.memoriesTab === 'endings' ? 'active' : ''}" id="tab-endings">
                ${ICONS.book} Endings Gallery (${meta.endingsSeen.length}/4)
              </button>
              <button class="modal-tab ${this.memoriesTab === 'music' ? 'active' : ''}" id="tab-music">
                ${ICONS.music} Lantern Music Box (12)
              </button>
            </div>

            ${
              this.memoriesTab === 'endings'
                ? `<div class="ending-gallery-list">
                    ${endingIds
                      .map((id) => {
                        const seen = meta.endingsSeen.includes(id);
                        if (!seen) {
                          const h = ENDING_HINTS[id];
                          return `
                            <div class="ending-gallery-card locked">
                              <div class="lore-tag">${this.esc(h.label)} · Unseen</div>
                              <div class="lore-title" style="color:#8f9eb8;">Unwritten Horizon</div>
                              <div class="lore-summary" style="color:#93a2bd;font-style:italic;">${this.esc(h.hint)}</div>
                            </div>
                          `;
                        }
                        const info = ENDING_TEXTS[id];
                        return `
                          <div class="ending-gallery-card">
                            <div class="lore-tag">${this.esc(info.label)}</div>
                            <div class="lore-title">${this.esc(info.title)}</div>
                            <div class="lore-summary" style="white-space:pre-line;">${this.esc(info.poem)}</div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>`
                : `<div class="music-list">
                    ${MUSIC_BOX_TRACKS.map((t) => {
                      const playing = activeMusicTheme === t.id;
                      return `
                        <button class="music-row ${playing ? 'playing' : ''}" data-track="${t.id}">
                          <span class="music-play-badge">${playing ? ICONS.music : ICONS.play}</span>
                          <div style="text-align:left;">
                            <div class="music-title">${this.esc(t.title)}</div>
                            <div class="music-sub">${this.esc(t.subtitle)}</div>
                          </div>
                          <span class="music-state">${playing ? 'Playing' : 'Listen'}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>`
            }
          </div>
        </div>
      </div>
    `;

    this.bindModalClose();
    this.modalLayerEl.querySelector('#tab-endings')?.addEventListener('click', () => {
      this.memoriesTab = 'endings';
      this.renderMemoriesModal(meta, activeMusicTheme);
      (this.modalLayerEl.querySelector('#tab-endings') as HTMLElement | null)?.focus();
    });
    this.modalLayerEl.querySelector('#tab-music')?.addEventListener('click', () => {
      this.memoriesTab = 'music';
      this.renderMemoriesModal(meta, activeMusicTheme);
      (this.modalLayerEl.querySelector('#tab-music') as HTMLElement | null)?.focus();
    });
    this.modalLayerEl.querySelectorAll('[data-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const track = (btn as HTMLElement).dataset.track as MusicThemeId;
        if (track) this.hooks.onPlayMusicBoxTrack(track);
      });
    });
  }

  private renderControlsModal(isTouch: boolean): void {
    const controls = isTouch
      ? [
          ['Left Side Touch', 'Slide anywhere on the left half for a floating analog joystick that follows your thumb'],
          ['Act Button', 'Speak, inspect, and interact (glows when something is near)'],
          ['Soul Button', 'Toggle Soul Sight to reveal hidden paths and murals'],
          ['Dash / Shift / Tea', 'Tap right-hand duel buttons to evade, borrow protection, or heal'],
          ['Pause Icon', 'Pause exploration or duels and adjust Gentle Flame anytime'],
        ]
      : [
          ['WASD / Arrows', 'Walk across the Vale and glide inside duels'],
          ['Hold Shift', 'Brisk Step while exploring'],
          ['E / Enter', 'Interact, advance dialogue, or Release a soothed spirit'],
          ['Q / X', 'Toggle Soul Sight while exploring, or Auren Shift in duels'],
          ['Space', 'Dash through hazards in duels, or advance scenes'],
          ['T', 'Speak with your companion about the current room'],
          ['J / M', 'Open Constellation Journal (J) or Tasks & Map (M)'],
          ['R', 'Drink Chamomile Tea during a duel'],
          ['Esc', 'Pause exploration or duels and open settings'],
        ];

    this.modalLayerEl.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-card" style="max-width:620px;">
          <div class="modal-header">
            <div class="modal-title">${ICONS.help} CONTROLS &amp; CREDITS</div>
            <button class="modal-close" id="modal-close">Close</button>
          </div>
          <div class="modal-body">
            <div class="task-section-title">${isTouch ? 'Touch Controls' : 'Keyboard Controls'}</div>
            <div class="controls-grid">
              ${controls
                .map(
                  ([key, desc]) => `
                <div class="control-row">
                  <span class="control-key">${this.esc(key)}</span>
                  <span class="control-desc">${this.esc(desc)}</span>
                </div>`
                )
                .join('')}
            </div>

            <div class="task-section-title" style="margin-top:18px;">About The Borrowed Flame</div>
            <div class="slot-card" style="flex-direction:column;align-items:flex-start;gap:8px;">
              <div style="font-family:var(--font-story);font-size:1.06rem;color:#f2e8d5;line-height:1.55;">
                An original emotional chamber adventure crafted with handcrafted pixel art, real-time Bell-Astrolabe duels, and twelve procedural Web Audio chamber themes.
              </div>
              <div style="font-size:0.78rem;color:#93a2bd;line-height:1.5;">
                100% local storage with zero cloud accounts or tracking. Export your local backup anytime from Settings or Save Slots.
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    this.bindModalClose();
  }

  private renderBattleGuideModal(isTouch: boolean): void {
    this.modalLayerEl.innerHTML = `
      <div class="modal-backdrop" id="guide-bg">
        <div class="modal-card" style="max-width:600px;">
          <div class="modal-header">
            <div class="modal-title">${ICONS.lantern} THE BELL-ASTROLABE DUEL</div>
          </div>
          <div class="modal-body">
            <div class="battle-guide-grid">
              <div class="battle-guide-item memory">
                <div class="guide-badge">Emerald Memory Chimes</div>
                <p>Stand inside glowing green circles to illuminate forgotten memories and raise Understanding. At 100%, step to the center or activate Release to soothe the spirit.</p>
              </div>
              <div class="battle-guide-item strike">
                <div class="guide-badge">Amber Strike Chimes</div>
                <p>Stand inside golden circles to strike a spirit's form directly if you choose force over mercy.</p>
              </div>
              <div class="battle-guide-item shift">
                <div class="guide-badge">Auren Shift &amp; Dash</div>
                <p>${
                  isTouch
                    ? 'Touch anywhere on the left half to steer with the floating joystick, even above the ring deck. Tap Dash to slip through hazards, Shift to borrow golden protection, or Tea to restore Warmth.'
                    : 'Glide with WASD or Arrows, press Space to Dash through hazards, Q for Auren Shift, R for Chamomile Tea, and Esc to Pause anytime.'
                }</p>
              </div>
            </div>
            <div style="display:flex;justify-content:center;margin-top:18px;">
              <button class="menu-btn" id="btn-guide-go" style="width:min(280px,100%);">
                <span class="btn-dia">${ICONS.diamond}</span>Enter the Astrolabe<span class="btn-dia">${ICONS.diamond}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    const dismiss = () => this.hooks.onDismissBattleGuide();
    this.modalLayerEl.querySelector('#btn-guide-go')?.addEventListener('click', dismiss);
    this.modalLayerEl.querySelector('#guide-bg')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) dismiss();
    });
  }

  private bindBackupButtons(): void {
    this.modalLayerEl.querySelector('#btn-export-save')?.addEventListener('click', () => {
      this.hooks.onExportSave();
    });
    const fileInput = this.modalLayerEl.querySelector('#input-import-save') as HTMLInputElement | null;
    this.modalLayerEl.querySelector('#btn-import-save')?.addEventListener('click', () => {
      fileInput?.click();
    });
    fileInput?.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          this.hooks.onImportSave(reader.result);
        }
      };
      reader.readAsText(file);
      fileInput.value = '';
    });
  }

  private bindModalClose(): void {
    this.modalLayerEl.querySelector('#modal-close')?.addEventListener('click', () => this.hooks.onOpenModal(null));
    this.modalLayerEl.querySelector('#modal-bg')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.hooks.onOpenModal(null);
    });
  }

  private esc(s: string): string {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
