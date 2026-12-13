(function () {
  'use strict';

  const Sprout = window.Sprout;
  const C = Sprout.CONFIG;
  const TAU = Math.PI * 2;

  const DEFAULT_PROGRESS = {
    stars: {},
    bestWave: 0,
    sound: true,
    tutorialSeen: false,
    lastLevel: null
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function svgIcon(name, className) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', className || 'icon');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#icon-' + name);
    svg.appendChild(use);
    return svg;
  }

  class UI {
    constructor() {
      this.game = new Sprout.Game();
      this.game.bind((type, payload) => this.handleGameEvent(type, payload));
      this.renderer = new Sprout.Renderer(document.getElementById('game-canvas'));
      this.titleScene = new Sprout.TitleScene(document.getElementById('title-canvas'));
      this.audio = Sprout.Audio;
      this.progress = this.loadProgress();
      this.currentScreen = 'title';
      this.currentTrack = 'menu';
      this.currentLevel = null;
      this.paused = false;
      this.modalId = null;
      this.audioUnlocked = false;
      this.lastCoins = null;
      this.lastHp = null;
      this.lastWave = null;
      this.syncTimer = 0;
      this.titleFrameTimer = 0;
      this.waveBannerTimer = null;
      this.boardToastTimer = null;
      this.globalToastTimer = null;
      this.tutorialStripTimer = null;
      this.resultTimer = null;
      this.resultContext = null;
      this.inspectorKey = '';
      this.waveSignature = '';
      this.intelSignature = '';
      this.intelEnemyKey = '';
      this.intelEnemyCards = new Map();
      this.wavePreviewCards = new Map();
      this.towerCards = new Map();
      this.dom = this.cacheDom();
    }

    cacheDom() {
      const byId = (id) => document.getElementById(id);
      return {
        app: byId('app'),
        screens: {
          title: byId('screen-title'),
          levels: byId('screen-levels'),
          game: byId('screen-game')
        },
        titleCanvas: byId('title-canvas'),
        titleStars: byId('title-stars'),
        titleProgress: byId('title-progress'),
        startLabel: byId('btn-start-label'),
        levelGrid: byId('level-grid'),
        levelsStars: byId('levels-stars'),
        levelsIntro: byId('levels-intro'),
        hudLevelNumber: byId('hud-level-number'),
        hudLevelName: byId('hud-level-name'),
        hudCoins: byId('hud-coins'),
        hudHp: byId('hud-hp'),
        hudWave: byId('hud-wave'),
        statCoins: byId('stat-coins'),
        statHp: byId('stat-hp'),
        speedLabel: byId('speed-label'),
        btnSpeed: byId('btn-speed'),
        towerList: byId('tower-list'),
        towerHint: byId('tower-hint'),
        dockDefault: byId('dock-default'),
        dockInspector: byId('dock-inspector'),
        inspectorIcon: byId('inspector-icon'),
        inspectorLevelDots: byId('inspector-level-dots'),
        inspectorRole: byId('inspector-role'),
        inspectorName: byId('inspector-name'),
        inspectorBlurb: byId('inspector-blurb'),
        inspectorStats: byId('inspector-stats'),
        upgradeCost: byId('upgrade-cost'),
        sellValue: byId('sell-value'),
        btnUpgrade: byId('btn-upgrade'),
        btnSell: byId('btn-sell'),
        waveKicker: byId('wave-kicker'),
        waveName: byId('wave-name'),
        waveCount: byId('wave-count'),
        wavePreview: byId('wave-enemy-preview'),
        btnWave: byId('btn-wave'),
        waveButtonLabel: byId('wave-button-label'),
        waveButtonSub: byId('wave-button-sub'),
        intelLevel: byId('intel-level'),
        intelName: byId('intel-name'),
        intelDifficulty: byId('intel-difficulty'),
        intelWaveStatus: byId('intel-wave-status'),
        intelWaveCount: byId('intel-wave-count'),
        intelProgressTrack: byId('intel-progress-track'),
        intelScoutNote: byId('intel-scout-note'),
        intelEnemies: byId('intel-enemies'),
        intelObjectiveLabel: byId('intel-objective-label'),
        intelObjectiveValue: byId('intel-objective-value'),
        intelReward: byId('intel-reward'),
        intelSpots: byId('intel-spots'),
        intelTip: byId('intel-tip'),
        fieldIntel: byId('field-intel'),
        intelSlotStage: byId('intel-slot-stage'),
        intelSlotPanel: byId('intel-slot-panel'),
        btnSkill: byId('btn-skill'),
        skillState: byId('skill-state'),
        skillFill: byId('skill-cooldown-ring'),
        buildBadge: byId('build-mode-badge'),
        buildBadgeText: byId('build-mode-text'),
        skillBadge: byId('skill-mode-badge'),
        boardFrame: byId('board-frame'),
        boardToast: byId('board-toast'),
        waveBanner: byId('wave-banner'),
        waveBannerKicker: byId('wave-banner-kicker'),
        waveBannerTitle: byId('wave-banner-title'),
        waveBannerSub: byId('wave-banner-sub'),
        tutorialStrip: byId('tutorial-strip'),
        modalLayer: byId('modal-layer'),
        modalBackdrop: byId('modal-backdrop'),
        modals: {
          help: byId('modal-help'),
          tutorial: byId('modal-tutorial'),
          pause: byId('modal-pause'),
          result: byId('modal-result')
        },
        pauseWave: byId('pause-wave'),
        pauseCoins: byId('pause-coins'),
        pauseTowers: byId('pause-towers'),
        pauseCopy: byId('pause-copy'),
        resultModal: byId('modal-result'),
        resultRibbon: byId('result-ribbon'),
        resultKicker: byId('result-kicker'),
        resultStars: byId('result-stars'),
        resultTitle: byId('result-title'),
        resultCopy: byId('result-copy'),
        resultStats: byId('result-stats'),
        resultKills: byId('result-kills'),
        resultCoins: byId('result-coins'),
        resultHp: byId('result-hp'),
        btnResultNext: byId('btn-result-next'),
        soundTitle: byId('btn-sound-title'),
        soundPause: byId('btn-sound-pause'),
        globalToast: byId('global-toast'),
        canvas: document.getElementById('game-canvas')
      };
    }

    boot() {
      this.buildTowerCards();
      this.bindEvents();
      this.positionIntel();
      this.applySoundState();
      this.updateTitleUI();
      this.showScreen('title', true);
      this.audio.setTrack('menu');
      this.currentTrack = 'menu';
    }

    loadProgress() {
      let parsed = null;
      try {
        const raw = window.localStorage.getItem(C.SAVE_KEY);
        if (raw) parsed = JSON.parse(raw);
      } catch (error) {
        parsed = null;
      }
      const progress = Object.assign({}, DEFAULT_PROGRESS, parsed || {});
      progress.stars = progress.stars && typeof progress.stars === 'object' ? progress.stars : {};
      for (const key of Object.keys(progress.stars)) {
        const level = Sprout.LEVELS.find((item) => item.id === key);
        if (!level || level.endless) {
          delete progress.stars[key];
          continue;
        }
        const value = Number(progress.stars[key]);
        if (!Number.isFinite(value) || value <= 0) delete progress.stars[key];
        else progress.stars[key] = Math.min(3, Math.max(1, Math.floor(value)));
      }
      progress.bestWave = Math.max(0, Math.floor(Number(progress.bestWave) || 0));
      progress.sound = progress.sound !== false;
      progress.tutorialSeen = !!progress.tutorialSeen;
      if (!Sprout.LEVELS.some((level) => level.id === progress.lastLevel)) progress.lastLevel = null;
      return progress;
    }

    saveProgress() {
      try {
        window.localStorage.setItem(C.SAVE_KEY, JSON.stringify(this.progress));
      } catch (error) {
        // Saving is optional; the game remains fully playable when storage is blocked.
      }
    }

    getCampaignLevels() {
      return Sprout.LEVELS.filter((level) => !level.endless);
    }

    getTotalStars() {
      return this.getCampaignLevels().reduce((total, level) => total + (this.progress.stars[level.id] || 0), 0);
    }

    getClearedCampaignCount() {
      return this.getCampaignLevels().filter((level) => (this.progress.stars[level.id] || 0) > 0).length;
    }

    isLevelUnlocked(level) {
      const campaign = this.getCampaignLevels();
      if (level.endless) {
        return campaign.some((item) => (this.progress.stars[item.id] || 0) > 0);
      }
      const index = campaign.findIndex((item) => item.id === level.id);
      if (index <= 0) return true;
      return (this.progress.stars[campaign[index - 1].id] || 0) > 0;
    }

    getNextCampaignLevel(level) {
      const campaign = this.getCampaignLevels();
      const index = campaign.findIndex((item) => item.id === level.id);
      if (index < 0 || index >= campaign.length - 1) return null;
      return campaign[index + 1];
    }

    buildTowerCards() {
      this.towerCards.clear();
      this.dom.towerList.innerHTML = '';
      Sprout.TOWER_ORDER.forEach((type, index) => {
        const config = Sprout.TOWERS[type];
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'tower-card';
        button.dataset.tower = type;
        button.setAttribute('aria-label', config.name + '，' + config.role + '，花费 ' + config.cost + ' 星币');
        button.title = config.name + ' · ' + config.role + '\n' + config.blurb;
        const hotkey = document.createElement('span');
        hotkey.className = 'tower-hotkey';
        hotkey.textContent = String(index + 1);
        const canvas = document.createElement('canvas');
        canvas.className = 'tower-icon';
        canvas.width = 88;
        canvas.height = 64;
        canvas.setAttribute('aria-hidden', 'true');
        const name = document.createElement('span');
        name.className = 'tower-name';
        name.textContent = config.name;
        const cost = document.createElement('span');
        cost.className = 'tower-cost';
        cost.textContent = String(config.cost);
        button.append(hotkey, canvas, name, cost);
        button.addEventListener('click', () => {
          if (this.currentScreen !== 'game' || this.paused || this.modalId) return;
          if (this.game.state !== 'running') return;
          this.game.selectBuildType(type);
          this.sync(true);
        });
        this.dom.towerList.appendChild(button);
        this.towerCards.set(type, button);
        Sprout.Art.paintTowerIcon(canvas, type);
      });
    }

    bindEvents() {
      const on = (id, event, handler, options) => {
        const element = document.getElementById(id);
        if (element) element.addEventListener(event, handler, options);
      };
      const clickSfx = () => {
        if (this.progress.sound) this.audio.sfx('click');
      };

      document.addEventListener('pointerdown', () => this.unlockAudio(), { capture: true });

      on('btn-start', 'click', () => {
        this.ensureAudio();
        clickSfx();
        this.showScreen('levels');
      });
      on('btn-help-title', 'click', () => {
        this.ensureAudio();
        clickSfx();
        this.openModal('help');
      });
      on('btn-levels-back', 'click', () => {
        clickSfx();
        this.showScreen('title');
      });
      on('btn-sound-title', 'click', () => this.toggleSound());
      on('btn-sound-pause', 'click', () => this.toggleSound());

      on('btn-game-back', 'click', () => this.openPause());
      on('btn-pause', 'click', () => this.openPause());
      on('btn-speed', 'click', () => {
        if (this.currentScreen !== 'game' || this.paused || this.modalId) return;
        this.game.toggleSpeed();
        this.sync(true);
      });
      on('btn-wave', 'click', () => {
        if (this.currentScreen !== 'game' || this.paused || this.modalId) return;
        if (this.game.canStartWave()) this.game.startWave();
        this.sync(true);
      });
      on('btn-skill', 'click', () => {
        if (this.currentScreen !== 'game' || this.paused || this.modalId) return;
        this.game.armSkill();
        this.sync(true);
      });
      on('btn-cancel-build', 'click', () => {
        this.game.clearSelection();
        this.sync(true);
      });
      on('btn-cancel-skill', 'click', () => {
        this.game.cancelSkill();
        this.sync(true);
      });
      on('btn-inspector-close', 'click', () => {
        this.game.clearSelection();
        this.sync(true);
      });
      on('btn-upgrade', 'click', () => {
        if (this.paused || this.modalId) return;
        this.game.upgradeSelected();
        this.sync(true);
      });
      on('btn-sell', 'click', () => {
        if (this.paused || this.modalId) return;
        this.game.sellSelected();
        this.sync(true);
      });
      on('btn-tutorial-dismiss', 'click', () => {
        this.hideTutorialStrip();
        clickSfx();
      });
      on('btn-tutorial-start', 'click', () => {
        clickSfx();
        this.closeModal();
        this.showTutorialStrip();
      });

      on('btn-resume', 'click', () => this.closeModal());
      on('btn-restart', 'click', () => {
        const level = this.currentLevel;
        if (!level) return;
        this.closeModal();
        this.startLevel(level);
      });
      on('btn-to-levels', 'click', () => {
        this.closeModal();
        this.showScreen('levels');
      });

      on('btn-result-next', 'click', () => {
        if (!this.resultContext) return;
        if (this.resultContext.type === 'victory' && this.resultContext.next) {
          const next = this.resultContext.next;
          this.closeModal();
          this.startLevel(next);
        } else {
          this.closeModal();
          this.showScreen('levels');
        }
      });
      on('btn-result-retry', 'click', () => {
        if (!this.resultContext) return;
        const level = this.resultContext.level;
        this.closeModal();
        this.startLevel(level);
      });
      on('btn-result-levels', 'click', () => {
        this.closeModal();
        this.showScreen('levels');
      });

      document.querySelectorAll('[data-close-modal]').forEach((button) => {
        button.addEventListener('click', () => {
          if (this.modalId) {
            clickSfx();
            this.closeModal();
          }
        });
      });
      this.dom.modalBackdrop.addEventListener('click', () => {
        if (this.modalId === 'pause' || this.modalId === 'help') this.closeModal();
      });

      this.dom.canvas.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        this.ensureAudio();
        if (this.currentScreen !== 'game' || this.paused || this.modalId) return;
        if (this.game.state !== 'running') return;
        const point = this.canvasPoint(event);
        this.game.handlePointerDown(point.x, point.y);
        this.sync(true);
      });
      this.dom.canvas.addEventListener('pointermove', (event) => {
        if (this.currentScreen !== 'game' || this.paused) return;
        const point = this.canvasPoint(event);
        this.game.handlePointerMove(point.x, point.y);
      });
      this.dom.canvas.addEventListener('contextmenu', (event) => event.preventDefault());

      document.addEventListener('keydown', (event) => this.handleKeyDown(event));
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && this.currentScreen === 'game'
          && this.game.state === 'running' && !this.modalId) {
          this.openPause();
        }
      });

      window.addEventListener('resize', () => {
        this.positionIntel();
        if (this.currentScreen === 'game') this.sync(true);
      });
    }

    handleKeyDown(event) {
      if (event.repeat) return;
      const tag = event.target && event.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (event.key === 'Escape') {
        if (this.modalId === 'pause' || this.modalId === 'help') {
          this.closeModal();
        } else if (this.modalId === 'tutorial') {
          this.closeModal();
          this.showTutorialStrip();
        } else if (this.currentScreen === 'game') {
          if (this.game.buildType || this.game.skillMode || this.game.selectedTower) {
            this.game.clearSelection();
            this.sync(true);
          } else if (this.game.state === 'running') {
            this.openPause();
          }
        } else if (this.currentScreen === 'levels') {
          this.showScreen('title');
        }
        return;
      }

      if (this.modalId || this.currentScreen !== 'game') return;
      if (event.key === ' ' || event.code === 'Space') {
        event.preventDefault();
        if (!this.paused && this.game.canStartWave()) this.game.startWave();
        this.sync(true);
        return;
      }
      if (event.key.toLowerCase() === 'p') {
        if (this.game.state === 'running') this.openPause();
        return;
      }
      if (event.key.toLowerCase() === 'q') {
        if (!this.paused) this.game.armSkill();
        this.sync(true);
        return;
      }
      if (/^[1-5]$/.test(event.key) && !this.paused) {
        const type = Sprout.TOWER_ORDER[Number(event.key) - 1];
        if (type) this.game.selectBuildType(type);
        this.sync(true);
      }
    }

    positionIntel() {
      const wideBattle = window.matchMedia(
        '(orientation: landscape) and (max-height: 680px), (orientation: landscape) and (min-width: 980px)'
      ).matches;
      const target = wideBattle ? this.dom.intelSlotPanel : this.dom.intelSlotStage;
      if (target && this.dom.fieldIntel.parentElement !== target) {
        target.appendChild(this.dom.fieldIntel);
      }
      if (this.dom.intelSlotStage) this.dom.intelSlotStage.hidden = wideBattle;
      if (this.dom.intelSlotPanel) this.dom.intelSlotPanel.hidden = !wideBattle;
    }

    unlockAudio() {
      if (this.audioUnlocked) return;
      this.audioUnlocked = true;
      if (this.progress.sound) {
        this.audio.init();
        this.audio.setTrack(this.currentTrack);
      }
    }

    ensureAudio() {
      this.unlockAudio();
      if (this.progress.sound && this.audio.ctx && this.audio.ctx.state === 'suspended') {
        this.audio.ctx.resume();
      }
    }

    canvasPoint(event) {
      const rect = this.dom.canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * C.VIEW_W,
        y: ((event.clientY - rect.top) / rect.height) * C.VIEW_H
      };
    }

    applySoundState() {
      document.body.classList.toggle('sound-off', !this.progress.sound);
      if (this.audio.ctx) this.audio.setEnabled(this.progress.sound);
      else this.audio.enabled = this.progress.sound;
      const label = this.progress.sound ? '关闭声音' : '打开声音';
      this.dom.soundTitle.setAttribute('aria-label', label);
      this.dom.soundTitle.setAttribute('title', label);
      this.dom.soundPause.setAttribute('aria-pressed', String(this.progress.sound));
    }

    toggleSound() {
      this.progress.sound = !this.progress.sound;
      this.ensureAudio();
      this.audio.setEnabled(this.progress.sound);
      if (this.progress.sound) {
        this.ensureAudio();
        this.audio.setTrack(this.currentTrack);
        this.audio.sfx('click');
      }
      this.saveProgress();
      this.applySoundState();
    }

    setTrack(name) {
      this.currentTrack = name;
      this.audio.setTrack(name);
    }

    showScreen(name, immediate) {
      if (!this.dom.screens[name]) return;
      this.clearResultTimer();
      this.hideWaveBanner();
      this.hideTutorialStrip();
      Object.keys(this.dom.screens).forEach((key) => {
        const screen = this.dom.screens[key];
        const active = key === name;
        screen.hidden = !active;
        screen.classList.remove('is-active');
        if (active) {
          if (immediate) {
            screen.classList.add('is-active');
          } else {
            void screen.offsetWidth;
            screen.classList.add('is-active');
          }
        }
      });
      this.dom.titleCanvas.classList.toggle('is-hidden', name !== 'title');
      this.currentScreen = name;
      this.paused = false;
      if (name === 'title') {
        this.updateTitleUI();
        this.setTrack('menu');
      } else if (name === 'levels') {
        this.renderLevels();
        this.setTrack('levels');
      } else if (name === 'game') {
        this.setTrack('game');
      }
    }

    updateTitleUI() {
      const stars = this.getTotalStars();
      const cleared = this.getClearedCampaignCount();
      this.dom.titleStars.textContent = stars + ' / 12';
      if (cleared === 0) {
        this.dom.titleProgress.textContent = '新芽档案';
        this.dom.startLabel.textContent = '进入花园';
      } else if (cleared >= 4) {
        this.dom.titleProgress.textContent = '全花园守护者';
        this.dom.startLabel.textContent = '再访花园';
      } else {
        this.dom.titleProgress.textContent = '已守住 ' + cleared + ' 片花园';
        this.dom.startLabel.textContent = '继续守夜';
      }
    }

    renderLevels() {
      this.dom.levelGrid.innerHTML = '';
      this.dom.levelsStars.textContent = String(this.getTotalStars());
      const cleared = this.getClearedCampaignCount();
      if (cleared >= 4) {
        this.dom.levelsIntro.textContent = '四片花园重新亮起星光。今晚可以试试无尽回廊，看看防线能支撑到第几波。';
      } else if (cleared > 0) {
        this.dom.levelsIntro.textContent = '星光还在延续。下一片花园更黑，但你的炮塔也会长得更高。';
      } else {
        this.dom.levelsIntro.textContent = '每一片花园都有自己的风。选一条路，种下第一株防线。';
      }

      Sprout.LEVELS.forEach((level) => {
        const unlocked = this.isLevelUnlocked(level);
        const stars = this.progress.stars[level.id] || 0;
        const endless = !!level.endless;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'level-card'
          + (unlocked ? '' : ' is-locked')
          + (endless ? ' endless-card' : '');
        button.dataset.level = level.id;
        button.setAttribute(
          'aria-label',
          level.number + ' ' + level.name + '，' + level.difficulty + (unlocked ? '' : '，未解锁')
        );

        const thumbWrap = document.createElement('span');
        thumbWrap.className = 'level-thumb-wrap';
        const canvas = document.createElement('canvas');
        canvas.className = 'level-thumb';
        canvas.width = 360;
        canvas.height = 200;
        canvas.setAttribute('aria-hidden', 'true');
        thumbWrap.appendChild(canvas);

        const index = document.createElement('span');
        index.className = 'level-index';
        index.textContent = level.number;
        thumbWrap.appendChild(index);

        const diff = document.createElement('span');
        diff.className = 'level-diff ' + level.difficultyClass;
        diff.textContent = level.difficulty;
        thumbWrap.appendChild(diff);

        if (!unlocked) {
          const lock = document.createElement('span');
          lock.className = 'level-lock';
          const lockMark = document.createElement('span');
          lockMark.className = 'level-lock-mark';
          lockMark.textContent = '▦';
          const lockText = document.createElement('span');
          lockText.textContent = endless ? '先完成任意一片花园' : '先守住上一片花园';
          lock.append(lockMark, lockText);
          thumbWrap.appendChild(lock);
        }

        const body = document.createElement('span');
        body.className = 'level-card-body';
        const info = document.createElement('span');
        info.className = 'level-info';
        const titleRow = document.createElement('span');
        titleRow.className = 'level-title-row';
        const title = document.createElement('span');
        title.className = 'level-title';
        title.textContent = level.name;
        titleRow.appendChild(title);
        info.appendChild(titleRow);
        const subtitle = document.createElement('span');
        subtitle.className = 'level-subtitle';
        subtitle.textContent = level.subtitle;
        info.appendChild(subtitle);

        const meta = document.createElement('span');
        meta.className = 'level-meta-row';
        if (endless) {
          const best = document.createElement('span');
          best.className = 'level-best';
          best.textContent = '最佳 ' + this.progress.bestWave + ' 波';
          meta.appendChild(best);
        } else {
          const waves = document.createElement('span');
          waves.textContent = level.waves.length + ' 波';
          const dot = document.createElement('span');
          dot.className = 'dot';
          const spots = document.createElement('span');
          spots.textContent = level.spots.length + ' 个石台';
          const starsEl = document.createElement('span');
          starsEl.className = 'level-stars';
          for (let i = 0; i < 3; i += 1) {
            starsEl.appendChild(svgIcon('star', 'icon' + (i < stars ? ' is-earned' : '')));
          }
          meta.append(waves, dot, spots, starsEl);
        }
        info.appendChild(meta);

        const arrow = document.createElement('span');
        arrow.className = 'level-arrow';
        arrow.appendChild(svgIcon(unlocked ? 'arrow' : 'close'));
        body.append(info, arrow);
        button.append(thumbWrap, body);

        button.addEventListener('click', () => {
          this.ensureAudio();
          if (!unlocked) {
            this.showToast(
              endless ? '先完成任意一片花园，才能进入星夜无尽。' : '先守住上一片花园，才能走进这里。',
              'warn'
            );
            this.audio.sfx('error');
            return;
          }
          if (this.progress.sound) this.audio.sfx('click');
          this.startLevel(level);
        });
        this.dom.levelGrid.appendChild(button);
        Sprout.Renderer.paintLevelThumbnail(canvas, level);
      });
    }

    prepareIntel(level) {
      this.dom.intelLevel.textContent = level.number;
      this.dom.intelName.textContent = level.name;
      this.dom.intelDifficulty.textContent = level.difficulty;
      this.dom.intelDifficulty.className = 'intel-difficulty ' + level.difficultyClass;
      this.dom.intelObjectiveLabel.textContent = level.endless ? '最佳波次' : '三星线';
      this.dom.intelObjectiveValue.textContent = level.endless
        ? this.progress.bestWave + ' 波'
        : '生命 ≥ ' + C.THREE_STAR_HP;
      this.dom.intelSpots.textContent = String(level.spots.length);
      this.dom.intelReward.textContent = '+0';
      this.dom.intelProgressTrack.innerHTML = '';
      const segments = level.endless ? 10 : level.waves.length;
      for (let i = 0; i < segments; i += 1) {
        const pip = document.createElement('i');
        const wave = level.endless ? null : level.waves[i];
        if (wave && wave.boss) pip.classList.add('is-boss');
        pip.setAttribute('title', level.endless ? '无尽波次' : '第 ' + (i + 1) + ' 波');
        this.dom.intelProgressTrack.appendChild(pip);
      }
      this.intelSignature = '';
      this.intelEnemyKey = '';
      this.intelTipText = '';
    }

    syncIntel() {
      const game = this.game;
      if (!game.level) return;
      const level = game.level;
      const ended = game.state === 'victory' || game.state === 'defeat';
      const active = game.waveState === 'active';
      let counts = {};
      let scoutNote = '';

      if (active) {
        counts = this.getRemainingCounts();
        const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
        scoutNote = '当前残余 · ' + total + ' 只';
      } else if (ended || game.pendingVictory > 0) {
        scoutNote = ended ? '今夜战报已归档' : '虫潮正在退去';
      } else {
        const upcoming = game.getUpcomingWave();
        if (upcoming) {
          counts = game.getWaveCounts(upcoming.wave);
          const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
          scoutNote = '下一波 · ' + total + ' 只';
        }
      }

      let waveStatus;
      let waveCount;
      if (ended) {
        waveStatus = '战斗结束';
        waveCount = game.endless ? '∞ ' + game.waveNumber : game.wavesCleared + ' / ' + game.totalWaves;
      } else if (active) {
        waveStatus = '当前波次';
        waveCount = game.endless ? '∞ ' + game.waveNumber : game.waveNumber + ' / ' + game.totalWaves;
      } else {
        waveStatus = game.waveNumber === 0 ? '准备布防' : '已守波次';
        waveCount = game.endless
          ? '∞ 第 ' + (game.waveNumber + 1) + ' 波'
          : game.wavesCleared + ' / ' + game.totalWaves;
      }
      this.dom.intelWaveStatus.textContent = waveStatus;
      this.dom.intelWaveCount.textContent = waveCount;
      if (level.endless) {
        this.dom.intelObjectiveValue.textContent = Math.max(this.progress.bestWave, game.wavesCleared) + ' 波';
      }

      const nextWave = active ? game.currentWave : game.getUpcomingWave()?.wave;
      const rewardWaveNumber = active ? game.waveNumber : game.waveNumber + 1;
      const nextBonus = nextWave
        ? (nextWave.bonus || 0) + (level.waveBonusGrowth || 0) * Math.max(0, rewardWaveNumber - 1)
        : 0;
      this.dom.intelReward.textContent = nextWave ? '+' + nextBonus : '—';

      const pips = this.dom.intelProgressTrack.children;
      const segmentCount = pips.length;
      let clearedCount = Math.min(segmentCount, game.wavesCleared);
      if (game.endless && game.wavesCleared > 0) {
        const rem = game.wavesCleared % segmentCount;
        clearedCount = rem === 0 ? segmentCount : rem;
      }
      const currentIndex = active && segmentCount
        ? (game.endless ? (game.waveNumber - 1) % segmentCount : Math.min(segmentCount - 1, game.waveNumber - 1))
        : -1;
      for (let i = 0; i < segmentCount; i += 1) {
        const pip = pips[i];
        pip.classList.toggle('is-cleared', i < clearedCount && i !== currentIndex);
        pip.classList.toggle('is-current', i === currentIndex);
      }

      const typeOrder = ['boss', 'brute', 'beetle', 'moth', 'runner', 'slime'];
      const types = typeOrder.filter((type) => counts[type] > 0);
      const enemyKey = ended || game.pendingVictory > 0
        ? 'none'
        : level.id + ':' + game.waveState + ':' + game.waveNumber + ':' + types.join('|');
      if (enemyKey !== this.intelEnemyKey) {
        this.intelEnemyKey = enemyKey;
        this.renderIntelEnemies(types, counts, ended || game.pendingVictory > 0);
      } else {
        this.updateIntelEnemyCounts(counts);
      }
      const hiddenTypes = Math.max(0, types.length - 4);
      this.dom.intelScoutNote.textContent = hiddenTypes
        ? scoutNote + ' · 还有 ' + hiddenTypes + ' 种'
        : scoutNote;

      const tip = this.buildIntelTip(types, active, ended);
      if (tip !== this.intelTipText) {
        this.intelTipText = tip;
        this.dom.intelTip.textContent = tip;
      }
    }

    renderIntelEnemies(types, counts, quiet) {
      this.dom.intelEnemies.innerHTML = '';
      this.intelEnemyCards.clear();
      if (!types.length) {
        const empty = document.createElement('span');
        empty.className = 'intel-empty';
        empty.textContent = quiet ? '今夜暂无战报 · 花园正在恢复' : '暂无敌情 · 先把防线种稳';
        this.dom.intelEnemies.appendChild(empty);
        return;
      }
      const briefs = {
        slime: {
          meta: '虫海',
          trait: '重炮清群',
          note: '行动缓慢，但总是成群出现。重炮或闪电菇能一次覆盖整片虫群。'
        },
        runner: {
          meta: '高速',
          trait: '豌豆点杀',
          note: '速度极快，容易从防线缝隙溜过去。把豌豆弩手放在拐角点名最稳。'
        },
        beetle: {
          meta: '护甲 ' + Sprout.ENEMIES.beetle.armor,
          trait: '重炮 / 闪电',
          note: '硬壳会减免每一次固定伤害。重炮与闪电菇的效率远高于速射。'
        },
        moth: {
          meta: '飞行 · 快',
          trait: '冰晶减速',
          note: '振翅飞行、移动迅速，薄荷冰晶的霜雾能把整群拖在炮火里。'
        },
        brute: {
          meta: '护甲 ' + Sprout.ENEMIES.brute.armor,
          trait: '冰晶 + 重炮',
          note: '血厚且护甲高。先减速，再让重炮和闪电菇持续集火，别只靠豌豆。'
        },
        boss: {
          meta: '护甲 ' + Sprout.ENEMIES.boss.armor + ' · 首领',
          trait: '星落 + 集火',
          note: '首领级威胁，护甲极厚。用星落起手眩晕，再让全阵集中输出。'
        }
      };
      types.slice(0, 4).forEach((type) => {
        const config = Sprout.ENEMIES[type];
        const brief = briefs[type] || { meta: '未知', trait: '小心应对', note: '保持警惕，及时调整防线。' };
        const card = document.createElement('div');
        card.className = 'intel-enemy' + (type === 'boss' ? ' is-boss' : '');
        card.dataset.enemyType = type;
        card.setAttribute('aria-label', config.name + ' ' + counts[type] + ' 只');
        const canvas = document.createElement('canvas');
        canvas.width = 40;
        canvas.height = 40;
        canvas.setAttribute('aria-hidden', 'true');
        Sprout.Art.paintEnemyIcon(canvas, type);
        const name = document.createElement('span');
        name.className = 'intel-enemy-name';
        name.textContent = config.name;
        const meta = document.createElement('span');
        meta.className = 'intel-enemy-meta';
        const count = document.createElement('b');
        count.textContent = '×' + counts[type];
        count.className = 'intel-enemy-count';
        const metaText = document.createElement('span');
        metaText.textContent = ' · ' + brief.meta;
        meta.append(count, metaText);
        const trait = document.createElement('span');
        trait.className = 'intel-enemy-trait';
        trait.textContent = brief.trait;
        const copy = document.createElement('span');
        copy.className = 'intel-enemy-copy';
        copy.append(name, meta, trait);
        const note = document.createElement('span');
        note.className = 'intel-enemy-note';
        note.textContent = brief.note;
        card.append(canvas, copy, note);
        this.dom.intelEnemies.appendChild(card);
        this.intelEnemyCards.set(type, { card, count, name: config.name });
      });
    }

    updateIntelEnemyCounts(counts) {
      this.intelEnemyCards.forEach((entry, type) => {
        const value = counts[type] || 0;
        entry.count.textContent = '×' + value;
        entry.card.setAttribute('aria-label', entry.name + ' ' + value + ' 只');
      });
    }

    buildIntelTip(types, active, ended) {
      const game = this.game;
      const level = game.level;
      const has = (type) => types.indexOf(type) >= 0;
      if (ended) {
        return game.state === 'victory'
          ? '星光守住了。下一片花园会更黑，记得给减速塔留位置。'
          : '萝卜被啃了一口。先补减速，再升主炮，下一夜会更稳。';
      }
      if (game.hp <= 6) {
        return '萝卜只剩 ' + game.hp + ' 点生命。别再省星落了，虫群一挤就放。';
      }
      if (active && game.skillCooldown <= 0.05 && game.enemies.filter((enemy) => !enemy.dead).length >= 5) {
        return '星落已就绪。等虫群挤在同一段弯道时落下，能一次收掉一大片。';
      }
      if (has('boss')) {
        return '首领的护甲很厚。先用冰晶拖慢，再让闪电菇和重炮一起集火。';
      }
      if (has('brute') || has('beetle')) {
        return '铁壳虫与荆棘兽会减免每次伤害。重炮和闪电菇比豌豆弩手更划算。';
      }
      if (has('moth')) {
        return '月蛾飞得很快。在长直道中段补一株薄荷冰晶，能给全线争取时间。';
      }
      if (has('runner')) {
        return '赤足虫冲得最快。把豌豆弩手放在它们刚拐弯的位置，点杀效率最高。';
      }
      if (game.towers.length === 0) {
        return '先种一株向阳花房，虫潮来之前就有底气。然后再补第一门豌豆弩手。';
      }
      if (!game.towers.some((tower) => tower.type === 'sun') && game.waveNumber <= 1) {
        return '前期经济最值钱。再攒 75 星币，找一块安全石台种下向阳花房。';
      }
      if (!game.towers.some((tower) => tower.type === 'cannon') && game.coins >= 105) {
        return '星币够买重炮了。把它放在两段路靠近的地方，溅射能同时照顾两条线。';
      }
      if (game.skillCooldown > 0.05 && game.hp >= 12) {
        return '下一波前还有时间调整。打开炮塔详情看看射程，别让石台互相抢视野。';
      }
      const fallback = {
        meadow: '弯道多，把冰晶放在第二段长直道，能让虫子多走好几步。',
        creek: '水边石台视野好。冰晶放在浅滩拐角，可以同时照顾两条路。',
        grove: '蘑菇林路线折返多。重炮放中段，一炮常常能炸到两段虫潮。',
        ruins: '遗迹路线反复折返。闪电菇放在中心，连锁能跨过两段路。',
        endless: '无尽模式先升满向阳花房，再补减速和爆发。活过今夜才算赢。'
      };
      return fallback[level.id] || '守住弯道，给减速塔留出位置，别让虫群跑成一条直线。';
    }

    startLevel(level) {
      this.ensureAudio();
      this.clearResultTimer();
      this.forceHideModals();
      this.hideWaveBanner();
      this.hideTutorialStrip();
      this.currentLevel = level;
      this.lastCoins = null;
      this.lastHp = null;
      this.inspectorKey = '';
      this.waveSignature = '';
      this.paused = false;
      this.progress.lastLevel = level.id;
      this.saveProgress();
      this.renderer.prepare(level);
      this.game.start(level);
      this.showScreen('game');
      this.dom.hudLevelNumber.textContent = level.number;
      this.dom.hudLevelName.textContent = level.name;
      this.dom.speedLabel.textContent = '1×';
      this.dom.btnSpeed.classList.remove('is-fast');
      this.prepareIntel(level);
      this.sync(true);
      this.setTrack('game');

      const needsTutorial = !this.progress.tutorialSeen && level.id === 'meadow';
      if (needsTutorial) {
        this.progress.tutorialSeen = true;
        this.saveProgress();
        window.setTimeout(() => {
          if (this.currentScreen === 'game' && this.game.level === level) {
            this.openModal('tutorial');
          }
        }, 160);
      }
    }

    showTutorialStrip() {
      if (this.currentScreen !== 'game') return;
      this.hideTutorialStrip();
      this.dom.tutorialStrip.hidden = false;
      this.tutorialStripTimer = window.setTimeout(() => {
        this.dom.tutorialStrip.hidden = true;
      }, 9000);
    }

    hideTutorialStrip() {
      if (this.tutorialStripTimer) {
        window.clearTimeout(this.tutorialStripTimer);
        this.tutorialStripTimer = null;
      }
      if (this.dom.tutorialStrip) this.dom.tutorialStrip.hidden = true;
    }

    openPause() {
      if (this.currentScreen !== 'game' || this.modalId || this.game.state !== 'running') return;
      this.dom.pauseWave.textContent = this.game.endless
        ? '∞ / ' + this.game.waveNumber
        : this.game.waveNumber + ' / ' + this.game.totalWaves;
      this.dom.pauseCoins.textContent = String(this.game.coins);
      this.dom.pauseTowers.textContent = String(this.game.towers.length);
      this.dom.pauseCopy.textContent = this.game.endless
        ? '长夜可以暂停，虫子会耐心等你。'
        : '虫子也停下来喘口气。炮塔不会累，萝卜也不会。';
      this.openModal('pause');
      this.audio.sfx('pause');
    }

    openModal(name) {
      const modal = this.dom.modals[name];
      if (!modal) return;
      this.modalId = name;
      this.dom.modalLayer.hidden = false;
      Object.keys(this.dom.modals).forEach((key) => {
        this.dom.modals[key].hidden = key !== name;
      });
      if (this.currentScreen === 'game') this.paused = true;
      if (name === 'pause' || name === 'tutorial' || name === 'result') this.hideTutorialStrip();
      const focusTarget = modal.querySelector('button:not([hidden])');
      if (focusTarget) {
        window.setTimeout(() => {
          if (this.modalId === name) focusTarget.focus({ preventScroll: true });
        }, 50);
      }
    }

    closeModal() {
      if (!this.modalId) return;
      this.modalId = null;
      this.dom.modalLayer.hidden = true;
      Object.keys(this.dom.modals).forEach((key) => {
        this.dom.modals[key].hidden = true;
      });
      if (this.currentScreen === 'game' && this.game.state === 'running') {
        this.paused = false;
      }
      if (this.dom.canvas) this.dom.canvas.focus && this.dom.canvas.blur();
    }

    forceHideModals() {
      this.modalId = null;
      this.dom.modalLayer.hidden = true;
      Object.keys(this.dom.modals).forEach((key) => {
        this.dom.modals[key].hidden = true;
      });
    }

    handleGameEvent(type, data) {
      if (type === 'sfx') {
        if (this.progress.sound) this.audio.sfx(data.name);
        return;
      }
      if (type === 'toast') {
        if (this.currentScreen === 'game') this.showBoardToast(data.text, data.tone);
        else this.showToast(data.text, data.tone);
        return;
      }
      if (type === 'selectionChanged') {
        this.syncSelection(true);
        this.syncBuildBadges();
        return;
      }
      if (type === 'build') {
        const config = Sprout.TOWERS[data.tower.type];
        this.showBoardToast(
          data.game.towers.length === 1
            ? config.name + '已就位 · 点击炮塔可升级'
            : config.name + '已就位',
          'success'
        );
        return;
      }
      if (type === 'waveStarted') {
        this.showWaveBanner(data);
        this.setTrack(data.boss ? 'boss' : 'game');
        this.lastWave = data.number;
        this.sync(true);
        return;
      }
      if (type === 'waveCleared') {
        this.setTrack('game');
        if (data.endless) {
          this.progress.bestWave = Math.max(this.progress.bestWave, data.number);
          this.progress.lastLevel = 'endless';
          this.saveProgress();
          this.showBoardToast('无尽第 ' + data.number + ' 波完成 · +' + data.bonus + ' 星币', 'success');
        } else if (!data.last) {
          this.showBoardToast('第 ' + data.number + ' 波完成 · +' + data.bonus + ' 星币', 'success');
        }
        this.updateTitleUI();
        this.sync(true);
        return;
      }
      if (type === 'bossSpawn') {
        this.setTrack('boss');
        this.showBoardToast('月蚀蜗牛正在爬出裂隙', 'warn');
        return;
      }
      if (type === 'bossKilled') {
        this.setTrack('game');
        this.showBoardToast('月蚀蜗牛倒下了！', 'success');
        return;
      }
      if (type === 'victory') {
        this.handleVictory(data);
        return;
      }
      if (type === 'defeat') {
        this.handleDefeat(data);
        return;
      }
      if (type === 'baseHit') {
        this.bump(this.dom.statHp);
        this.sync(true);
        return;
      }
      if (type === 'speedChanged') {
        this.dom.speedLabel.textContent = this.game.speed + '×';
        this.dom.btnSpeed.classList.toggle('is-fast', this.game.speed > 1);
      }
    }

    handleVictory(data) {
      this.clearResultTimer();
      this.paused = true;
      const previous = this.progress.stars[data.level.id] || 0;
      this.progress.stars[data.level.id] = Math.max(previous, data.stars);
      this.progress.lastLevel = data.level.id;
      this.saveProgress();
      this.updateTitleUI();
      const next = this.getNextCampaignLevel(data.level);
      this.resultContext = {
        type: 'victory',
        level: data.level,
        next
      };
      this.resultTimer = window.setTimeout(() => {
        if (this.currentScreen === 'game') this.showVictoryModal(data, next);
      }, 900);
      this.sync(true);
    }

    handleDefeat(data) {
      this.clearResultTimer();
      this.paused = true;
      if (data.endless) {
        this.progress.bestWave = Math.max(this.progress.bestWave, data.wavesCleared);
        this.saveProgress();
      }
      this.resultContext = {
        type: 'defeat',
        level: this.currentLevel,
        next: null
      };
      this.resultTimer = window.setTimeout(() => {
        if (this.currentScreen === 'game') this.showDefeatModal(data);
      }, 950);
      this.sync(true);
    }

    clearResultTimer() {
      if (this.resultTimer) {
        window.clearTimeout(this.resultTimer);
        this.resultTimer = null;
      }
    }

    createResultStars(stars) {
      this.dom.resultStars.innerHTML = '';
      for (let i = 0; i < 3; i += 1) {
        this.dom.resultStars.appendChild(svgIcon('star', 'icon' + (i < stars ? ' is-earned' : '')));
      }
    }

    setResultStatLabels(first, second, third) {
      const labels = [first, second, third];
      Array.from(this.dom.resultStats.children).forEach((child, index) => {
        const label = child.querySelector('span');
        if (label) label.textContent = labels[index];
      });
    }

    showVictoryModal(data, next) {
      const modal = this.dom.resultModal;
      modal.classList.remove('is-defeat', 'is-endless');
      this.dom.resultRibbon.textContent = 'VICTORY';
      this.dom.resultKicker.textContent = 'NIGHT CLEARED · ' + data.level.number;
      this.dom.resultTitle.textContent = data.stars === 3
        ? '完美守夜'
        : data.stars === 2
          ? '星光仍在'
          : '险胜虫潮';
      this.dom.resultCopy.textContent = data.stars === 3
        ? '一滴露水都没浪费，整片花园都在为你发光。'
        : data.stars === 2
          ? '虫潮退去，萝卜叶子有点卷，但星光还亮着。'
          : '最后一只虫子被赶走了。下次把防线种得更靠前一点吧。';
      this.createResultStars(data.stars);
      this.setResultStatLabels('消灭虫群', '收集星币', '萝卜生命');
      this.dom.resultKills.textContent = String(data.kills);
      this.dom.resultCoins.textContent = String(data.coinsEarned);
      this.dom.resultHp.textContent = String(data.hp);
      this.dom.btnResultNext.hidden = false;
      if (next) {
        this.dom.btnResultNext.textContent = '下一片花园';
      } else {
        this.dom.btnResultNext.textContent = '凯旋，返回花园';
      }
      this.openModal('result');
      this.setTrack('menu');
    }

    showDefeatModal(data) {
      const modal = this.dom.resultModal;
      modal.classList.add('is-defeat');
      modal.classList.toggle('is-endless', !!data.endless);
      this.dom.resultRibbon.textContent = data.endless ? 'ENDLESS END' : 'NIGHTFALL';
      this.dom.resultKicker.textContent = data.endless ? 'THE NIGHT STILL GROWS' : 'TRY AGAIN · ' + this.currentLevel.number;
      this.dom.resultTitle.textContent = data.endless ? '长夜仍未结束' : '萝卜被啃了一口';
      this.dom.resultCopy.textContent = data.endless
        ? '你守住了 ' + data.wavesCleared + ' 波。下一轮，试着把减速塔放在拐角，再给重炮留一点升级钱。'
        : '虫潮冲破了最后一道防线。调整炮塔位置，冰晶和重炮会让下一夜轻松很多。';
      this.createResultStars(0);
      this.setResultStatLabels('消灭虫群', '收集星币', data.endless ? '守住波次' : '萝卜生命');
      this.dom.resultKills.textContent = String(data.kills);
      this.dom.resultCoins.textContent = String(data.coinsEarned);
      this.dom.resultHp.textContent = data.endless ? String(data.wavesCleared) : '0';
      this.dom.btnResultNext.hidden = true;
      this.openModal('result');
      this.setTrack('menu');
    }

    showWaveBanner(data) {
      if (this.waveBannerTimer) window.clearTimeout(this.waveBannerTimer);
      const boss = !!data.boss;
      this.dom.waveBanner.hidden = true;
      this.dom.waveBanner.classList.toggle('is-boss', boss);
      this.dom.waveBannerKicker.textContent = boss ? 'BOSS NIGHT' : 'NIGHT WAVE';
      this.dom.waveBannerTitle.textContent = '第 ' + data.number + ' 波 · ' + data.wave.name;
      this.dom.waveBannerSub.textContent = boss ? '月蚀蜗牛混在虫群里' : data.wave.name === '试探' ? '虫群正在靠近' : '守住防线';
      void this.dom.waveBanner.offsetWidth;
      this.dom.waveBanner.hidden = false;
      this.waveBannerTimer = window.setTimeout(() => this.hideWaveBanner(), boss ? 2500 : 1750);
    }

    hideWaveBanner() {
      if (this.waveBannerTimer) {
        window.clearTimeout(this.waveBannerTimer);
        this.waveBannerTimer = null;
      }
      if (this.dom.waveBanner) this.dom.waveBanner.hidden = true;
    }

    showBoardToast(text, tone) {
      if (this.boardToastTimer) window.clearTimeout(this.boardToastTimer);
      this.dom.boardToast.textContent = text;
      this.dom.boardToast.className = 'board-toast' + (tone === 'warn' ? ' warn' : tone === 'success' ? ' success' : '');
      this.dom.boardToast.hidden = true;
      void this.dom.boardToast.offsetWidth;
      this.dom.boardToast.hidden = false;
      this.boardToastTimer = window.setTimeout(() => {
        this.dom.boardToast.hidden = true;
      }, 1900);
    }

    showToast(text, tone) {
      if (this.globalToastTimer) window.clearTimeout(this.globalToastTimer);
      this.dom.globalToast.textContent = text;
      this.dom.globalToast.className = 'global-toast' + (tone ? ' ' + tone : '');
      this.dom.globalToast.hidden = true;
      void this.dom.globalToast.offsetWidth;
      this.dom.globalToast.hidden = false;
      this.globalToastTimer = window.setTimeout(() => {
        this.dom.globalToast.hidden = true;
      }, 2200);
    }

    bump(element) {
      if (!element) return;
      element.classList.remove('has-bump');
      void element.offsetWidth;
      element.classList.add('has-bump');
    }

    tick(dt) {
      if (this.currentScreen === 'title') {
        this.titleFrameTimer += dt;
        if (this.titleFrameTimer >= 1 / 30) {
          this.titleScene.draw(this.titleFrameTimer);
          this.titleFrameTimer = 0;
        }
        return;
      }
      if (this.currentScreen !== 'game') return;
      if (!this.paused) this.game.update(dt);
      this.renderer.draw(this.game, dt);
      this.syncTimer += dt;
      if (this.syncTimer >= 0.075) {
        this.syncTimer = 0;
        this.sync();
      }
    }

    sync(force) {
      if (!this.game.level) return;
      const game = this.game;
      this.dom.hudCoins.textContent = String(game.coins);
      this.dom.hudHp.textContent = String(game.hp);
      this.dom.hudWave.textContent = game.endless
        ? '∞ ' + game.waveNumber
        : game.waveNumber + '/' + game.totalWaves;
      this.dom.speedLabel.textContent = game.speed + '×';
      this.dom.btnSpeed.classList.toggle('is-fast', game.speed > 1);
      this.dom.statHp.classList.toggle('is-low', game.hp <= 6);

      if (this.lastCoins != null && game.coins !== this.lastCoins) {
        this.bump(this.dom.statCoins);
      }
      if (this.lastHp != null && game.hp !== this.lastHp) {
        this.bump(this.dom.statHp);
      }
      this.lastCoins = game.coins;
      this.lastHp = game.hp;

      this.updateTowerAffordability();
      this.syncSelection(force);
      this.syncWavePanel(force);
      this.syncSkill();
      this.syncBuildBadges();
      this.syncIntel();
    }

    updateTowerAffordability() {
      const game = this.game;
      this.towerCards.forEach((card, type) => {
        const config = Sprout.TOWERS[type];
        card.classList.toggle('is-selected', game.buildType === type);
        card.classList.toggle('is-unaffordable', game.coins < config.cost);
        card.setAttribute('aria-pressed', String(game.buildType === type));
      });
      if (game.buildType) {
        const config = Sprout.TOWERS[game.buildType];
        const affordable = game.coins >= config.cost;
        this.dom.towerHint.textContent = affordable
          ? '点击发光石台，种下' + config.name
          : '还差 ' + (config.cost - game.coins) + ' 星币才能种下' + config.name;
        this.dom.towerHint.style.color = affordable ? '' : '#e98776';
      } else {
        this.dom.towerHint.textContent = '先选一株炮塔，再点击路边发光的石台。';
        this.dom.towerHint.style.color = '';
      }
    }

    syncSelection(force) {
      const tower = this.game.selectedTower;
      if (!tower) {
        this.dom.dockDefault.hidden = false;
        this.dom.dockInspector.hidden = true;
        this.inspectorKey = '';
        return;
      }
      this.dom.dockDefault.hidden = true;
      this.dom.dockInspector.hidden = false;
      const config = Sprout.TOWERS[tower.type];
      const key = tower.id + ':' + tower.level;
      if (force || key !== this.inspectorKey) {
        this.inspectorKey = key;
        this.dom.inspectorRole.textContent = config.role;
        this.dom.inspectorName.textContent = config.name;
        this.dom.inspectorBlurb.textContent = config.blurb;
        this.dom.inspectorIcon.width = 88;
        this.dom.inspectorIcon.height = 78;
        Sprout.Art.paintTowerIcon(this.dom.inspectorIcon, tower.type);
        this.dom.inspectorLevelDots.innerHTML = '';
        for (let i = 0; i < 3; i += 1) {
          const dot = document.createElement('span');
          if (i < tower.level) dot.className = 'is-on';
          this.dom.inspectorLevelDots.appendChild(dot);
        }
        this.renderInspectorStats(tower, config);
      }

      const cost = this.game.getUpgradeCost();
      const maxed = tower.level >= 3;
      this.dom.btnUpgrade.disabled = maxed;
      this.dom.btnUpgrade.classList.toggle('is-maxed', maxed);
      this.dom.btnUpgrade.querySelector('span').textContent = maxed ? '已满级' : '升级';
      this.dom.upgradeCost.textContent = maxed ? 'MAX' : String(cost);
      this.dom.sellValue.textContent = String(this.game.getSellValue());
    }

    renderInspectorStats(tower, config) {
      const stats = tower.stats;
      const rows = [];
      if (tower.type === 'pea') {
        rows.push(['伤害', stats.damage], ['射速', stats.cooldown + 's'], ['射程', stats.range]);
        if (stats.shots > 1) rows.push(['弹丸', stats.shots]);
      } else if (tower.type === 'cannon') {
        rows.push(['伤害', stats.damage], ['爆炸', stats.splash], ['射速', stats.cooldown + 's']);
        if (stats.stun > 0) rows.push(['眩晕', stats.stun + 's']);
      } else if (tower.type === 'frost') {
        rows.push(['减速', Math.round(stats.slow * 100) + '%'], ['持续', stats.slowDuration + 's'], ['伤害', stats.damage]);
        if (stats.freezeChance > 0) rows.push(['冻结', Math.round(stats.freezeChance * 100) + '%']);
      } else if (tower.type === 'sun') {
        rows.push(['产出', '+' + stats.income], ['间隔', stats.interval + 's'], ['累计', '+' + Math.round(stats.income * 3) + '/三回']);
      } else if (tower.type === 'tesla') {
        rows.push(['伤害', stats.damage], ['连锁', stats.chains], ['射速', stats.cooldown + 's']);
      }
      this.dom.inspectorStats.innerHTML = '';
      rows.forEach(([label, value]) => {
        const span = document.createElement('span');
        span.textContent = label + ' ';
        const strong = document.createElement('b');
        strong.textContent = String(value);
        span.appendChild(strong);
        this.dom.inspectorStats.appendChild(span);
      });
      this.dom.inspectorStats.setAttribute('aria-label', config.name + '等级 ' + tower.level + '属性');
    }

    syncBuildBadges() {
      const build = this.game.buildType;
      if (build) {
        const config = Sprout.TOWERS[build];
        this.dom.buildBadgeText.textContent = '建造：' + config.name + ' · ' + config.cost;
        this.dom.buildBadge.hidden = false;
      } else {
        this.dom.buildBadge.hidden = true;
      }
      this.dom.skillBadge.hidden = !this.game.skillMode;
      this.dom.boardFrame.classList.toggle('is-building', !!build);
      this.dom.boardFrame.classList.toggle('is-skill-targeting', !!this.game.skillMode);
    }

    getRemainingCounts() {
      const counts = {};
      const game = this.game;
      for (let i = game.spawnCursor; i < game.spawnQueue.length; i += 1) {
        const type = game.spawnQueue[i].type;
        counts[type] = (counts[type] || 0) + 1;
      }
      for (const enemy of game.enemies) {
        if (enemy.dead) continue;
        counts[enemy.type] = (counts[enemy.type] || 0) + 1;
      }
      return counts;
    }

    renderWavePreview(counts) {
      this.dom.wavePreview.innerHTML = '';
      this.wavePreviewCards.clear();
      const order = ['slime', 'runner', 'beetle', 'moth', 'brute', 'boss'];
      let shown = 0;
      for (const type of order) {
        const count = counts[type];
        if (!count) continue;
        const chip = document.createElement('span');
        chip.className = 'enemy-chip' + (type === 'boss' ? ' boss' : '');
        chip.dataset.enemyType = type;
        chip.setAttribute('aria-label', Sprout.ENEMIES[type].name + ' ' + count + ' 只');
        const canvas = document.createElement('canvas');
        canvas.width = 40;
        canvas.height = 40;
        canvas.setAttribute('aria-hidden', 'true');
        Sprout.Art.paintEnemyIcon(canvas, type);
        const label = document.createElement('span');
        label.className = 'enemy-chip-count';
        label.textContent = '×' + count;
        chip.append(canvas, label);
        this.dom.wavePreview.appendChild(chip);
        this.wavePreviewCards.set(type, {
          chip,
          label,
          name: Sprout.ENEMIES[type].name
        });
        shown += 1;
      }
      if (!shown) {
        const empty = document.createElement('span');
        empty.className = 'enemy-chip';
        empty.textContent = '整备中';
        this.dom.wavePreview.appendChild(empty);
      }
    }

    syncWavePanel(force) {
      const game = this.game;
      if (game.state === 'victory' || game.state === 'defeat') {
        if (force || this.waveSignature !== 'ended') {
          this.waveSignature = 'ended';
          this.dom.waveKicker.textContent = 'BATTLE OVER';
          this.dom.waveName.textContent = '战斗结束';
          this.dom.waveCount.textContent = '';
          this.dom.wavePreview.innerHTML = '';
          this.dom.btnWave.disabled = true;
          this.dom.btnWave.classList.remove('is-ready', 'is-busy');
          this.dom.waveButtonLabel.textContent = '战斗结束';
          this.dom.waveButtonSub.textContent = '收拾花园中';
        }
        return;
      }

      const active = game.waveState === 'active';
      const upcoming = game.getUpcomingWave();
      let counts = {};
      let signature;
      if (active) {
        counts = this.getRemainingCounts();
        const activeTypes = ['slime', 'runner', 'beetle', 'moth', 'brute', 'boss']
          .filter((type) => counts[type] > 0);
        signature = 'a:' + game.waveNumber + ':' + activeTypes.join('|') + ':' + game.pendingVictory;
      } else if (game.pendingVictory > 0) {
        signature = 'p:' + game.waveNumber;
      } else if (upcoming) {
        counts = game.getWaveCounts(upcoming.wave);
        signature = 'i:' + upcoming.number + ':' + JSON.stringify(counts);
      } else {
        signature = 'none';
      }
      if (!force && signature === this.waveSignature) {
        if (active) {
          this.dom.waveCount.textContent = game.getRemainingEnemies() + ' 只剩余';
          this.updateWavePreviewCounts(counts);
        }
        this.updateWaveButtonState(active, upcoming);
        return;
      }
      this.waveSignature = signature;

      if (active) {
        this.dom.waveKicker.textContent = 'CURRENT WAVE';
        this.dom.waveName.textContent = game.currentWave.name;
        const remaining = game.getRemainingEnemies();
        this.dom.waveCount.textContent = remaining + ' 只剩余';
        this.renderWavePreview(counts);
      } else if (game.pendingVictory > 0) {
        this.dom.waveKicker.textContent = 'WAVE CLEARED';
        this.dom.waveName.textContent = '虫潮退去';
        this.dom.waveCount.textContent = '准备结算';
        this.dom.wavePreview.innerHTML = '';
      } else if (upcoming) {
        this.dom.waveKicker.textContent = 'NEXT WAVE';
        this.dom.waveName.textContent = upcoming.wave.name;
        this.dom.waveCount.textContent = game.endless
          ? '∞ · 第 ' + upcoming.number + ' 波'
          : upcoming.number + ' / ' + game.totalWaves;
        this.renderWavePreview(counts);
      } else {
        this.dom.waveKicker.textContent = 'ALL CLEAR';
        this.dom.waveName.textContent = '花园平安';
        this.dom.waveCount.textContent = '已完成';
        this.dom.wavePreview.innerHTML = '';
      }
      this.updateWaveButtonState(active, upcoming);
    }

    updateWavePreviewCounts(counts) {
      this.wavePreviewCards.forEach((entry, type) => {
        const value = counts[type] || 0;
        entry.label.textContent = '×' + value;
        entry.chip.setAttribute('aria-label', entry.name + ' ' + value + ' 只');
      });
    }

    updateWaveButtonState(active, upcoming) {
      const game = this.game;
      this.dom.btnWave.classList.remove('is-ready', 'is-busy');
      if (active) {
        const remaining = game.getRemainingEnemies();
        this.dom.btnWave.disabled = true;
        this.dom.btnWave.classList.add('is-busy');
        this.dom.waveButtonLabel.textContent = '防御中';
        this.dom.waveButtonSub.textContent = remaining + ' 只虫';
        return;
      }
      if (game.pendingVictory > 0) {
        this.dom.btnWave.disabled = true;
        this.dom.waveButtonLabel.textContent = '虫潮退去';
        this.dom.waveButtonSub.textContent = '结算中';
        return;
      }
      if (game.canStartWave() && upcoming) {
        this.dom.btnWave.disabled = false;
        this.dom.btnWave.classList.add('is-ready');
        this.dom.waveButtonLabel.textContent = game.waveNumber === 0 ? '开始波次' : '下一波';
        this.dom.waveButtonSub.textContent = game.towers.length === 0 ? '先种一株也行' : '准备就绪';
      } else {
        this.dom.btnWave.disabled = true;
        this.dom.waveButtonLabel.textContent = '花园平安';
        this.dom.waveButtonSub.textContent = '全部完成';
      }
    }

    syncSkill() {
      const game = this.game;
      const remaining = game.skillCooldown;
      const ratio = 1 - remaining / C.SKILL_COOLDOWN;
      this.dom.btnSkill.style.setProperty('--skill-fill', (clamp(ratio, 0, 1) * 100).toFixed(1) + '%');
      this.dom.btnSkill.classList.toggle('is-cooling', remaining > 0.05);
      this.dom.btnSkill.classList.toggle('is-targeting', game.skillMode);
      this.dom.btnSkill.disabled = game.state !== 'running';
      if (remaining > 0.05) {
        this.dom.skillState.textContent = Math.ceil(remaining) + 's';
      } else if (game.skillMode) {
        this.dom.skillState.textContent = '选择落点';
      } else {
        this.dom.skillState.textContent = '就绪';
      }
      this.dom.btnSkill.setAttribute(
        'aria-label',
        game.skillMode ? '点击战场释放星落' : remaining > 0.05 ? '星落冷却 ' + Math.ceil(remaining) + ' 秒' : '使用星落技能'
      );
    }
  }

  Sprout.UI = UI;
})();
