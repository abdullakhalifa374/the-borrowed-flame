import { LORE_NODES } from '../data/lore';
import { REGION_ORDER, ROOMS } from '../data/world';
import { BattleEngine } from '../engine/BattleEngine';
import { drawPortrait } from '../engine/PortraitRenderer';
import { SaveManager } from '../storage/SaveManager';
import { DialogueChoice, DialogueLine, EndingId, GameState, MetaProgress, SettingsState } from '../types';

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
}

const ENDING_TEXTS: Record<EndingId, { label: string; title: string; poem: string; dawnTheme: boolean; canEpilogue: boolean }> = {
  dawn: {
    label: 'Ending I — Resolution',
    title: 'The Dawn Belongs to You',
    poem: `The fifth bell rings clear across the mirror sea.
Auren lowers their blade of light, smiles once, and steps beyond the horizon—unburdened at last.

Far behind you, the clouds above the Vale fracture into rose and pale gold.
The brass lantern hangs cool and empty at your hip.
Your hands are smaller than a Keeper's—and completely your own.`,
    dawnTheme: true,
    canEpilogue: true,
  },
  echo: {
    label: 'True Ending — The Unspoken Promise',
    title: 'Past the Quiet Tide',
    poem: `You speak Lyra's silver words into the starlit air, and ring the Great Bell together.
For one radiant heartbeat, across the shining water, a second lantern rises on the far shore to meet Auren halfway.

When morning finally breaks over the Vale of Still Bells, you do not feel left behind.
You carry no ghost—only the warmth of having loved someone well enough to walk them to the door.`,
    dawnTheme: true,
    canEpilogue: true,
  },
  amber: {
    label: 'Ending II — Stillness',
    title: 'Amber Twilight',
    poem: `You step away from the Great Bell and fold both hands around the cracked brass lantern.
Auren's golden flame settles gently back beside your heart—warm, protective, eternal.

The sun remains one finger-width above the sea.
Nothing will ever hurt you here, and nothing will ever change.
Sometimes, on quiet nights, you still wonder what morning would have felt like on your face.`,
    dawnTheme: false,
    canEpilogue: false,
  },
  iron: {
    label: 'Ending III — Alone',
    title: 'Ashes of Iron',
    poem: `The cracked lantern shatters against the bronze rim.
Without a farewell, the twilight tears open into a pale, wind-scoured dawn.

Time moves again in the Vale of Still Bells.
You proved you never needed anyone's borrowed light—yet as you walk back toward the harbor,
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
  private modalLayerEl: HTMLDivElement;

  private portraitCanvas: HTMLCanvasElement | null = null;
  private activeDialogueLine: DialogueLine | null = null;
  private selectedLoreId: string = LORE_NODES[0].id;
  private bannerTimeout: number | null = null;

  constructor(root: HTMLElement, hooks: UIHooks) {
    this.root = root;
    this.hooks = hooks;
    this.root.innerHTML = '';

    this.mainLayerEl = document.createElement('div');
    this.mainLayerEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;';

    this.areaBannerEl = document.createElement('div');
    this.areaBannerEl.className = 'area-banner';

    this.toastStackEl = document.createElement('div');
    this.toastStackEl.className = 'toast-stack';

    this.modalLayerEl = document.createElement('div');
    this.modalLayerEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:60;';

    this.curtainEl = document.createElement('div');
    this.curtainEl.className = 'curtain';

    this.root.append(this.mainLayerEl, this.areaBannerEl, this.toastStackEl, this.modalLayerEl, this.curtainEl);
  }

  public setCurtain(visible: boolean): void {
    this.curtainEl.classList.toggle('visible', visible);
  }

  public showAreaBanner(title: string, subtitle: string): void {
    this.areaBannerEl.innerHTML = `
      <div class="area-banner-title">${this.esc(title)}</div>
      <div class="area-banner-line"></div>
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
    el.innerHTML = `<div class="toast-title">${this.esc(title)}</div><div class="toast-body">${this.esc(body)}</div>`;
    this.toastStackEl.appendChild(el);
    window.setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.5s ease';
      window.setTimeout(() => el.remove(), 500);
    }, 3400);
  }

  public renderTitle(meta: MetaProgress): void {
    const recent = SaveManager.getMostRecentSlot();
    const endingsCount = meta.endingsSeen.length;

    this.mainLayerEl.innerHTML = `
      <div class="title-screen">
        <div class="title-header">
          <div class="title-kicker">A Tale of Two Souls &amp; Five Silent Bells</div>
          <h1 class="title-main">THE BORROWED FLAME</h1>
          <p class="title-sub">"Some lights are lent to carry us through the dark—until we learn to stand in the dawn."</p>
          ${
            endingsCount > 0
              ? `<div class="title-stars-badge">✦ ${endingsCount} / 4 Endings Remembered</div>`
              : ''
          }
        </div>

        <div class="title-menu">
          ${
            recent
              ? `<button class="menu-btn" id="btn-continue">Continue Journey</button>`
              : ''
          }
          <button class="menu-btn" id="btn-new">${recent ? 'New Journey / Save Slots' : 'Begin Journey'}</button>
          <button class="menu-btn secondary" id="btn-settings">Audio &amp; Settings</button>
        </div>

        <div class="title-footer">
          WASD / Arrows to Walk · E / Enter to Interact · Q for Soul Sight · T to Speak · All progress saved locally
        </div>
      </div>
    `;

    this.mainLayerEl.querySelector('#btn-continue')?.addEventListener('click', () => {
      if (recent) this.hooks.onContinueSlot(recent.slotId);
    });
    this.mainLayerEl.querySelector('#btn-new')?.addEventListener('click', () => {
      if (!recent) {
        this.hooks.onNewGame(1);
      } else {
        this.hooks.onOpenModal('slots');
      }
    });
    this.mainLayerEl.querySelector('#btn-settings')?.addEventListener('click', () => {
      this.hooks.onOpenModal('settings');
    });
  }

  public renderExploreHud(
    state: GameState,
    soulSight: boolean,
    promptLabel: string | null,
    showTouch: boolean
  ): void {
    const hpPct = Math.max(0, Math.min(100, Math.round((state.hp / state.maxHp) * 100)));
    const bellPips = [1, 2, 3, 4, 5]
      .map((i) => `<span class="bell-pip ${state.bellsRung.includes(i) ? 'rung' : ''}" title="Bell ${i}"></span>`)
      .join('');

    this.mainLayerEl.innerHTML = `
      <div class="hud-top">
        <div class="hud-lantern-card">
          <div class="hud-row">
            <span class="hud-label">${state.epilogueMode ? 'Morning' : 'Warmth'}</span>
            <span class="hud-value">${state.hp} / ${state.maxHp}</span>
          </div>
          <div class="hud-hp-bar"><div class="hud-hp-fill" style="width:${hpPct}%"></div></div>
          <div class="hud-row" style="margin-top:2px;">
            <span class="hud-label">Bells</span>
            <div class="hud-bells">${bellPips}</div>
          </div>
          <div class="hud-row">
            <span class="hud-label">Tea · Shards</span>
            <span class="hud-value">${state.teaCount}/${state.maxTea} · ${state.shardsFound.length}/12</span>
          </div>
        </div>

        <div class="hud-actions">
          ${
            !state.epilogueMode
              ? `<button class="hud-pill ${soulSight ? 'active-soul' : ''}" id="hud-soul">Soul Sight <span class="key-hint">Q</span></button>`
              : ''
          }
          <button class="hud-pill" id="hud-talk">${state.epilogueMode ? 'Reflect' : 'Auren'} <span class="key-hint">T</span></button>
          <button class="hud-pill" id="hud-journal">Lore (${state.loreUnlocked.length}/16) <span class="key-hint">J</span></button>
          <button class="hud-pill" id="hud-map">Map <span class="key-hint">M</span></button>
          <button class="hud-pill" id="hud-pause">Menu <span class="key-hint">Esc</span></button>
        </div>
      </div>

      ${
        promptLabel
          ? `<button class="interact-prompt" id="hud-interact"><span class="key-hint">E</span> ${this.esc(promptLabel)}</button>`
          : ''
      }

      ${
        showTouch
          ? `
        <div class="touch-controls">
          <div class="touch-dpad" id="touch-dpad"><div class="touch-knob" id="touch-knob"></div></div>
          <div class="touch-btns">
            <button class="touch-action-btn" id="touch-soul">Soul</button>
            <button class="touch-action-btn" id="touch-act">Act</button>
          </div>
        </div>`
          : ''
      }
    `;

    this.mainLayerEl.querySelector('#hud-soul')?.addEventListener('click', () => this.hooks.onToggleSoulSight());
    this.mainLayerEl.querySelector('#hud-talk')?.addEventListener('click', () => this.hooks.onTalkAuren());
    this.mainLayerEl.querySelector('#hud-journal')?.addEventListener('click', () => this.hooks.onOpenModal('journal'));
    this.mainLayerEl.querySelector('#hud-map')?.addEventListener('click', () => this.hooks.onOpenModal('map'));
    this.mainLayerEl.querySelector('#hud-pause')?.addEventListener('click', () => this.hooks.onOpenModal('pause'));
    this.mainLayerEl.querySelector('#hud-interact')?.addEventListener('click', () => this.hooks.onInteract());
    this.mainLayerEl.querySelector('#touch-soul')?.addEventListener('click', () => this.hooks.onToggleSoulSight());
    this.mainLayerEl.querySelector('#touch-act')?.addEventListener('click', () => this.hooks.onInteract());
  }

  public renderDialogue(
    line: DialogueLine,
    shownText: string,
    isFinished: boolean,
    state: GameState
  ): void {
    this.activeDialogueLine = line;
    let box = this.mainLayerEl.querySelector('.dialogue-container') as HTMLDivElement | null;
    if (!box) {
      box = document.createElement('div');
      box.className = 'dialogue-container';
      this.mainLayerEl.appendChild(box);
      box.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        this.hooks.onAdvanceDialogue();
      });
    }

    const availableChoices = (line.choices ?? []).filter((c) => !c.condition || c.condition(state));
    const showChoices = isFinished && availableChoices.length > 0;

    box.innerHTML = `
      <div class="dialogue-portrait-wrap">
        <canvas id="dialogue-portrait" width="84" height="84"></canvas>
      </div>
      <div class="dialogue-content">
        <div class="dialogue-speaker">
          <span>${this.esc(line.speaker)}</span>
        </div>
        <div class="dialogue-text ${line.effect === 'whisper' ? 'whisper' : ''}">${this.esc(shownText)}</div>
        ${
          showChoices
            ? `<div class="dialogue-choices">${availableChoices
                .map((c, idx) => `<button class="dialogue-choice-btn" data-idx="${idx}">▸ ${this.esc(c.text)}</button>`)
                .join('')}</div>`
            : isFinished
            ? `<div class="dialogue-continue">Press E / Space / Click ▸</div>`
            : ''
        }
      </div>
    `;

    this.portraitCanvas = box.querySelector('#dialogue-portrait');
    if (this.portraitCanvas) {
      drawPortrait(this.portraitCanvas, line.voice, line.expression ?? 'neutral', performance.now() / 1000);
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

  public updatePortraitTick(timeSec: number): void {
    if (this.portraitCanvas && this.activeDialogueLine) {
      drawPortrait(
        this.portraitCanvas,
        this.activeDialogueLine.voice,
        this.activeDialogueLine.expression ?? 'neutral',
        timeSec
      );
    }
  }

  public clearDialogue(): void {
    this.activeDialogueLine = null;
    this.portraitCanvas = null;
    this.mainLayerEl.querySelector('.dialogue-container')?.remove();
  }

  public renderBattleHud(battle: BattleEngine): void {
    const hpPct = Math.max(0, Math.round((battle.bossHp / battle.def.maxHp) * 100));
    const soothePct = Math.max(0, Math.min(100, Math.round((battle.soothe / battle.def.sootheTarget) * 100)));
    const ready = battle.isSootheReady();

    let bottomControls = '';
    if (battle.phase === 'menu') {
      bottomControls = `
        <div class="battle-cmd-grid">
          <button class="battle-btn" id="bt-strike">STRIKE<span class="sub">Your Flame</span></button>
          <button class="battle-btn ${ready ? 'soothe-ready' : ''}" id="bt-attune">${ready ? 'RELEASE' : 'ATTUNE'}<span class="sub">${ready ? 'Let Them Rest' : 'Listen & Reach'}</span></button>
          <button class="battle-btn invoke" id="bt-invoke" ${battle.def.isFinale ? 'style="opacity:0.45;"' : ''}>INVOKE<span class="sub">${battle.def.isFinale ? 'Lantern Empty' : 'Call Auren'}</span></button>
          <button class="battle-btn" id="bt-tea" ${battle.teaCount <= 0 ? 'disabled' : ''}>MEND<span class="sub">Tea (${battle.teaCount})</span></button>
        </div>
      `;
    } else if (battle.phase === 'attune_menu') {
      const actions = battle.getAvailableAttuneActions();
      bottomControls = `
        <div class="attune-list">
          ${actions
            .map(
              (a, i) => `
            <button class="attune-item" data-aidx="${i}">
              <div class="title">${this.esc(a.label)}</div>
              <div class="hint">${this.esc(a.hint)}</div>
            </button>`
            )
            .join('')}
          <button class="attune-item" id="bt-back">
            <div class="title">← Back</div>
            <div class="hint">Return to main commands</div>
          </button>
        </div>
      `;
    } else if (battle.phase === 'strike_timing') {
      bottomControls = `
        <div style="text-align:center;">
          <button class="menu-btn" id="bt-confirm-strike" style="width:240px;">Strike Now [Space / E]</button>
        </div>
      `;
    } else if (battle.phase === 'dodge') {
      bottomControls = `
        <div style="text-align:center;font-size:0.82rem;color:#b8c8e2;letter-spacing:0.06em;">
          Move with WASD / Arrows (or Drag) · Press SPACE / SHIFT to Dash · Catch <span style="color:#7ee3b8;">Emerald Orbs</span> to build Resonance!
        </div>
      `;
    }

    this.mainLayerEl.innerHTML = `
      <div class="battle-overlay">
        <div class="battle-header">
          <div class="battle-boss-name">${this.esc(battle.def.name)}</div>
          <div class="battle-boss-sub">${this.esc(battle.def.subtitle)}</div>
          <div class="battle-bars">
            <div class="bar-wrap">
              <label><span>Form</span><span>${battle.bossHp}/${battle.def.maxHp}</span></label>
              <div class="bar-track"><div class="bar-fill-hp" style="width:${hpPct}%"></div></div>
            </div>
            <div class="bar-wrap">
              <label><span>Resonance (Soothe)</span><span>${soothePct}%</span></label>
              <div class="bar-track"><div class="bar-fill-soothe" style="width:${soothePct}%"></div></div>
            </div>
          </div>
        </div>

        <div class="battle-bottom">
          <div class="battle-stats-strip">
            <span>Nio's Warmth: <strong style="color:#f5d284;">${battle.playerHp} / ${battle.playerMaxHp}</strong></span>
            <span>Turn ${battle.turnNumber + 1}</span>
          </div>
          <div class="battle-narration">${this.esc(battle.narration)}</div>
          ${bottomControls}
        </div>
      </div>
    `;

    this.mainLayerEl.querySelector('#bt-strike')?.addEventListener('click', () => battle.startStrike());
    this.mainLayerEl.querySelector('#bt-attune')?.addEventListener('click', () => {
      if (ready) battle.triggerRelease();
      else battle.openAttuneMenu();
    });
    this.mainLayerEl.querySelector('#bt-invoke')?.addEventListener('click', () => battle.triggerInvoke());
    this.mainLayerEl.querySelector('#bt-tea')?.addEventListener('click', () => battle.useTea());
    this.mainLayerEl.querySelector('#bt-back')?.addEventListener('click', () => battle.backToMenu());
    this.mainLayerEl.querySelector('#bt-confirm-strike')?.addEventListener('click', () => battle.confirmStrike());

    const avail = battle.getAvailableAttuneActions();
    this.mainLayerEl.querySelectorAll('.attune-item[data-aidx]').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = Number((el as HTMLElement).dataset.aidx);
        if (avail[idx]) battle.chooseAttune(avail[idx]);
      });
    });
  }

  public renderEnding(ending: EndingId, state: GameState, meta: MetaProgress): void {
    const info = ENDING_TEXTS[ending];
    const mins = Math.max(1, Math.round(state.playTimeSeconds / 60));

    this.mainLayerEl.innerHTML = `
      <div class="ending-screen ${info.dawnTheme ? 'dawn-theme' : ''}">
        <div class="ending-label">${this.esc(info.label)}</div>
        <h1 class="ending-title">${this.esc(info.title)}</h1>
        <p class="ending-poem">${this.esc(info.poem)}</p>
        <div style="font-size:0.8rem;color:#a8b8d4;margin-bottom:24px;letter-spacing:0.08em;">
          Memories Uncovered: ${state.loreUnlocked.length}/16 · Shards: ${state.shardsFound.length}/12 · Endings Seen: ${meta.endingsSeen.length}/4 · Journey: ~${mins} min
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

    if (modal === 'journal' && state) {
      this.renderJournalModal(state);
    } else if (modal === 'map' && state) {
      this.renderMapModal(state);
    } else if (modal === 'settings') {
      this.renderSettingsModal(meta.settings);
    } else if (modal === 'pause' && state) {
      this.renderPauseModal(state);
    } else if (modal === 'slots') {
      this.renderSlotsModal();
    }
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
            <div class="modal-title">CONSTELLATION OF MEMORIES (${state.loreUnlocked.length} / ${LORE_NODES.length})</div>
            <button class="modal-close" id="modal-close">Close [Esc]</button>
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
                        both ? 'rgba(240,195,109,0.55)' : 'rgba(132,197,255,0.12)'
                      }" stroke-width="${both ? 0.6 : 0.35}" />`;
                    })
                  ).join('')}
                  ${LORE_NODES.map((n) => {
                    const isUn = state.loreUnlocked.includes(n.id);
                    const isSel = n.id === sel.id;
                    const fill = !isUn
                      ? '#25314d'
                      : n.category === 'secret'
                      ? '#a78bfa'
                      : n.category === 'auren'
                      ? '#84c5ff'
                      : '#f0c36d';
                    return `
                      <g class="star-node" data-lore="${n.id}" style="cursor:pointer;">
                        ${isSel ? `<circle cx="${n.x}" cy="${n.y}" r="4.2" fill="none" stroke="#fff3c4" stroke-width="0.55" />` : ''}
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
                    : 'Explore the Vale, inspect weathered tablets, and use Soul Sight [Q] to uncover hidden memories.'
                }</div>
                ${unlocked ? `<div class="lore-quote">${this.esc(sel.inscription)}</div>` : ''}
              </div>
            </div>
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
    this.modalLayerEl.innerHTML = `
      <div class="modal-backdrop" id="modal-bg">
        <div class="modal-card" style="max-width:640px;">
          <div class="modal-header">
            <div class="modal-title">MAP OF THE VALE OF STILL BELLS</div>
            <button class="modal-close" id="modal-close">Close [Esc]</button>
          </div>
          <div class="modal-body">
            <p style="font-family:var(--font-story);font-size:1.05rem;color:#c8d4ea;margin-bottom:14px;">
              Current Location: <strong style="color:#f0c36d;">${this.esc(currentRoom?.name ?? '')}</strong>
            </p>
            ${REGION_ORDER.map((r) => {
              const isHere = currentRoom?.regionId === r.id;
              const bellDone = r.bell > 0 && state.bellsRung.includes(r.bell);
              const visitedInRegion = Object.values(ROOMS).some(
                (rm) => rm.regionId === r.id && state.visitedRooms.includes(rm.id)
              );
              return `
                <div class="slot-card" style="${isHere ? 'border-color:#f0c36d;' : ''}">
                  <div>
                    <div style="font-family:var(--font-display);font-size:0.95rem;color:${
                      visitedInRegion ? '#f5efe0' : '#6f7c96'
                    };">${visitedInRegion ? this.esc(r.name) : 'Uncharted Region'}</div>
                    <div style="font-size:0.78rem;color:#9aa7bf;margin-top:3px;">
                      ${isHere ? '● You are here' : visitedInRegion ? 'Visited' : 'Follow the bells east & north'}
                    </div>
                  </div>
                  <div style="font-size:0.8rem;color:${bellDone ? '#f0c36d' : '#7b89a3'};">
                    ${r.bell > 0 ? (bellDone ? `✦ Bell ${r.bell} Rung` : `○ Bell ${r.bell} Silent`) : 'Sanctum'}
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
                  <div style="font-size:0.74rem;color:#9aa7bf;">Extra warmth &amp; calmer battle patterns for story focus</div>
                </div>
                <input type="checkbox" id="set-gentle" ${settings.gentleFlame ? 'checked' : ''} />
              </div>
              <div class="setting-row">
                <span>Screen Shake Effects</span>
                <input type="checkbox" id="set-shake" ${settings.screenShake ? 'checked' : ''} />
              </div>
              <div class="setting-row">
                <span>On-Screen Touch Controls</span>
                <select id="set-touch" style="background:#10172c;color:#eef1f7;border:1px solid #445373;padding:5px 8px;border-radius:4px;">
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
            <button class="menu-btn secondary" id="p-save">Save Progress Locally (Slot ${state.slotId})</button>
            <button class="menu-btn secondary" id="p-journal">Constellation Journal [J]</button>
            <button class="menu-btn secondary" id="p-settings">Audio &amp; Settings</button>
            <button class="menu-btn secondary" id="p-title">Return to Title Screen</button>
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
                        <div style="font-family:var(--font-display);color:#d7e0f2;">Slot ${slotId} — Empty</div>
                        <div style="font-size:0.78rem;color:#8c99b3;">Begin a fresh journey</div>
                      </div>
                      <button class="hud-pill" data-new="${slotId}">Start New</button>
                    </div>
                  `;
                }
                const rm = ROOMS[state.roomId]?.name ?? state.roomId;
                return `
                  <div class="slot-card">
                    <div>
                      <div style="font-family:var(--font-display);color:#f0c36d;">Slot ${slotId} — ${this.esc(rm)}</div>
                      <div style="font-size:0.78rem;color:#9aa7bf;">
                        Bells: ${state.bellsRung.length}/5 · Lore: ${state.loreUnlocked.length}/16 · Shards: ${state.shardsFound.length}/12
                      </div>
                    </div>
                    <div style="display:flex;gap:6px;">
                      <button class="hud-pill" data-load="${slotId}">Load</button>
                      <button class="hud-pill" data-del="${slotId}" style="border-color:rgba(239,111,124,0.45);color:#f4a2ab;">Clear</button>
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
