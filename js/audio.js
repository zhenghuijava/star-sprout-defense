(function () {
  'use strict';

  const Sprout = (window.Sprout = window.Sprout || {});

  const NOTE = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0
  };

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.noiseBuffer = null;
      this.enabled = true;
      this.track = 'menu';
      this.step = 0;
      this.nextNoteTime = 0;
      this.scheduler = null;
      this.lastSfx = Object.create(null);
      this.musicTracks = {
        menu: {
          tempo: 84,
          division: 2,
          melody: [0, null, 7, null, 12, 7, 9, null, 4, null, 7, null, 9, 7, 4, null],
          bass: [0, null, null, null, null, null, null, null, -5, null, null, null, -3, null, null, null],
          root: NOTE.G3,
          melodyType: 'triangle',
          melodyVolume: 0.023,
          bassVolume: 0.017,
          shimmer: true
        },
        levels: {
          tempo: 100,
          division: 2,
          melody: [0, 4, 7, 12, 9, 7, 4, 7, 2, 5, 9, 14, 12, 9, 5, 2],
          bass: [0, null, null, null, -5, null, null, null, -3, null, null, null, -7, null, null, null],
          root: NOTE.A3,
          melodyType: 'triangle',
          melodyVolume: 0.018,
          bassVolume: 0.013,
          shimmer: true
        },
        game: {
          tempo: 126,
          division: 2,
          melody: [0, 7, 12, 7, 3, 10, 15, 10, 5, 12, 17, 12, 8, 3, 5, 3],
          bass: [0, null, null, 0, -5, null, null, -5, -3, null, null, -3, -7, null, -5, null],
          root: NOTE.C4,
          melodyType: 'square',
          melodyVolume: 0.012,
          bassVolume: 0.016,
          shimmer: false
        },
        boss: {
          tempo: 150,
          division: 2,
          melody: [0, 1, 7, 8, 0, 1, 7, 8, -2, 3, 5, 10, -1, 3, 6, 11],
          bass: [0, null, 0, null, -2, null, -2, null, -4, null, -4, null, -5, null, -5, null],
          root: NOTE.D4,
          melodyType: 'sawtooth',
          melodyVolume: 0.009,
          bassVolume: 0.014,
          shimmer: false
        }
      };
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended' && this.enabled) this.ctx.resume();
        return;
      }
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      try {
        this.ctx = new AudioContext();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.7;
        this.master.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.26;
        this.musicGain.connect(this.master);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.7;
        this.sfxGain.connect(this.master);

        const length = Math.floor(this.ctx.sampleRate * 0.8);
        this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;

        this.nextNoteTime = this.ctx.currentTime + 0.1;
        this.scheduler = window.setInterval(() => this.scheduleMusic(), 70);
      } catch (error) {
        this.ctx = null;
      }
    }

    setEnabled(enabled) {
      this.enabled = !!enabled;
      if (!this.enabled) {
        this.lastSfx = Object.create(null);
      }
      if (!this.ctx) {
        if (this.enabled) this.init();
        return;
      }
      if (this.enabled) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        this.nextNoteTime = this.ctx.currentTime + 0.08;
      } else if (this.ctx.state === 'running') {
        this.ctx.suspend();
      }
    }

    setTrack(track) {
      if (this.track === track) return;
      this.track = this.musicTracks[track] ? track : 'menu';
      this.step = 0;
      if (this.ctx) this.nextNoteTime = this.ctx.currentTime + 0.06;
    }

    scheduleMusic() {
      if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;
      const track = this.musicTracks[this.track] || this.musicTracks.menu;
      const stepDuration = 60 / track.tempo / track.division;
      const lookahead = 0.24;
      while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
        this.playMusicStep(track, this.step, this.nextNoteTime, stepDuration);
        this.nextNoteTime += stepDuration;
        this.step = (this.step + 1) % track.melody.length;
      }
    }

    midiOffsetToFreq(root, semitones) {
      return root * Math.pow(2, semitones / 12);
    }

    playMusicStep(track, step, when, stepDuration) {
      const melodyOffset = track.melody[step];
      if (melodyOffset !== null && melodyOffset !== undefined) {
        this.tone(
          this.midiOffsetToFreq(track.root, melodyOffset),
          stepDuration * 0.82,
          track.melodyType,
          track.melodyVolume,
          when,
          this.musicGain
        );
        if (track.shimmer && step % 8 === 4) {
          this.tone(
            this.midiOffsetToFreq(track.root, melodyOffset + 24),
            stepDuration * 0.5,
            'sine',
            track.melodyVolume * 0.38,
            when + stepDuration * 0.18,
            this.musicGain
          );
        }
      }
      const bassOffset = track.bass[step];
      if (bassOffset !== null && bassOffset !== undefined) {
        this.tone(
          this.midiOffsetToFreq(track.root, bassOffset - 24),
          stepDuration * 1.7,
          'triangle',
          track.bassVolume,
          when,
          this.musicGain
        );
      }
      if (this.track === 'game' && step % 4 === 0) {
        this.noise(when, stepDuration * 0.28, 0.013, 4800, this.musicGain, 'highpass');
      }
    }

    tone(frequency, duration, type, volume, when, destination) {
      if (!this.ctx) return;
      const time = when == null ? this.ctx.currentTime : when;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(Math.max(30, frequency), time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(Math.max(0.0002, volume), time + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.04, duration));
      osc.connect(gain);
      gain.connect(destination || this.sfxGain);
      osc.start(time);
      osc.stop(time + Math.max(0.05, duration) + 0.03);
    }

    sweep(startFreq, endFreq, duration, type, volume, when, destination) {
      if (!this.ctx) return;
      const time = when == null ? this.ctx.currentTime : when;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(Math.max(30, startFreq), time);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), time + duration);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(volume, time + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      osc.connect(gain);
      gain.connect(destination || this.sfxGain);
      osc.start(time);
      osc.stop(time + duration + 0.02);
    }

    noise(when, duration, volume, cutoff, destination, filterType) {
      if (!this.ctx || !this.noiseBuffer) return;
      const time = when == null ? this.ctx.currentTime : when;
      const source = this.ctx.createBufferSource();
      source.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType || 'lowpass';
      filter.frequency.setValueAtTime(cutoff || 1400, time);
      filter.frequency.exponentialRampToValueAtTime(Math.max(100, (cutoff || 1400) * 0.35), time + duration);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume || 0.05, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(destination || this.sfxGain);
      source.start(time);
      source.stop(time + duration + 0.02);
    }

    canPlay(name, cooldownMs) {
      if (!this.enabled || !this.ctx) return false;
      const now = performance.now();
      if (this.lastSfx[name] && now - this.lastSfx[name] < cooldownMs) return false;
      this.lastSfx[name] = now;
      return true;
    }

    sfx(name) {
      if (!this.enabled) return;
      if (!this.ctx) this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const t = this.ctx.currentTime + 0.005;
      if (name === 'click') {
        if (!this.canPlay(name, 35)) return;
        this.tone(680, 0.06, 'square', 0.025, t);
        this.tone(980, 0.045, 'square', 0.018, t + 0.035);
      } else if (name === 'back') {
        this.tone(420, 0.07, 'triangle', 0.026, t);
        this.tone(280, 0.06, 'triangle', 0.018, t + 0.05);
      } else if (name === 'build') {
        this.sweep(150, 80, 0.14, 'triangle', 0.1, t);
        this.tone(NOTE.G4, 0.11, 'square', 0.025, t + 0.08);
        this.tone(NOTE.D5, 0.12, 'triangle', 0.022, t + 0.13);
      } else if (name === 'upgrade') {
        this.tone(NOTE.C5, 0.08, 'square', 0.026, t);
        this.tone(NOTE.E5, 0.08, 'square', 0.025, t + 0.07);
        this.tone(NOTE.G5, 0.15, 'triangle', 0.032, t + 0.14);
      } else if (name === 'sell') {
        this.tone(NOTE.G5, 0.055, 'square', 0.025, t);
        this.tone(NOTE.D5, 0.075, 'square', 0.022, t + 0.06);
        this.tone(NOTE.A4, 0.12, 'triangle', 0.026, t + 0.12);
      } else if (name === 'shoot') {
        if (!this.canPlay(name, 48)) return;
        this.tone(880 + Math.random() * 160, 0.035, 'square', 0.012, t);
      } else if (name === 'cannon') {
        if (!this.canPlay(name, 65)) return;
        this.sweep(180, 55, 0.22, 'triangle', 0.09, t);
        this.noise(t, 0.18, 0.035, 800);
      } else if (name === 'freeze') {
        if (!this.canPlay(name, 70)) return;
        this.sweep(1600, 720, 0.16, 'sine', 0.035, t);
        this.tone(NOTE.C5, 0.12, 'sine', 0.018, t + 0.03);
      } else if (name === 'zap') {
        if (!this.canPlay(name, 85)) return;
        this.noise(t, 0.12, 0.05, 5200, null, 'highpass');
        this.sweep(1800, 200, 0.18, 'sawtooth', 0.03, t);
      } else if (name === 'hit') {
        if (!this.canPlay(name, 38)) return;
        this.noise(t, 0.045, 0.018, 2400);
      } else if (name === 'kill') {
        if (!this.canPlay(name, 45)) return;
        this.tone(380, 0.045, 'square', 0.016, t);
        this.tone(540, 0.06, 'triangle', 0.016, t + 0.035);
      } else if (name === 'coin') {
        if (!this.canPlay(name, 55)) return;
        this.tone(NOTE.G5, 0.08, 'triangle', 0.032, t);
        this.tone(NOTE.C5, 0.12, 'triangle', 0.02, t + 0.06);
      } else if (name === 'baseHit') {
        this.sweep(170, 70, 0.35, 'sawtooth', 0.075, t);
        this.noise(t, 0.22, 0.06, 600);
      } else if (name === 'error') {
        this.tone(140, 0.09, 'square', 0.028, t);
        this.tone(110, 0.12, 'square', 0.022, t + 0.08);
      } else if (name === 'wave') {
        this.tone(NOTE.C4, 0.22, 'triangle', 0.045, t);
        this.tone(NOTE.G4, 0.24, 'triangle', 0.04, t + 0.12);
        this.tone(NOTE.C5, 0.34, 'triangle', 0.032, t + 0.25);
      } else if (name === 'skill') {
        this.tone(NOTE.C5, 0.11, 'square', 0.035, t);
        this.sweep(600, 2200, 0.24, 'sine', 0.045, t);
        this.noise(t + 0.18, 0.25, 0.055, 3600, null, 'highpass');
        this.tone(NOTE.G5, 0.3, 'triangle', 0.03, t + 0.24);
      } else if (name === 'star') {
        this.tone(NOTE.E5, 0.08, 'triangle', 0.03, t);
        this.tone(NOTE.G5, 0.1, 'triangle', 0.028, t + 0.08);
        this.tone(NOTE.C5 * 2, 0.18, 'sine', 0.023, t + 0.17);
      } else if (name === 'victory') {
        [NOTE.C4, NOTE.E4, NOTE.G4, NOTE.C5, NOTE.G4, NOTE.C5, NOTE.E5].forEach((note, index) => {
          this.tone(note, index === 6 ? 0.62 : 0.2, 'triangle', 0.045, t + index * 0.15);
        });
      } else if (name === 'defeat') {
        [NOTE.G3, NOTE.E3, NOTE.C3, NOTE.G3 / 2].forEach((note, index) => {
          this.tone(note, index === 3 ? 0.55 : 0.28, 'triangle', 0.045, t + index * 0.22);
        });
      } else if (name === 'pause') {
        this.tone(500, 0.07, 'triangle', 0.02, t);
      }
    }
  }

  Sprout.Audio = new AudioEngine();
})();
