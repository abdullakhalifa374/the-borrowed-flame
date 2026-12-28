import { LORE_NODES, SHARD_MEMORIES } from '../data/lore';
import { getTasks } from '../data/tasks';
import { REGION_ORDER, ROOMS } from '../data/world';
import { BattleEngine } from '../engine/BattleEngine';
import { drawPortrait } from '../engine/PortraitRenderer';
import { PrologueSlide } from '../engine/PrologueScene';
import { SaveManager } from '../storage/SaveManager';
import { DialogueChoice, DialogueLine, EndingId, GameState, MetaProgress, SettingsState } from '../types';
import { ICONS } from './Icons';

export interface UIHooks {
  onNewGame: (slotId: number) => void;
  onContinueSlot: (slotId: number) => void;
  onDeleteSlot: (slotId: number) => void;
  onToggleSoulSight: () => void;
  onTalkAuren: () => void;
  onInteract: () => void;
  onOpenModal: (modal: 'journal' | 'map' | 'settings' | 'pause' | 'slots' | null) => void;
  onUpdateSettings: (s: SettingsState) => void;
  onAdvanceDialogue: () => void;
  onChooseDialogue: (choice: DialogueChoice) => void;
  onReturnTitle: () => void;
  onStartEpilogue: () => void;
  onSaveNow: () => void;
  onAdvancePrologue: () => void;
  onSkipPrologue: () => void;
  onUnlockAudio: () => void;
  onBattleDash: () => void;
}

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
  private selectedLoreId: string = LORE_NODES[0].id;
  private bannerTimeout: number | null = null;
  private battleHudBuilt = false;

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
    this.touchLayerEl.querySelector('#touch-soul')?.addEventListener('click', () => this.hooks.onToggleSoulSight());
    this.touchLayerEl.querySelector('#touch-act')?.addEventListener('click', () => this.hooks.onInteract());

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
    if (!promptLabel) {
      this.promptLayerEl.innerHTML = '';
      return;
    }
    this.promptLayerEl.innerHTML = `<button class="interact-prompt ${showTouch ? 'touch-pos' : ''}" id="hud-interact">${
      showTouch ? '' : '<kbd>E</kbd>'
    }<span>${this.esc(promptLabel)}</span></button>`;
    this.promptLayerEl.querySelector('#hud-interact')?.addEventListener('click', () => this.hooks.onInteract());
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

  public renderTitle(meta: MetaProgress, _audioReady = false, isTouch = false): void {
    this.battleHudBuilt = false;
    this.setTouchControlsVisible(false);
    this.updateInteractPrompt(null, isTouch);
    const recent = SaveManager.getMostRecentSlot();
    const endingsCount = meta.endingsSeen.length;

    this.mainLayerEl.innerHTML = `
      <div class="title-screen">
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
          ${
            recent
              ? `<button class="menu-btn" id="btn-continue"><span class="btn-dia">${ICONS.diamond}</span>Continue Journey<span class="btn-dia">${ICONS.diamond}</span></button>`
              : ''
          }
          <button class="menu-btn" id="btn-new"><span class="btn-dia">${ICONS.diamond}</span>${recent ? 'Save Slots' : 'Begin Journey'}<span class="btn-dia">${ICONS.diamond}</span></button>
          <button class="menu-btn secondary" id="btn-settings">Audio &amp; Settings</button>
        </div>

        <div class="title-footer">
          ${
            isTouch
              ? 'Touch Joystick to Walk · Tap Buttons to Act · Saved Locally'
              : 'WASD / Arrows · E Interact · Q Soul Sight · T Companion · M Tasks · Saved Locally'
          }
        </div>
      </div>
    `;

    this.mainLayerEl.querySelector('#btn-continue')?.addEventListener('click', () => {
      if (recent) this.hooks.onContinueSlot(recent.slotId);
    });
    this.mainLayerEl.querySelector('#btn-new')?.addEventListener('click', () => {
      if (!recent) this.hooks.onNewGame(1);
      else this.hooks.onOpenModal('slots');
    });
    this.mainLayerEl.querySelector('#btn-settings')?.addEventListener('click', () => {
      this.hooks.onOpenModal('settings');
    });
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
                <div class="crest-bells">${bellIcons}</div>
                <div class="crest-counters">
                  <span class="crest-chip" title="Chamomile Tea">${ICONS.tea} ${state.teaCount}</span>
                  <span class="crest-chip" title="Memory Shards">${ICONS.shard} ${state.shardsFound.length}</span>
                </div>
              </div>
            </div>
          </div>

          <button class="hud-task-card" id="hud-task-open" title="View All Tasks & Map">
            <div class="hud-task-kicker">${ICONS.diamond} <span>Task</span></div>
            <div class="hud-task-title">${this.esc(tasks.currentMain.title)}</div>
          </button>
        </div>

        <div class="hud-actions">
          ${
            !state.epilogueMode
              ? `<button class="hud-btn ${soulSight ? 'active-soul' : ''}" id="hud-soul" title="Toggle Soul Sight">
                  ${ICONS.eye}<span>Soul Sight</span>${showTouch ? '' : '<kbd>Q</kbd>'}
                </button>`
              : ''
          }
          <button class="hud-btn" id="hud-talk" title="Speak with Companion">
            ${ICONS.flame}<span>${state.epilogueMode ? 'Reflect' : 'Auren'}</span>${showTouch ? '' : '<kbd>T</kbd>'}
          </button>
          <button class="hud-btn" id="hud-journal" title="Constellation Journal">
            ${ICONS.constellation}<span>${state.loreUnlocked.length}/16</span>${showTouch ? '' : '<kbd>J</kbd>'}
          </button>
          <button class="hud-btn" id="hud-map" title="Tasks & Map">
            ${ICONS.compass}<span>Tasks</span>${showTouch ? '' : '<kbd>M</kbd>'}
          </button>
          <button class="hud-btn icon-only" id="hud-pause" title="Menu">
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
      this.mainLayerEl.appendChild(box);
      box.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        this.hooks.onAdvanceDialogue();
      });
    }

    const availableChoices = (line.choices ?? []).filter((c) => !c.condition || c.condition(state));
    const showChoices = isFinished && availableChoices.length > 0;

    box.innerHTML = `
      <div class="dialogue-nameplate">${this.esc(line.speaker)}</div>
      <div class="dialogue-inner">
        <div class="dialogue-portrait-wrap">
          <canvas id="dialogue-portrait" width="96" height="96"></canvas>
        </div>
        <div class="dialogue-content">
          <div class="dialogue-text ${line.effect === 'whisper' ? 'whisper' : ''}">${this.esc(shownText)}</div>
          ${
            showChoices
              ? `<div class="dialogue-choices">${availableChoices
                  .map(
                    (c, idx) =>
                      `<button class="dialogue-choice-btn ${idx === selectedChoice ? 'selected' : ''}" data-idx="${idx}"><span class="choice-dia">${ICONS.diamond}</span>${this.esc(
                        c.text
                      )}</button>`
                  )
                  .join('')}</div>`
              : isFinished
              ? `<div class="dialogue-continue"><span>Continue</span>${ICONS.chevronDown}</div>`
              : ''
          }
        </div>
      </div>
    `;

    this.portraitCanvas = box.querySelector('#dialogue-portrait');
    if (this.portraitCanvas) {
      drawPortrait(this.portraitCanvas, line.voice, line.expression ?? 'neutral', performance.now() / 1000, !isFinished);
    }

    if (showChoices) {
      box.querySelectorAll('.dialogue-choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number((btn as HTMLElement).dataset.idx);
          const chosen = availableChoices[idx];
          if (chosen) this.hooks.onChooseDialogue(chosen);
        });
      });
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
    this.mainLayerEl.querySelector('.dialogue-frame')?.remove();
  }

  // In-Place Patched Astrolabe Duel HUD (ZERO DOM teardown per tick, never drops taps on mobile!)
  public renderBattleHud(battle: BattleEngine, isTouch = false): void {
    this.setTouchControlsVisible(false);
    this.updateInteractPrompt(null, isTouch);
    const hpPct = Math.max(0, Math.round((battle.bossHp / battle.def.maxHp) * 100));
    const soothePct = Math.max(0, Math.min(100, Math.round((battle.soothe / battle.def.sootheTarget) * 100)));
    const pPct = Math.max(0, Math.round((battle.playerHp / battle.playerMaxHp) * 100));
    const wickPct = Math.max(0, Math.round(battle.aurenEnergy));
    const ready = battle.isSootheReady();

    if (!this.battleHudBuilt || !this.mainLayerEl.querySelector('.battle-overlay')) {
      this.battleHudBuilt = true;
      this.mainLayerEl.innerHTML = `
        <div class="battle-overlay">
          <div class="astrolabe-header">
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

          <div class="astrolabe-footer">
            <div class="astro-gauge">
              <span class="crest-label">Warmth</span>
              <div class="crest-vessel" style="width:104px;"><div class="crest-vessel-fill" id="bt-p-fill" style="width:${pPct}%"></div></div>
              <span class="crest-num" id="bt-p-num">${battle.playerHp}</span>
            </div>

            <div class="astro-controls">
              <button class="hud-btn" id="bt-shift" ${battle.def.isFinale ? 'style="opacity:0.45;"' : ''}>
                ${ICONS.flame}<span id="bt-shift-lbl"></span>${isTouch ? '' : '<kbd>Q</kbd>'}
              </button>
              <button class="hud-btn" id="bt-tea">
                ${ICONS.tea}<span id="bt-tea-lbl"></span>${isTouch ? '' : '<kbd>R</kbd>'}
              </button>
              ${isTouch ? `<button class="hud-btn" id="bt-dash"><span>Dash</span></button>` : ''}
              <button class="hud-btn release-btn" id="bt-release" style="display:none;">
                ${ICONS.bell(true)}<span>Release Spirit</span>${isTouch ? '' : '<kbd>E</kbd>'}
              </button>
            </div>

            <div class="astro-hint">
              ${
                isTouch
                  ? 'Drag inside the ring to glide · Stand in <span style="color:#7ee3b8;">MEMORY</span> or <span style="color:#ecc06e;">STRIKE</span> chimes'
                  : 'WASD Glide · SPACE Dash · Stand in <span style="color:#7ee3b8;">MEMORY</span> or <span style="color:#ecc06e;">STRIKE</span> chimes'
              }
            </div>
          </div>
        </div>
      `;

      this.mainLayerEl.querySelector('#bt-shift')?.addEventListener('click', () => battle.toggleAurenShift());
      this.mainLayerEl.querySelector('#bt-tea')?.addEventListener('click', () => battle.useTea());
      this.mainLayerEl.querySelector('#bt-dash')?.addEventListener('click', () => this.hooks.onBattleDash());
      this.mainLayerEl.querySelector('#bt-release')?.addEventListener('click', () => battle.triggerRelease());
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
    modal: 'journal' | 'map' | 'settings' | 'pause' | 'slots' | null,
    state: GameState | null,
    meta: MetaProgress
  ): void {
    if (!modal) {
      this.modalLayerEl.innerHTML = '';
      return;
    }

    if (modal === 'journal' && state) this.renderJournalModal(state);
    else if (modal === 'map' && state) this.renderMapModal(state);
    else if (modal === 'settings') this.renderSettingsModal(meta.settings);
    else if (modal === 'pause' && state) this.renderPauseModal(state);
    else if (modal === 'slots') this.renderSlotsModal();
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
                      <g class="star-node" data-lore="${n.id}" style="cursor:pointer;">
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
      g.addEventListener('click', () => {
        this.selectedLoreId = (g as HTMLElement).dataset.lore ?? sel.id;
        this.renderJournalModal(state);
      });
    });
  }

  private renderMapModal(state: GameState): void {
    const currentRoom = ROOMS[state.roomId];
    const tasks = getTasks(state);
    this.modalLayerEl.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-card" style="max-width:700px;">
          <div class="modal-header">
            <div class="modal-title">${ICONS.compass} TASKS &amp; MAP OF THE VALE</div>
            <button class="modal-close" id="modal-close">Close</button>
          </div>
          <div class="modal-body">
            <div class="task-section-title">Active Mission · ${this.esc(currentRoom?.name ?? '')}</div>
            <div class="slot-card" style="border-color:rgba(236,192,110,0.62);background:#0f172b;flex-direction:column;align-items:flex-start;gap:5px;margin-bottom:16px;">
              <div style="font-family:var(--font-display);font-size:0.95rem;color:#ecc06e;display:flex;align-items:center;gap:7px;">${ICONS.diamond} ${this.esc(tasks.currentMain.title)}</div>
              <div style="font-family:var(--font-story);font-size:1.08rem;color:#f2e8d5;line-height:1.45;">${this.esc(tasks.currentMain.detail)}</div>
            </div>

            <div class="task-section-title">Main Path</div>
            <div class="task-list">
              ${tasks.mainTasks
                .map(
                  (t) => `
                <div class="task-row ${t.done ? 'done' : ''} ${t.active ? 'active' : ''}">
                  <span class="task-check">${t.done ? '✓' : t.active ? '◆' : '○'}</span>
                  <div>
                    <div class="task-name">${this.esc(t.title)}</div>
                    ${t.active ? `<div class="task-desc">${this.esc(t.detail)}</div>` : ''}
                  </div>
                </div>`
                )
                .join('')}
            </div>

            ${
              tasks.sideTasks.length > 0
                ? `
              <div class="task-section-title" style="margin-top:16px;">Side Echoes</div>
              <div class="task-list">
                ${tasks.sideTasks
                  .map(
                    (t) => `
                  <div class="task-row ${t.done ? 'done' : ''}">
                    <span class="task-check">${t.done ? '✓' : '◇'}</span>
                    <div>
                      <div class="task-name">${this.esc(t.title)}</div>
                      <div class="task-desc">${this.esc(t.detail)}</div>
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>`
                : ''
            }

            <div class="task-section-title" style="margin-top:16px;">Regions of the Vale</div>
            ${REGION_ORDER.map((r) => {
              const isHere = currentRoom?.regionId === r.id;
              const bellDone = r.bell > 0 && state.bellsRung.includes(r.bell);
              const visitedInRegion = Object.values(ROOMS).some(
                (rm) => rm.regionId === r.id && state.visitedRooms.includes(rm.id)
              );
              return `
                <div class="slot-card" style="${isHere ? 'border-color:#ecc06e;' : ''}">
                  <div>
                    <div style="font-family:var(--font-display);font-size:0.9rem;color:${
                      visitedInRegion ? '#f2e8d5' : '#6f7c96'
                    };">${visitedInRegion ? this.esc(r.name) : 'Uncharted Region'}</div>
                    <div style="font-size:0.76rem;color:#93a2bd;margin-top:2px;">
                      ${isHere ? '● Current Location' : visitedInRegion ? 'Visited' : 'Undiscovered'}
                    </div>
                  </div>
                  <div style="font-size:0.78rem;color:${bellDone ? '#ecc06e' : '#7b89a3'};display:flex;align-items:center;gap:5px;">
                    ${r.bell > 0 ? `${ICONS.bell(bellDone)}<span>${bellDone ? `Bell ${r.bell} Rung` : `Bell ${r.bell} Silent`}</span>` : 'Sanctum'}
                  </div>
                </div>
              `;
            }).join('')}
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
            </div>
          </div>
        </div>
      </div>
    `;

    this.bindModalClose();
    const update = () => {
      const next: SettingsState = {
        ...settings,
        masterVolume: Number((this.modalLayerEl.querySelector('#set-master') as HTMLInputElement).value),
        musicVolume: Number((this.modalLayerEl.querySelector('#set-music') as HTMLInputElement).value),
        sfxVolume: Number((this.modalLayerEl.querySelector('#set-sfx') as HTMLInputElement).value),
        ambienceVolume: Number((this.modalLayerEl.querySelector('#set-amb') as HTMLInputElement).value),
        gentleFlame: (this.modalLayerEl.querySelector('#set-gentle') as HTMLInputElement).checked,
        screenShake: (this.modalLayerEl.querySelector('#set-shake') as HTMLInputElement).checked,
        textSpeed: (this.modalLayerEl.querySelector('#set-text') as HTMLSelectElement).value as SettingsState['textSpeed'],
        showTouchControls: (this.modalLayerEl.querySelector('#set-touch') as HTMLSelectElement).value as SettingsState['showTouchControls'],
      };
      this.hooks.onUpdateSettings(next);
    };

    this.modalLayerEl.querySelectorAll('input, select').forEach((el) => {
      el.addEventListener('input', update);
      el.addEventListener('change', update);
    });
  }

  private renderPauseModal(state: GameState): void {
    this.modalLayerEl.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-card" style="max-width:420px;">
          <div class="modal-header">
            <div class="modal-title">PAUSED</div>
            <button class="modal-close" id="modal-close">Resume</button>
          </div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:10px;">
            <button class="menu-btn" id="p-resume">Resume Journey</button>
            <button class="menu-btn secondary" id="p-save">Save Locally (Slot ${state.slotId})</button>
            <button class="menu-btn secondary" id="p-journal">Constellation Journal</button>
            <button class="menu-btn secondary" id="p-settings">Audio &amp; Settings</button>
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
    this.modalLayerEl.querySelector('#p-title')?.addEventListener('click', () => {
      this.hooks.onOpenModal(null);
      this.hooks.onReturnTitle();
    });
  }

  private renderSlotsModal(): void {
    const slots = SaveManager.listSlots();
    this.modalLayerEl.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-card" style="max-width:560px;">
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
          </div>
        </div>
      </div>
    `;

    this.bindModalClose();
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
        this.hooks.onDeleteSlot(Number((b as HTMLElement).dataset.del));
        this.renderSlotsModal();
      })
    );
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
