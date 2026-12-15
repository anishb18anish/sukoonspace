// Stateful Web Audio API Sound Generator for Ambient Cyberpunk Zen Sanctuary
// Generates mood-reactive Lo-Fi music (dual-deck crossfade + 3-band EQ & compressor)
// plus optional procedural rain, fire crackle, cafe chatter, typing, wind, and spatial instruments.

import {
  LofiCategory,
  LofiTrack,
  LOFI_TRACKS,
  getTracksForCategory,
} from "../data/lofiTracks";

export type LofiEqPreset =
  | "warm-tape"
  | "crystal-studio"
  | "another-room"
  | "deep-sub";

export interface LofiEqPresetMeta {
  id: LofiEqPreset;
  label: string;
  description: string;
}

export const LOFI_EQ_PRESETS: LofiEqPresetMeta[] = [
  {
    id: "warm-tape",
    label: "Warm Tape",
    description: "Cozy high-frequency roll-off & warm mids",
  },
  {
    id: "crystal-studio",
    label: "Crystal Studio",
    description: "Clean, balanced studio clarity",
  },
  {
    id: "another-room",
    label: "Another Room",
    description: "Muffled 900Hz acoustic wall ambiance",
  },
  {
    id: "deep-sub",
    label: "Deep Sub",
    description: "Rich sub-bass warmth",
  },
];

export interface LofiEngineState {
  currentTrack: LofiTrack | null;
  category: LofiCategory;
  isPlaying: boolean;
  eqPreset: LofiEqPreset;
  ambientOverlay: number;
}

class ChillSoundEngine {
  private ctx: AudioContext | null = null;
  private isInitialized = false;
  private masterGain: GainNode | null = null;
  private masterVolumeNorm = 0.75;
  private bassFilter: BiquadFilterNode | null = null;
  private wallLowPassFilter: BiquadFilterNode | null = null;
  private spatialPanner: PannerNode | null = null;
  private nodes: Record<string, GainNode> = {};
  private activeSources: Record<string, any> = {};

  // Dual-Deck Lo-Fi Crossfade & 3-Band EQ + Compressor Chain
  private deckA: HTMLAudioElement | null = null;
  private deckB: HTMLAudioElement | null = null;
  private deckSourceA: MediaElementAudioSourceNode | null = null;
  private deckSourceB: MediaElementAudioSourceNode | null = null;
  private deckGainA: GainNode | null = null;
  private deckGainB: GainNode | null = null;
  private activeDeck: "A" | "B" = "A";
  private deckNodesInitialized = false;
  private lofiEqLow: BiquadFilterNode | null = null;
  private lofiEqMid: BiquadFilterNode | null = null;
  private lofiEqHigh: BiquadFilterNode | null = null;
  private lofiWallLowPass: BiquadFilterNode | null = null;
  private lofiCompressor: DynamicsCompressorNode | null = null;
  private lofiMasterGain: GainNode | null = null;
  private lofiEqPreset: LofiEqPreset = "warm-tape";
  private lofiCategory: LofiCategory = "focus";
  private currentLofiTrack: LofiTrack | null = LOFI_TRACKS.focus[0];
  private isLofiPlaying = false;
  private ambientFoleyOverlay = 0; // 0% by default so pure Lo-Fi plays cleanly
  private categoryTrackIndices: Record<LofiCategory, number> = {
    focus: 0,
    rain: 0,
    dream: 0,
    night: 0,
    cafe: 0,
  };
  private crossfadeTimer: any = null;
  private pauseCleanupTimer: any = null;
  private nearEndTriggeredForKey: string | null = null;
  private lofiListeners = new Set<(state: LofiEngineState) => void>();
  private isVoiceDucked = false;
  private activeVoiceSource: AudioBufferSourceNode | null = null;
  private activeVoiceGain: GainNode | null = null;
  private voiceRestoreTimer: any = null;
  
  private lofiInterval: any = null;
  private crackleInterval: any = null;
  private typeInterval: any = null;
  private deskTypeInterval: any = null;
  private vintageOldiesInterval: any = null;
  private hummingInterval: any = null;
  private cricketInterval: any = null;
  private trainInterval: any = null;
  private groupLaughterInterval: any = null;
  private cricketChorusInterval: any = null;
  private monsoonFrogInterval: any = null;
  private dawnBirdInterval: any = null;

  private isAnotherRoomActive = false;
  private wallCutoffFrequency = 550; // default 550Hz for wall simulation
  private solfeggioGain: GainNode | null = null;
  private solfeggioOscs: OscillatorNode[] = [];
  private isSolfeggioActive = false;

  // Dedicated 3D HRTF Spatial Panner Nodes
  private bowlPanner: PannerNode | null = null;
  private gongPanner: PannerNode | null = null;
  private bellPanner: PannerNode | null = null;
  private clockPanner: PannerNode | null = null;
  private thunderPanner: PannerNode | null = null;

  // Tibetan Singing Bowl Rim Friction State
  private rimOscs: OscillatorNode[] = [];
  private rimGain: GainNode | null = null;
  private rimLfo: OscillatorNode | null = null;
  private isRimSinging = false;

  // Somatic Zen Clock Ticking State
  private clockInterval: any = null;
  private isClockTicking = false;
  private clockBpm = 60;
  private clockVolume = 0.45;
  private clockTickToggle = false;

  // Chrome-Compatible 3D Head Tracking & Spatial Orientation State
  private isHeadTrackingActive = false;
  private currentHeadYaw = 0;
  private currentHeadPitch = 0;
  private currentHeadRoll = 0;
  private orientationListener: ((e: DeviceOrientationEvent) => void) | null = null;
  private instrumentPositions: Record<string, { x: number; y: number; z: number }> = {
    bowl: { x: -1.8, y: 0.2, z: -1.5 },
    gong: { x: 2.2, y: 0.0, z: -2.5 },
    bell: { x: 0.0, y: 3.5, z: -4.0 },
    clock: { x: -1.2, y: -0.4, z: 0.8 },
    thunder: { x: 4.0, y: 5.0, z: -8.0 },
  };

  public init() {
    if (this.isInitialized) return;

    try {
      // Create audio context
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
      
      // Create master gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.masterVolumeNorm, this.ctx.currentTime);

      // Deep Sub-Bass Master EQ Lowshelf Node (+6dB @ 80Hz room-filling warmth)
      this.bassFilter = this.ctx.createBiquadFilter();
      this.bassFilter.type = "lowshelf";
      this.bassFilter.frequency.setValueAtTime(80, this.ctx.currentTime);
      this.bassFilter.gain.setValueAtTime(6, this.ctx.currentTime); // +6dB warmth

      // Create Web Audio API 'Another Room' Acoustic Wall Simulation Filter
      this.wallLowPassFilter = this.ctx.createBiquadFilter();
      this.wallLowPassFilter.type = "lowpass";
      this.wallLowPassFilter.frequency.setValueAtTime(20000, this.ctx.currentTime); // bypass by default

      // Create 3D Spatial PannerNode for distant acoustic positioning
      this.spatialPanner = this.ctx.createPanner();
      this.spatialPanner.panningModel = "HRTF";
      this.spatialPanner.distanceModel = "inverse";
      this.spatialPanner.setPosition(0, 0, 0); // default center

      // Route: Channel Nodes -> Wall LowPass -> Spatial Panner -> Bass Lowshelf Filter -> Master Gain -> Destination
      this.wallLowPassFilter.connect(this.spatialPanner);
      this.spatialPanner.connect(this.bassFilter);
      this.bassFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Create Dedicated 3D HRTF Panners for Procedural Acoustic Instruments
      const initInstrumentPanner = (x: number, y: number, z: number) => {
        const panner = this.ctx!.createPanner();
        panner.panningModel = "HRTF";
        panner.distanceModel = "inverse";
        panner.refDistance = 1;
        panner.maxDistance = 10000;
        panner.rolloffFactor = 1;
        panner.coneInnerAngle = 360;
        if (panner.positionX && typeof panner.positionX.setValueAtTime === "function") {
          panner.positionX.setValueAtTime(x, this.ctx!.currentTime);
          panner.positionY.setValueAtTime(y, this.ctx!.currentTime);
          panner.positionZ.setValueAtTime(z, this.ctx!.currentTime);
        } else if (typeof panner.setPosition === "function") {
          panner.setPosition(x, y, z);
        }
        panner.connect(this.bassFilter!);
        return panner;
      };

      this.bowlPanner = initInstrumentPanner(this.instrumentPositions.bowl.x, this.instrumentPositions.bowl.y, this.instrumentPositions.bowl.z);
      this.gongPanner = initInstrumentPanner(this.instrumentPositions.gong.x, this.instrumentPositions.gong.y, this.instrumentPositions.gong.z);
      this.bellPanner = initInstrumentPanner(this.instrumentPositions.bell.x, this.instrumentPositions.bell.y, this.instrumentPositions.bell.z);
      this.clockPanner = initInstrumentPanner(this.instrumentPositions.clock.x, this.instrumentPositions.clock.y, this.instrumentPositions.clock.z);
      this.thunderPanner = initInstrumentPanner(this.instrumentPositions.thunder.x, this.instrumentPositions.thunder.y, this.instrumentPositions.thunder.z);

      // Create individual gain nodes for all 16 master acoustic channels
      const channels = [
        "beats",
        "rain",
        "fire",
        "coffee",
        "typing",
        "wind",
        "distantTrain",
        "oceanWaves",
        "nightCrickets",
        "vintageOldies",
        "deskTyping",
        "softHumming",
        "distantGroupLaughter",
        "cricketsChorus",
        "monsoonFrogs",
        "dawnQuietBirds",
      ];

      channels.forEach((chan) => {
        const gainNode = this.ctx!.createGain();
        gainNode.gain.setValueAtTime(0.0, this.ctx!.currentTime); // start silent
        gainNode.connect(this.wallLowPassFilter!);
        this.nodes[chan] = gainNode;
      });

      this.setupGenerators();
      this.initLofiDecks();
      this.isInitialized = true;
      console.log("Chill Sound Engine & Dual-Deck Lo-Fi Audio Engine initialized.");
    } catch (e) {
      console.error("Failed to initialize AudioContext:", e);
    }
  }

  public setDucked(isDucked: boolean) {
    if (!this.ctx || !this.masterGain) return;
    const targetGain = isDucked ? this.masterVolumeNorm * 0.7 : this.masterVolumeNorm; // 30% audio ducking when companion speaks/thinks
    const now = this.ctx.currentTime;
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(targetGain, now + 0.3);
  }

  // Toggle or adjust Web Audio API 'Another Room' Low-Pass Wall Filter Node
  public setAnotherRoomFilter(enabled: boolean, cutoffHz = 550) {
    this.init();
    if (!this.ctx || !this.wallLowPassFilter || !this.spatialPanner) return;

    this.isAnotherRoomActive = enabled;
    this.wallCutoffFrequency = Math.max(350, Math.min(1200, cutoffHz));

    const now = this.ctx.currentTime;
    const targetCutoff = enabled ? this.wallCutoffFrequency : 20000;

    this.wallLowPassFilter.frequency.cancelScheduledValues(now);
    this.wallLowPassFilter.frequency.setValueAtTime(this.wallLowPassFilter.frequency.value, now);
    this.wallLowPassFilter.frequency.exponentialRampToValueAtTime(targetCutoff, now + 0.5);

    // Position spatial coordinates (X: -6, Y: 1, Z: -8) when in another room
    if (enabled) {
      this.spatialPanner.setPosition(-6, 1, -8);
    } else {
      this.spatialPanner.setPosition(0, 0, 0);
    }
  }

  private setupGenerators() {
    if (!this.ctx) return;

    // 1. Rain Generator (White Noise + Bandpass Filter)
    const rainNoise = this.createNoiseBuffer(2.0); // 2 seconds loop
    const rainSource = this.ctx.createBufferSource();
    rainSource.buffer = rainNoise;
    rainSource.loop = true;

    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.setValueAtTime(700, this.ctx.currentTime);
    rainFilter.Q.setValueAtTime(0.8, this.ctx.currentTime);

    rainSource.connect(rainFilter);
    rainFilter.connect(this.nodes["rain"]);
    rainSource.start();
    this.activeSources["rain"] = rainSource;

    // 2. Wind Generator (White Noise + LFO-modulated Bandpass Filter)
    const windNoise = this.createNoiseBuffer(3.0);
    const windSource = this.ctx.createBufferSource();
    windSource.buffer = windNoise;
    windSource.loop = true;

    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.setValueAtTime(500, this.ctx.currentTime);
    windFilter.Q.setValueAtTime(1.5, this.ctx.currentTime);

    // Wind LFO to simulate gusting
    const windLFO = this.ctx.createOscillator();
    windLFO.frequency.setValueAtTime(0.08, this.ctx.currentTime); // very slow swell
    const windLFOGain = this.ctx.createGain();
    windLFOGain.gain.setValueAtTime(250, this.ctx.currentTime); // sweeps freq +- 250Hz

    windLFO.connect(windLFOGain);
    windLFOGain.connect(windFilter.frequency);
    
    windSource.connect(windFilter);
    windFilter.connect(this.nodes["wind"]);
    
    windLFO.start();
    windSource.start();
    this.activeSources["wind"] = windSource;
    this.activeSources["wind_lfo"] = windLFO;

    // 3. Fire Crackle (Low-pitched noise for rumble + random click impulses)
    const fireRumble = this.createNoiseBuffer(1.5);
    const fireSource = this.ctx.createBufferSource();
    fireSource.buffer = fireRumble;
    fireSource.loop = true;

    const fireFilter = this.ctx.createBiquadFilter();
    fireFilter.type = "lowpass";
    fireFilter.frequency.setValueAtTime(150, this.ctx.currentTime);

    fireSource.connect(fireFilter);
    fireFilter.connect(this.nodes["fire"]);
    fireSource.start();
    this.activeSources["fire_rumble"] = fireSource;

    // Crackle Click Scheduler
    this.setupFireCrackleScheduler();

    // 4. Coffee Shop Chatter (Low filtered noise + slow background synth hums)
    const cafeNoise = this.createNoiseBuffer(2.5);
    const cafeSource = this.ctx.createBufferSource();
    cafeSource.buffer = cafeNoise;
    cafeSource.loop = true;

    const cafeFilter = this.ctx.createBiquadFilter();
    cafeFilter.type = "bandpass";
    cafeFilter.frequency.setValueAtTime(350, this.ctx.currentTime);
    cafeFilter.Q.setValueAtTime(0.5, this.ctx.currentTime);

    cafeSource.connect(cafeFilter);
    cafeFilter.connect(this.nodes["coffee"]);
    cafeSource.start();
    this.activeSources["coffee"] = cafeSource;

    // 5. Mechanical Keyboard Typing (Simulated typing ticks)
    this.setupTypingScheduler();

    // 6. Cozy Lofi Synth Chord Progression (triangle waves with high cut, slow tempo)
    this.setupLofiSynthProgression();

    // 7. Distant Train
    this.setupDistantTrainScheduler();

    // 8. Ocean Waves
    this.setupOceanWavesGenerator();

    // 9. Night Crickets
    this.setupNightCricketsScheduler();

    // 10. Soft Desk Typing
    this.setupDeskTypingScheduler();

    // 11. Vintage Oldies in Another Room
    this.setupVintageOldiesProgression();

    // 12. Soft Humming
    this.setupSoftHummingScheduler();

    // 13. Distant Group Chatter & Laughter
    this.setupDistantGroupLaughterScheduler();

    // 14. Continuous Cricket Chorus
    this.setupCricketsChorusScheduler();

    // 15. Rainy Season Frogs
    this.setupMonsoonFrogsScheduler();

    // 16. Early Morning Dawn Birds
    this.setupDawnQuietBirdsScheduler();
  }

  // Create random white noise buffer
  private createNoiseBuffer(durationSeconds: number): AudioBuffer {
    if (!this.ctx) throw new Error("AudioContext not ready");
    const bufferSize = this.ctx.sampleRate * durationSeconds;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private setupFireCrackleScheduler() {
    if (!this.ctx) return;
    const clickGain = this.ctx.createGain();
    clickGain.connect(this.nodes["fire"]);

    // Schedule random impulses
    this.crackleInterval = setInterval(() => {
      if (!this.ctx || this.nodes["fire"].gain.value === 0) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      
      osc.type = "triangle";
      osc.frequency.setValueAtTime(400 + Math.random() * 1500, now);

      oscGain.gain.setValueAtTime(0.0, now);
      oscGain.gain.linearRampToValueAtTime(0.04 * (0.3 + Math.random() * 0.7), now + 0.002);
      oscGain.gain.linearRampToValueAtTime(0.0, now + 0.015);

      const filter = this.ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(800, now);

      osc.connect(filter);
      filter.connect(oscGain);
      oscGain.connect(clickGain);

      osc.start(now);
      osc.stop(now + 0.02);
    }, 120);
  }

  private setupTypingScheduler() {
    if (!this.ctx) return;
    const typeGain = this.ctx.createGain();
    typeGain.connect(this.nodes["typing"]);

    this.typeInterval = setInterval(() => {
      if (!this.ctx || this.nodes["typing"].gain.value === 0) return;

      // Type in random bursts to sound organic
      if (Math.random() > 0.45) {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();
        
        osc.type = "sine";
        // Mechanical brown/red switches sound deep
        osc.frequency.setValueAtTime(150 + Math.random() * 120, now);

        oscGain.gain.setValueAtTime(0.0, now);
        oscGain.gain.linearRampToValueAtTime(0.18, now + 0.001);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

        const bandpass = this.ctx.createBiquadFilter();
        bandpass.type = "bandpass";
        bandpass.frequency.setValueAtTime(1000, now);
        bandpass.Q.setValueAtTime(1.0, now);

        osc.connect(bandpass);
        bandpass.connect(oscGain);
        oscGain.connect(typeGain);

        osc.start(now);
        osc.stop(now + 0.05);

        // Occasional spacebar (deeper thunk)
        if (Math.random() > 0.85) {
          const spaceOsc = this.ctx.createOscillator();
          const spaceGain = this.ctx.createGain();
          spaceOsc.frequency.setValueAtTime(80, now);
          spaceGain.gain.setValueAtTime(0.0, now);
          spaceGain.gain.linearRampToValueAtTime(0.25, now + 0.002);
          spaceGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

          spaceOsc.connect(spaceGain);
          spaceGain.connect(typeGain);
          spaceOsc.start(now);
          spaceOsc.stop(now + 0.08);
        }
      }
    }, 250);
  }

  private setupLofiSynthProgression() {
    if (!this.ctx) return;
    
    // Smooth Lofi Chord Progression in A Minor
    // Am9 -> Fmaj9 -> Cmaj7 -> G6
    const chords = [
      [220.00, 261.63, 329.63, 392.00, 493.88], // A3, C4, E4, G4, B4 (Am9)
      [174.61, 261.63, 329.63, 349.23, 440.00], // F3, C4, E4, F4, A4 (Fmaj9)
      [261.63, 329.63, 392.00, 493.88, 523.25], // C4, E4, G4, B4, C5 (Cmaj7)
      [196.00, 246.94, 293.66, 392.00, 440.00], // G3, B3, D4, G4, A4 (G6)
    ];

    let chordIndex = 0;

    const playNextChord = () => {
      if (!this.ctx || this.nodes["beats"].gain.value === 0) return;

      const now = this.ctx.currentTime;
      const currentChord = chords[chordIndex];
      const duration = 5.0; // 5 seconds per chord

      const chordVoices: { osc: OscillatorNode; gain: GainNode }[] = [];

      currentChord.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const voiceGain = this.ctx.createGain();
        const lowpass = this.ctx.createBiquadFilter();

        osc.type = idx === 0 ? "sine" : "triangle"; // bass voice is pure sine
        osc.frequency.setValueAtTime(freq, now);

        // Lowpass to make it warm, soft, and lo-fi
        lowpass.type = "lowpass";
        lowpass.frequency.setValueAtTime(320 + idx * 80, now);

        // Slow attack and slow decay for zen feeling
        voiceGain.gain.setValueAtTime(0.0, now);
        voiceGain.gain.linearRampToValueAtTime(0.04, now + 1.5); // soft swell
        voiceGain.gain.setValueAtTime(0.04, now + duration - 1.5);
        voiceGain.gain.linearRampToValueAtTime(0.0, now + duration); // soft fade

        osc.connect(lowpass);
        lowpass.connect(voiceGain);
        voiceGain.connect(this.nodes["beats"]);

        osc.start(now);
        osc.stop(now + duration + 0.1);

        chordVoices.push({ osc, gain: voiceGain });
      });

      // Advance chord
      chordIndex = (chordIndex + 1) % chords.length;
    };

    // Initial play and interval loop
    playNextChord();
    this.lofiInterval = setInterval(playNextChord, 5000);
  }

  private resolveChannelKey(channel: string): string {
    if (channel === "lofiChords") return "beats";
    if (channel === "heavyRain") return "rain";
    if (channel === "campfire") return "fire";
    if (channel === "cozyCafe") return "coffee";
    if (channel === "mechanicalKeyboard") return "typing";
    if (channel === "whisperingWind") return "wind";
    if (channel === "oldiesInAnotherRoom") return "vintageOldies";
    if (channel === "softTyping") return "deskTyping";
    return channel;
  }

  // Set the gain for a channel (0.0 to 1.0)
  public setVolume(channel: string, value: number) {
    this.init(); // Auto-init on first change or activation
    
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }

    const key = this.resolveChannelKey(channel);
    const targetGain = this.nodes[key];
    if (targetGain && this.ctx) {
      const targetVal = value <= 0 ? 0 : Math.max(0.0001, Math.min(1.0, value / 100));
      const now = this.ctx.currentTime;
      targetGain.gain.cancelScheduledValues(now);
      targetGain.gain.setTargetAtTime(targetVal, now, 0.1);
    }
  }

  public setMasterVolume(val: number) {
    this.masterVolumeNorm = Math.max(0.0, Math.min(1.0, val / 100));
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const target = this.masterVolumeNorm <= 0 ? 0 : Math.max(0.0001, this.masterVolumeNorm);
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, 0.08);
  }

  public setAllVolumes(volumes: Record<string, number>) {
    Object.keys(volumes).forEach((chan) => {
      this.setVolume(chan, volumes[chan]);
    });
  }

  // Cross-fade Web Audio gains to match target levels over durationSeconds
  public crossFadeTo(volumes: Record<string, number>, durationSeconds = 1.2) {
    this.init();
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }

    const tau = Math.max(0.06, durationSeconds / 5);
    Object.entries(volumes).forEach(([channel, value]) => {
      if (channel === "inAnotherRoom" || channel === "lowPassCutoff") return;
      const key = this.resolveChannelKey(channel);
      const targetGain = this.nodes[key];
      if (targetGain && this.ctx) {
        const targetVal = value <= 0 ? 0 : Math.max(0.0001, Math.min(1.0, value / 100));
        const now = this.ctx.currentTime;
        targetGain.gain.cancelScheduledValues(now);
        targetGain.gain.setTargetAtTime(targetVal, now, tau);
      }
    });
  }

  public suspend() {
    this.pauseLofi();
    if (this.ctx && this.ctx.state === "running") {
      this.ctx.suspend();
    }
  }

  public resume() {
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  // =========================================================================
  // DUAL-DECK LO-FI MUSIC ENGINE (CROSSFADE + 3-BAND EQ + COMPRESSOR)
  // =========================================================================

  private initLofiDecks() {
    if (!this.ctx || !this.masterGain || this.deckNodesInitialized) return;

    this.lofiEqLow = this.ctx.createBiquadFilter();
    this.lofiEqLow.type = "lowshelf";
    this.lofiEqLow.frequency.setValueAtTime(140, this.ctx.currentTime);

    this.lofiEqMid = this.ctx.createBiquadFilter();
    this.lofiEqMid.type = "peaking";
    this.lofiEqMid.frequency.setValueAtTime(1000, this.ctx.currentTime);
    this.lofiEqMid.Q.setValueAtTime(0.9, this.ctx.currentTime);

    this.lofiEqHigh = this.ctx.createBiquadFilter();
    this.lofiEqHigh.type = "highshelf";
    this.lofiEqHigh.frequency.setValueAtTime(3800, this.ctx.currentTime);

    this.lofiWallLowPass = this.ctx.createBiquadFilter();
    this.lofiWallLowPass.type = "lowpass";
    this.lofiWallLowPass.frequency.setValueAtTime(6800, this.ctx.currentTime);
    this.lofiWallLowPass.Q.setValueAtTime(0.7, this.ctx.currentTime);

    this.lofiCompressor = this.ctx.createDynamicsCompressor();
    this.lofiCompressor.threshold.setValueAtTime(-18, this.ctx.currentTime);
    this.lofiCompressor.knee.setValueAtTime(18, this.ctx.currentTime);
    this.lofiCompressor.ratio.setValueAtTime(3, this.ctx.currentTime);
    this.lofiCompressor.attack.setValueAtTime(0.015, this.ctx.currentTime);
    this.lofiCompressor.release.setValueAtTime(0.22, this.ctx.currentTime);

    this.lofiMasterGain = this.ctx.createGain();
    this.lofiMasterGain.gain.setValueAtTime(1.0, this.ctx.currentTime);

    this.lofiEqLow.connect(this.lofiEqMid);
    this.lofiEqMid.connect(this.lofiEqHigh);
    this.lofiEqHigh.connect(this.lofiWallLowPass);
    this.lofiWallLowPass.connect(this.lofiCompressor);
    this.lofiCompressor.connect(this.lofiMasterGain);
    this.lofiMasterGain.connect(this.masterGain);

    this.deckGainA = this.ctx.createGain();
    this.deckGainA.gain.setValueAtTime(0, this.ctx.currentTime);
    this.deckGainA.connect(this.lofiEqLow);

    this.deckGainB = this.ctx.createGain();
    this.deckGainB.gain.setValueAtTime(0, this.ctx.currentTime);
    this.deckGainB.connect(this.lofiEqLow);

    this.deckA = new Audio();
    this.deckA.crossOrigin = "anonymous";
    this.deckA.preload = "none";
    this.deckSourceA = this.ctx.createMediaElementSource(this.deckA);
    this.deckSourceA.connect(this.deckGainA);

    this.deckB = new Audio();
    this.deckB.crossOrigin = "anonymous";
    this.deckB.preload = "none";
    this.deckSourceB = this.ctx.createMediaElementSource(this.deckB);
    this.deckSourceB.connect(this.deckGainB);

    const attachDeckListeners = (deck: HTMLAudioElement, deckId: "A" | "B") => {
      deck.addEventListener("timeupdate", () => {
        if (!this.isLofiPlaying || this.activeDeck !== deckId) return;
        const dur = deck.duration;
        if (!Number.isFinite(dur) || dur <= 6) return;
        const remaining = dur - deck.currentTime;
        const trackKey = `${deckId}:${this.currentLofiTrack?.id || deck.src}`;
        if (remaining <= 2.8 && this.nearEndTriggeredForKey !== trackKey) {
          this.nearEndTriggeredForKey = trackKey;
          this.skipLofiTrack(2.5);
        }
      });

      deck.addEventListener("ended", () => {
        if (!this.isLofiPlaying || this.activeDeck !== deckId) return;
        const trackKey = `${deckId}:${this.currentLofiTrack?.id || deck.src}`;
        if (this.nearEndTriggeredForKey !== trackKey) {
          this.nearEndTriggeredForKey = trackKey;
          this.skipLofiTrack(2.5);
        }
      });
    };

    attachDeckListeners(this.deckA, "A");
    attachDeckListeners(this.deckB, "B");

    this.deckNodesInitialized = true;
    this.applyEqPresetNodes(this.lofiEqPreset);
  }

  private applyEqPresetNodes(preset: LofiEqPreset) {
    if (
      !this.ctx ||
      !this.lofiEqLow ||
      !this.lofiEqMid ||
      !this.lofiEqHigh ||
      !this.lofiWallLowPass
    ) {
      return;
    }

    const now = this.ctx.currentTime;
    const tau = 0.12;

    if (preset === "warm-tape") {
      this.lofiEqLow.frequency.setTargetAtTime(140, now, tau);
      this.lofiEqLow.gain.setTargetAtTime(2.5, now, tau);
      this.lofiEqMid.frequency.setTargetAtTime(1000, now, tau);
      this.lofiEqMid.Q.setTargetAtTime(0.9, now, tau);
      this.lofiEqMid.gain.setTargetAtTime(2.0, now, tau);
      this.lofiEqHigh.frequency.setTargetAtTime(3800, now, tau);
      this.lofiEqHigh.gain.setTargetAtTime(-5.5, now, tau);
      this.lofiWallLowPass.frequency.setTargetAtTime(6800, now, tau);
      this.lofiWallLowPass.Q.setTargetAtTime(0.7, now, tau);
    } else if (preset === "crystal-studio") {
      this.lofiEqLow.frequency.setTargetAtTime(100, now, tau);
      this.lofiEqLow.gain.setTargetAtTime(0.0, now, tau);
      this.lofiEqMid.frequency.setTargetAtTime(1200, now, tau);
      this.lofiEqMid.Q.setTargetAtTime(1.0, now, tau);
      this.lofiEqMid.gain.setTargetAtTime(0.5, now, tau);
      this.lofiEqHigh.frequency.setTargetAtTime(6000, now, tau);
      this.lofiEqHigh.gain.setTargetAtTime(1.5, now, tau);
      this.lofiWallLowPass.frequency.setTargetAtTime(20000, now, tau);
      this.lofiWallLowPass.Q.setTargetAtTime(0.7, now, tau);
    } else if (preset === "another-room") {
      this.lofiEqLow.frequency.setTargetAtTime(120, now, tau);
      this.lofiEqLow.gain.setTargetAtTime(1.5, now, tau);
      this.lofiEqMid.frequency.setTargetAtTime(650, now, tau);
      this.lofiEqMid.Q.setTargetAtTime(0.8, now, tau);
      this.lofiEqMid.gain.setTargetAtTime(-1.5, now, tau);
      this.lofiEqHigh.frequency.setTargetAtTime(3000, now, tau);
      this.lofiEqHigh.gain.setTargetAtTime(-6.0, now, tau);
      this.lofiWallLowPass.frequency.setTargetAtTime(900, now, tau);
      this.lofiWallLowPass.Q.setTargetAtTime(0.85, now, tau);
    } else {
      // deep-sub
      this.lofiEqLow.frequency.setTargetAtTime(90, now, tau);
      this.lofiEqLow.gain.setTargetAtTime(6.5, now, tau);
      this.lofiEqMid.frequency.setTargetAtTime(800, now, tau);
      this.lofiEqMid.Q.setTargetAtTime(1.0, now, tau);
      this.lofiEqMid.gain.setTargetAtTime(-1.0, now, tau);
      this.lofiEqHigh.frequency.setTargetAtTime(5500, now, tau);
      this.lofiEqHigh.gain.setTargetAtTime(-1.0, now, tau);
      this.lofiWallLowPass.frequency.setTargetAtTime(14000, now, tau);
      this.lofiWallLowPass.Q.setTargetAtTime(0.7, now, tau);
    }
  }

  private emitLofiState() {
    const snapshot = this.getLofiState();
    this.lofiListeners.forEach((listener) => {
      try {
        listener(snapshot);
      } catch (e) {}
    });
  }

  public getLofiState(): LofiEngineState {
    return {
      currentTrack: this.currentLofiTrack,
      category: this.lofiCategory,
      isPlaying: this.isLofiPlaying,
      eqPreset: this.lofiEqPreset,
      ambientOverlay: this.ambientFoleyOverlay,
    };
  }

  public subscribeLofi(listener: (state: LofiEngineState) => void): () => void {
    this.lofiListeners.add(listener);
    listener(this.getLofiState());
    return () => {
      this.lofiListeners.delete(listener);
    };
  }

  public previewLofiCategory(category: LofiCategory) {
    const tracks = getTracksForCategory(category);
    const idx = this.categoryTrackIndices[category] % tracks.length;
    this.lofiCategory = category;
    this.currentLofiTrack = tracks[idx] || tracks[0];
    this.emitLofiState();
  }

  public setLofiEqPreset(preset: LofiEqPreset) {
    this.lofiEqPreset = preset;
    if (this.isInitialized) {
      this.applyEqPresetNodes(preset);
    }
    this.emitLofiState();
  }

  public setAmbientFoleyOverlay(percent: number) {
    const clamped = Math.max(0, Math.min(100, Math.round(percent)));
    this.ambientFoleyOverlay = clamped;

    if (this.isInitialized && this.ctx) {
      const rainVol = clamped <= 0 ? 0 : Math.round(clamped * 0.55);
      const fireVol = clamped <= 0 ? 0 : Math.round(clamped * 0.45);
      this.setVolume("rain", rainVol);
      this.setVolume("fire", fireVol);
      if (clamped <= 0) {
        ["beats", "coffee", "typing", "wind", "vintageOldies", "dawnQuietBirds"].forEach((ch) => {
          this.setVolume(ch, 0);
        });
      }
    }

    this.emitLofiState();
  }

  private performCrossfadeToTrack(track: LofiTrack, durationSec = 2.5) {
    this.init();
    if (!this.ctx || !this.deckA || !this.deckB || !this.deckGainA || !this.deckGainB) return;

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    if (this.pauseCleanupTimer) {
      clearTimeout(this.pauseCleanupTimer);
      this.pauseCleanupTimer = null;
    }

    if (this.crossfadeTimer) {
      clearInterval(this.crossfadeTimer);
      this.crossfadeTimer = null;
    }

    if (this.lofiMasterGain) {
      const now = this.ctx.currentTime;
      const targetMaster = this.isVoiceDucked ? 0.65 : 1.0;
      this.lofiMasterGain.gain.cancelScheduledValues(now);
      this.lofiMasterGain.gain.setTargetAtTime(targetMaster, now, 0.08);
    }

    const wasAlreadyPlaying =
      this.isLofiPlaying &&
      ((this.activeDeck === "A" && !this.deckA.paused) ||
        (this.activeDeck === "B" && !this.deckB.paused));

    const outgoingDeckId = this.activeDeck;
    const incomingDeckId: "A" | "B" = outgoingDeckId === "A" ? "B" : "A";
    const outgoingAudio = outgoingDeckId === "A" ? this.deckA : this.deckB;
    const incomingAudio = incomingDeckId === "A" ? this.deckA : this.deckB;
    const outgoingGain = outgoingDeckId === "A" ? this.deckGainA : this.deckGainB;
    const incomingGain = incomingDeckId === "A" ? this.deckGainA : this.deckGainB;

    this.activeDeck = incomingDeckId;
    this.currentLofiTrack = track;
    this.isLofiPlaying = true;
    this.nearEndTriggeredForKey = null;

    incomingAudio.src = track.url;
    incomingAudio.currentTime = 0;
    incomingAudio.volume = 1;

    const now = this.ctx.currentTime;
    incomingGain.gain.cancelScheduledValues(now);
    outgoingGain.gain.cancelScheduledValues(now);

    if (!wasAlreadyPlaying) {
      outgoingGain.gain.setTargetAtTime(0, now, 0.05);
      try {
        outgoingAudio.pause();
      } catch (e) {}
      incomingGain.gain.setValueAtTime(0.0001, now);
      incomingGain.gain.setTargetAtTime(1.0, now, 0.18);
      incomingAudio.play().catch((err) => {
        console.warn("Lo-Fi deck playback blocked or deferred:", err);
      });
      this.emitLofiState();
      return;
    }

    // Smooth 2.5-second equal-power crossfade driven via setTargetAtTime
    incomingGain.gain.setValueAtTime(0.0001, now);
    incomingAudio.play().catch((err) => {
      console.warn("Lo-Fi crossfade deck playback blocked:", err);
    });

    const totalSteps = Math.max(10, Math.round((durationSec * 1000) / 100));
    let step = 0;

    this.crossfadeTimer = setInterval(() => {
      if (!this.ctx) {
        clearInterval(this.crossfadeTimer);
        this.crossfadeTimer = null;
        return;
      }

      step += 1;
      const t = Math.min(1, step / totalSteps);
      const inLevel = Math.sin(t * Math.PI * 0.5);
      const outLevel = Math.cos(t * Math.PI * 0.5);
      const tNow = this.ctx.currentTime;

      incomingGain.gain.setTargetAtTime(inLevel, tNow, 0.06);
      outgoingGain.gain.setTargetAtTime(outLevel, tNow, 0.06);

      if (t >= 1) {
        clearInterval(this.crossfadeTimer);
        this.crossfadeTimer = null;
        incomingGain.gain.setTargetAtTime(1.0, tNow, 0.04);
        outgoingGain.gain.setTargetAtTime(0, tNow, 0.04);
        setTimeout(() => {
          if (this.activeDeck !== outgoingDeckId) {
            try {
              outgoingAudio.pause();
            } catch (e) {}
          }
        }, 250);
      }
    }, 100);

    this.emitLofiState();
  }

  public playLofiForCategory(
    category: LofiCategory,
    options?: { crossfadeSec?: number; forceNew?: boolean; resumeIfSame?: boolean }
  ) {
    this.init();
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    const crossfadeSec = options?.crossfadeSec ?? 2.5;
    const tracks = getTracksForCategory(category);
    const sameCategory = this.lofiCategory === category;

    // Resume existing track cleanly if paused on same mood and not forcing new
    if (
      sameCategory &&
      options?.resumeIfSame &&
      !options?.forceNew &&
      this.currentLofiTrack &&
      this.deckA &&
      this.deckB
    ) {
      const currentAudio = this.activeDeck === "A" ? this.deckA : this.deckB;
      const currentGain = this.activeDeck === "A" ? this.deckGainA : this.deckGainB;
      if (currentAudio.src) {
        if (this.pauseCleanupTimer) {
          clearTimeout(this.pauseCleanupTimer);
          this.pauseCleanupTimer = null;
        }
        const now = this.ctx!.currentTime;
        if (this.lofiMasterGain) {
          const targetMaster = this.isVoiceDucked ? 0.65 : 1.0;
          this.lofiMasterGain.gain.cancelScheduledValues(now);
          this.lofiMasterGain.gain.setTargetAtTime(targetMaster, now, 0.12);
        }
        if (currentGain) {
          currentGain.gain.cancelScheduledValues(now);
          currentGain.gain.setTargetAtTime(1.0, now, 0.12);
        }
        this.isLofiPlaying = true;
        currentAudio.play().catch(() => {});
        this.setAmbientFoleyOverlay(this.ambientFoleyOverlay);
        this.emitLofiState();
        return;
      }
    }

    // If switching moods while playing, advance to next track index in the target category or start fresh
    let idx = this.categoryTrackIndices[category] % tracks.length;
    if (sameCategory && this.isLofiPlaying && options?.forceNew) {
      idx = (idx + 1) % tracks.length;
      this.categoryTrackIndices[category] = idx;
    }

    this.lofiCategory = category;
    const targetTrack = tracks[idx] || tracks[0];
    this.setAmbientFoleyOverlay(this.ambientFoleyOverlay);
    this.performCrossfadeToTrack(targetTrack, crossfadeSec);
  }

  public skipLofiTrack(crossfadeSec = 2.5) {
    const tracks = getTracksForCategory(this.lofiCategory);
    const nextIdx = (this.categoryTrackIndices[this.lofiCategory] + 1) % tracks.length;
    this.categoryTrackIndices[this.lofiCategory] = nextIdx;
    const nextTrack = tracks[nextIdx] || tracks[0];
    this.setAmbientFoleyOverlay(this.ambientFoleyOverlay);
    this.performCrossfadeToTrack(nextTrack, crossfadeSec);
  }

  public pauseLofi() {
    if (this.crossfadeTimer) {
      clearInterval(this.crossfadeTimer);
      this.crossfadeTimer = null;
    }

    this.isLofiPlaying = false;

    if (this.ctx && this.lofiMasterGain) {
      const now = this.ctx.currentTime;
      this.lofiMasterGain.gain.cancelScheduledValues(now);
      this.lofiMasterGain.gain.setTargetAtTime(0, now, 0.08);
    }

    // Silence procedural foley channels when pausing homepage playback
    if (this.ctx) {
      ["rain", "fire", "beats", "coffee", "typing", "wind", "vintageOldies", "dawnQuietBirds"].forEach((ch) => {
        const node = this.nodes[ch];
        if (node) {
          const now = this.ctx!.currentTime;
          node.gain.cancelScheduledValues(now);
          node.gain.setTargetAtTime(0, now, 0.08);
        }
      });
    }

    if (this.pauseCleanupTimer) {
      clearTimeout(this.pauseCleanupTimer);
    }
    this.pauseCleanupTimer = setTimeout(() => {
      if (!this.isLofiPlaying) {
        try {
          this.deckA?.pause();
        } catch (e) {}
        try {
          this.deckB?.pause();
        } catch (e) {}
      }
    }, 280);

    this.emitLofiState();
  }

  private setupDeskTypingScheduler() {
    if (!this.ctx) return;
    const gain = this.ctx.createGain();
    gain.connect(this.nodes["deskTyping"]);

    this.deskTypeInterval = setInterval(() => {
      if (!this.ctx || this.nodes["deskTyping"].gain.value === 0) return;

      if (Math.random() > 0.35) {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();

        // Soft quiet membrane desk keys
        osc.type = "sine";
        osc.frequency.setValueAtTime(220 + Math.random() * 80, now);

        oscGain.gain.setValueAtTime(0.0, now);
        oscGain.gain.linearRampToValueAtTime(0.08, now + 0.003);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(600, now);

        osc.connect(filter);
        filter.connect(oscGain);
        oscGain.connect(gain);

        osc.start(now);
        osc.stop(now + 0.04);
      }
    }, 180);
  }

  private setupDistantTalkingScheduler() {
    if (!this.ctx) return;
    // Low muffled indistinct background chatter for sleep ambiance
    const noise = this.createNoiseBuffer(3.0);
    const source = this.ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(420, this.ctx.currentTime);
    filter.Q.setValueAtTime(2.5, this.ctx.currentTime);

    // Dynamic modulation simulating human conversation cadence
    const lfo = this.ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.4, this.ctx.currentTime);
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(120, this.ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    source.connect(filter);
    filter.connect(this.nodes["distantTalking"]);

    lfo.start();
    source.start();
    this.activeSources["distant_talking"] = source;
    this.activeSources["distant_lfo"] = lfo;
  }

  private setupVintageOldiesProgression() {
    if (!this.ctx) return;

    // 1940s-50s English Vintage Jazz/Ballad Chord Progression (processed through wall filter)
    // Ebmaj7 -> Cm7 -> Fm7 -> Bb7
    const oldiesChords = [
      [155.56, 233.08, 293.66, 349.23, 440.00], // Eb3, Bb3, D4, F4, A4
      [130.81, 196.00, 261.63, 311.13, 392.00], // C3, G3, C4, Eb4, G4
      [174.61, 261.63, 311.13, 349.23, 440.00], // F3, C4, Eb4, F4, A4
      [116.54, 174.61, 233.08, 293.66, 349.23], // Bb2, F3, Bb3, D4, F4
    ];

    let chordIdx = 0;

    const playVintageChord = () => {
      if (!this.ctx || this.nodes["vintageOldies"].gain.value === 0) return;

      const now = this.ctx.currentTime;
      const currentChord = oldiesChords[chordIdx];
      const duration = 6.0;

      currentChord.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const voiceGain = this.ctx.createGain();
        const bandpass = this.ctx.createBiquadFilter();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);

        // Vintage gramophone bandpass filter
        bandpass.type = "bandpass";
        bandpass.frequency.setValueAtTime(450 + idx * 40, now);
        bandpass.Q.setValueAtTime(1.8, now);

        voiceGain.gain.setValueAtTime(0.0, now);
        voiceGain.gain.linearRampToValueAtTime(0.035, now + 2.0);
        voiceGain.gain.linearRampToValueAtTime(0.035, now + duration - 2.0);
        voiceGain.gain.linearRampToValueAtTime(0.0, now + duration);

        osc.connect(bandpass);
        bandpass.connect(voiceGain);
        voiceGain.connect(this.nodes["vintageOldies"]);

        osc.start(now);
        osc.stop(now + duration + 0.1);
      });

      chordIdx = (chordIdx + 1) % oldiesChords.length;
    };

    playVintageChord();
    this.vintageOldiesInterval = setInterval(playVintageChord, 6000);
  }

  private setupSoftHummingScheduler() {
    if (!this.ctx) return;

    // Gentle, low-volume human humming echoing softly from adjacent room
    const humNotes = [220.00, 246.94, 261.63, 293.66, 329.63, 261.63]; // A3, B3, C4, D4, E4, C4
    let noteIdx = 0;

    this.hummingInterval = setInterval(() => {
      if (!this.ctx || this.nodes["softHumming"].gain.value === 0) return;

      const now = this.ctx.currentTime;
      const freq = humNotes[noteIdx];
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      const lowpass = this.ctx.createBiquadFilter();

      osc.type = "sine"; // Pure warm vocal hum
      osc.frequency.setValueAtTime(freq, now);
      // Gentle pitch portamento
      osc.frequency.exponentialRampToValueAtTime(freq * 1.02, now + 1.2);

      lowpass.type = "lowpass";
      lowpass.frequency.setValueAtTime(380, now);

      oscGain.gain.setValueAtTime(0.0, now);
      oscGain.gain.linearRampToValueAtTime(0.04, now + 0.8);
      oscGain.gain.linearRampToValueAtTime(0.0, now + 2.2);

      osc.connect(lowpass);
      lowpass.connect(oscGain);
      oscGain.connect(this.nodes["softHumming"]);

      osc.start(now);
      osc.stop(now + 2.3);

      noteIdx = (noteIdx + 1) % humNotes.length;
    }, 3200);
  }

  private setupDistantTrainScheduler() {
    if (!this.ctx) return;
    const trainNoise = this.createNoiseBuffer(3.0);
    const trainSource = this.ctx.createBufferSource();
    trainSource.buffer = trainNoise;
    trainSource.loop = true;

    const trainFilter = this.ctx.createBiquadFilter();
    trainFilter.type = "lowpass";
    trainFilter.frequency.setValueAtTime(180, this.ctx.currentTime);

    const trainLFO = this.ctx.createOscillator();
    trainLFO.frequency.setValueAtTime(2.5, this.ctx.currentTime);
    const trainLFOGain = this.ctx.createGain();
    trainLFOGain.gain.setValueAtTime(80, this.ctx.currentTime);

    trainLFO.connect(trainLFOGain);
    trainLFOGain.connect(trainFilter.frequency);

    trainSource.connect(trainFilter);
    trainFilter.connect(this.nodes["distantTrain"]);

    trainLFO.start();
    trainSource.start();
    this.activeSources["distantTrain"] = trainSource;
    this.activeSources["distantTrain_lfo"] = trainLFO;
  }

  private setupOceanWavesGenerator() {
    if (!this.ctx) return;
    const waveNoise = this.createNoiseBuffer(4.0);
    const waveSource = this.ctx.createBufferSource();
    waveSource.buffer = waveNoise;
    waveSource.loop = true;

    const waveFilter = this.ctx.createBiquadFilter();
    waveFilter.type = "bandpass";
    waveFilter.frequency.setValueAtTime(300, this.ctx.currentTime);
    waveFilter.Q.setValueAtTime(0.6, this.ctx.currentTime);

    const waveLFO = this.ctx.createOscillator();
    waveLFO.frequency.setValueAtTime(0.08, this.ctx.currentTime);
    const waveLFOGain = this.ctx.createGain();
    waveLFOGain.gain.setValueAtTime(220, this.ctx.currentTime);

    waveLFO.connect(waveLFOGain);
    waveLFOGain.connect(waveFilter.frequency);

    waveSource.connect(waveFilter);
    waveFilter.connect(this.nodes["oceanWaves"]);

    waveLFO.start();
    waveSource.start();
    this.activeSources["oceanWaves"] = waveSource;
    this.activeSources["oceanWaves_lfo"] = waveLFO;
  }

  private setupNightCricketsScheduler() {
    if (!this.ctx) return;
    this.cricketInterval = setInterval(() => {
      if (!this.ctx || this.nodes["nightCrickets"].gain.value === 0) return;

      const now = this.ctx.currentTime;
      [0, 0.08].forEach((delay) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = "sine";
        osc.frequency.setValueAtTime(4600 + Math.random() * 300, now + delay);

        filter.type = "bandpass";
        filter.frequency.setValueAtTime(4600, now + delay);
        filter.Q.setValueAtTime(4.0, now + delay);

        oscGain.gain.setValueAtTime(0.0, now + delay);
        oscGain.gain.linearRampToValueAtTime(0.04, now + delay + 0.005);
        oscGain.gain.linearRampToValueAtTime(0.0, now + delay + 0.035);

        osc.connect(filter);
        filter.connect(oscGain);
        oscGain.connect(this.nodes["nightCrickets"]);

        osc.start(now + delay);
        osc.stop(now + delay + 0.04);
      });
    }, 1800);
  }

  private setupDistantGroupLaughterScheduler() {
    if (!this.ctx) return;

    // Filter node: low-pass filter with 600Hz cutoff as specified
    const lowPassFilter = this.ctx.createBiquadFilter();
    lowPassFilter.type = "lowpass";
    lowPassFilter.frequency.setValueAtTime(600, this.ctx.currentTime);

    // Stereo panner node for distant off-center placement (distant porch gathering)
    let pannerNode: StereoPannerNode | PannerNode;
    if (typeof this.ctx.createStereoPanner === "function") {
      pannerNode = this.ctx.createStereoPanner();
      (pannerNode as StereoPannerNode).pan.setValueAtTime(-0.45, this.ctx.currentTime);
    } else {
      pannerNode = this.ctx.createPanner();
      (pannerNode as PannerNode).setPosition(-3, 0.5, -4);
    }

    lowPassFilter.connect(pannerNode);
    pannerNode.connect(this.nodes["distantGroupLaughter"]);

    // Chatter & Laughter scheduler
    this.groupLaughterInterval = setInterval(() => {
      if (!this.ctx || this.nodes["distantGroupLaughter"].gain.value === 0) return;

      const now = this.ctx.currentTime;
      const isLaughter = Math.random() > 0.65; // Soft distant laughter vs casual vocal chatter

      if (isLaughter) {
        // Soft occasional distant laughter (rhythmic pitched bursts)
        const burstCount = 3 + Math.floor(Math.random() * 3);
        const baseFreq = 420 + Math.random() * 120;
        for (let i = 0; i < burstCount; i++) {
          const delay = i * 0.12;
          const osc = this.ctx.createOscillator();
          const oscGain = this.ctx.createGain();

          osc.type = "sine";
          osc.frequency.setValueAtTime(baseFreq + Math.sin(i) * 35, now + delay);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.88, now + delay + 0.1);

          oscGain.gain.setValueAtTime(0.0, now + delay);
          oscGain.gain.linearRampToValueAtTime(0.028, now + delay + 0.02);
          oscGain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.11);

          osc.connect(lowPassFilter);
          oscGain.connect(lowPassFilter);
          osc.start(now + delay);
          osc.stop(now + delay + 0.12);
        }
      } else {
        // Muffled casual vocal chatter formants
        const syllableCount = 1 + Math.floor(Math.random() * 3);
        for (let i = 0; i < syllableCount; i++) {
          const delay = i * 0.18;
          const osc = this.ctx.createOscillator();
          const oscGain = this.ctx.createGain();
          const formant = this.ctx.createBiquadFilter();

          osc.type = Math.random() > 0.5 ? "triangle" : "sine";
          const freq = 180 + Math.random() * 220;
          osc.frequency.setValueAtTime(freq, now + delay);

          formant.type = "bandpass";
          formant.frequency.setValueAtTime(450 + Math.random() * 120, now + delay);
          formant.Q.setValueAtTime(2.0, now + delay);

          oscGain.gain.setValueAtTime(0.0, now + delay);
          oscGain.gain.linearRampToValueAtTime(0.02, now + delay + 0.03);
          oscGain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.16);

          osc.connect(formant);
          formant.connect(lowPassFilter);
          oscGain.connect(lowPassFilter);
          osc.start(now + delay);
          osc.stop(now + delay + 0.17);
        }
      }
    }, 2200);
  }

  private setupCricketsChorusScheduler() {
    if (!this.ctx) return;

    const chorusFilter = this.ctx.createBiquadFilter();
    chorusFilter.type = "bandpass";
    chorusFilter.frequency.setValueAtTime(4500, this.ctx.currentTime);
    chorusFilter.Q.setValueAtTime(2.5, this.ctx.currentTime);
    chorusFilter.connect(this.nodes["cricketsChorus"]);

    this.cricketChorusInterval = setInterval(() => {
      if (!this.ctx || this.nodes["cricketsChorus"].gain.value === 0) return;

      const now = this.ctx.currentTime;
      const cricketPitches = [4350, 4600, 4820];
      cricketPitches.forEach((pitch, idx) => {
        if (!this.ctx) return;
        const delay = idx * 0.04 + Math.random() * 0.02;
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(pitch + Math.random() * 100, now + delay);

        oscGain.gain.setValueAtTime(0.0, now + delay);
        oscGain.gain.linearRampToValueAtTime(0.03, now + delay + 0.008);
        oscGain.gain.linearRampToValueAtTime(0.0, now + delay + 0.045);

        osc.connect(chorusFilter);
        chorusFilter.connect(oscGain);
        oscGain.connect(this.nodes["cricketsChorus"]);

        osc.start(now + delay);
        osc.stop(now + delay + 0.05);
      });
    }, 450);
  }

  private setupMonsoonFrogsScheduler() {
    if (!this.ctx) return;

    const frogFilter = this.ctx.createBiquadFilter();
    frogFilter.type = "bandpass";
    frogFilter.frequency.setValueAtTime(220, this.ctx.currentTime);
    frogFilter.Q.setValueAtTime(3.5, this.ctx.currentTime);
    frogFilter.connect(this.nodes["monsoonFrogs"]);

    this.monsoonFrogInterval = setInterval(() => {
      if (!this.ctx || this.nodes["monsoonFrogs"].gain.value === 0) return;

      const now = this.ctx.currentTime;
      const croaks = [0, 0.14];
      croaks.forEach((delay, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();

        osc.type = "sawtooth";
        const startFreq = idx === 0 ? 240 : 180;
        osc.frequency.setValueAtTime(startFreq, now + delay);
        osc.frequency.exponentialRampToValueAtTime(startFreq * 0.65, now + delay + 0.1);

        oscGain.gain.setValueAtTime(0.0, now + delay);
        oscGain.gain.linearRampToValueAtTime(0.035, now + delay + 0.02);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.11);

        osc.connect(frogFilter);
        frogFilter.connect(oscGain);
        oscGain.connect(this.nodes["monsoonFrogs"]);

        osc.start(now + delay);
        osc.stop(now + delay + 0.12);
      });
    }, 2800);
  }

  private setupDawnQuietBirdsScheduler() {
    if (!this.ctx) return;

    this.dawnBirdInterval = setInterval(() => {
      if (!this.ctx || this.nodes["dawnQuietBirds"].gain.value === 0) return;

      const now = this.ctx.currentTime;
      const chirpCount = 1 + Math.floor(Math.random() * 3);
      const basePitch = 2600 + Math.random() * 800;

      for (let i = 0; i < chirpCount; i++) {
        const delay = i * 0.09;
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(basePitch, now + delay);
        osc.frequency.exponentialRampToValueAtTime(basePitch + 600, now + delay + 0.04);
        osc.frequency.exponentialRampToValueAtTime(basePitch - 200, now + delay + 0.08);

        oscGain.gain.setValueAtTime(0.0, now + delay);
        oscGain.gain.linearRampToValueAtTime(0.02, now + delay + 0.015);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.08);

        osc.connect(oscGain);
        oscGain.connect(this.nodes["dawnQuietBirds"]);

        osc.start(now + delay);
        osc.stop(now + delay + 0.085);
      }
    }, 3400);
  }

  // ==========================================
  // AURA RESONANCE & TACTILE AUDIO SYNTHESIS
  // ==========================================
  
  public playAuraHarmonic(tier: "agitated" | "neutral" | "positive", stage = 0.5) {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const subOsc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      let baseFreq = 432; // Solfeggio healing / grounding
      if (tier === "agitated") {
        // Deep soothing grounding 216Hz - 432Hz transition
        baseFreq = 216 + stage * 108;
        osc1.type = "sine";
        osc2.type = "triangle";
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(380, now);
        filter.frequency.exponentialRampToValueAtTime(700, now + 2.5);
      } else if (tier === "neutral") {
        // Emerald 528Hz DNA repair / clarity harmonic
        baseFreq = 528;
        osc1.type = "sine";
        osc2.type = "sine";
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(528, now);
        filter.Q.setValueAtTime(2.0, now);
      } else {
        // High-vibe 639Hz / 741Hz golden harmonic
        baseFreq = 639;
        osc1.type = "sine";
        osc2.type = "sine";
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1200, now);
      }

      osc1.frequency.setValueAtTime(baseFreq, now);
      osc2.frequency.setValueAtTime(baseFreq * 1.5, now); // Perfect Fifth
      subOsc.type = "sine";
      subOsc.frequency.setValueAtTime(baseFreq / 2, now); // Sub octave

      gainNode.gain.setValueAtTime(0.0001, now);
      gainNode.gain.linearRampToValueAtTime(0.12, now + 0.4);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

      osc1.connect(filter);
      osc2.connect(filter);
      subOsc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      subOsc.start(now);
      osc1.stop(now + 3.3);
      osc2.stop(now + 3.3);
      subOsc.stop(now + 3.3);
    } catch (e) {
      console.warn("Aura harmonic synth warning:", e);
    }
  }

  // Tactile audio FX: Ultra-faint paper-scribe audio ticks while companion text streams
  public playScribeTick() {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = "triangle";
      // Micro-frequency pitch jitter for organic pencil/scribe friction
      const freq = 1800 + Math.random() * 600;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.7, now + 0.025);

      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2200, now);
      filter.Q.setValueAtTime(3.0, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.018, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.04);
    } catch (e) {}
  }

  // ASMR Chat FX: Softened cozy mechanical keypad keystroke with subtle jitter
  public playAsmrKeypadTick(variant: "tap" | "space" | "backspace" = "tap") {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const jitter = (Math.random() - 0.5) * 80;
      
      // Bottom housing dampened thud
      const thudOsc = this.ctx.createOscillator();
      const thudGain = this.ctx.createGain();
      thudOsc.type = "sine";
      const thudFreq = variant === "space" ? 140 : variant === "backspace" ? 160 : 190 + jitter * 0.3;
      thudOsc.frequency.setValueAtTime(thudFreq, now);
      thudOsc.frequency.exponentialRampToValueAtTime(thudFreq * 0.5, now + 0.025);

      thudGain.gain.setValueAtTime(0.0001, now);
      thudGain.gain.linearRampToValueAtTime(0.015, now + 0.003);
      thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

      thudOsc.connect(thudGain);
      thudGain.connect(this.masterGain);
      thudOsc.start(now);
      thudOsc.stop(now + 0.035);

      // Top stem tactile click (high-pitch rounded micro-snap)
      const clickOsc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      const clickFilter = this.ctx.createBiquadFilter();

      clickOsc.type = "triangle";
      const clickFreq = variant === "space" ? 1100 : variant === "backspace" ? 1250 : 1420 + jitter;
      clickOsc.frequency.setValueAtTime(clickFreq, now);
      clickOsc.frequency.exponentialRampToValueAtTime(clickFreq * 0.6, now + 0.015);

      clickFilter.type = "bandpass";
      clickFilter.frequency.setValueAtTime(clickFreq, now);
      clickFilter.Q.setValueAtTime(2.8, now);

      clickGain.gain.setValueAtTime(0.0001, now);
      clickGain.gain.linearRampToValueAtTime(0.022, now + 0.002);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

      clickOsc.connect(clickFilter);
      clickFilter.connect(clickGain);
      clickGain.connect(this.masterGain);

      clickOsc.start(now);
      clickOsc.stop(now + 0.025);
    } catch (e) {}
  }

  // ASMR Chat FX: Smooth paper parchment unfolding rustle for incoming messages & journal exports
  public playParchmentRustle() {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const noise = this.createNoiseBuffer(0.35);
      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = noise;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(800, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 0.06);
      filter.frequency.exponentialRampToValueAtTime(950, now + 0.22);
      filter.Q.setValueAtTime(2.2, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.035, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

      noiseSource.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      noiseSource.start(now);
      noiseSource.stop(now + 0.26);
    } catch (e) {}
  }

  // Tactile audio FX: Tactile cybernetic mechanical clicks & drawer slide acoustics
  public playMechanicalClick(type: "soft" | "crisp" | "drawer" = "crisp") {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      if (type === "drawer") {
        // Smooth sliding whoosh + tactile mechanical detent
        osc.type = "sine";
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.08);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(600, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.04, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      } else if (type === "soft") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.03);

        filter.type = "bandpass";
        filter.frequency.setValueAtTime(800, now);
        filter.Q.setValueAtTime(2.0, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.03, now + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      } else {
        // Crisp tactile mechanical switch click
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1600, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.02);

        filter.type = "highpass";
        filter.frequency.setValueAtTime(1200, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.05, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
      }

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.1);
    } catch (e) {}
  }

  // Spatial Focus Halo chime
  public playHaloChime() {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now); // A5
      osc.frequency.exponentialRampToValueAtTime(1760, now + 0.08); // A6 shimmer

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 1.9);
    } catch (e) {}
  }

  // Zen Sandart ASMR: Soft granular rake friction sweep across fine sand
  public playSandRakeFriction(intensity: number = 0.5) {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.08);
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.4;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1200 + Math.random() * 400, now);
      filter.Q.setValueAtTime(1.8, now);

      const gain = this.ctx.createGain();
      const clampedGain = Math.min(Math.max(intensity * 0.035, 0.005), 0.06);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(clampedGain, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      whiteNoise.start(now);
      whiteNoise.stop(now + 0.085);
    } catch (e) {}
  }

  // Luminous Sketch Zone: Gentle pentatonic chime & airy wind harmonic swell tied to stroke velocity
  public playSketchStrokeHarmonic(
    velocityNormalized: number = 0.4,
    brushMode: "silk" | "stardust" | "mandala" = "silk"
  ) {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    try {
      const now = this.ctx.currentTime;
      const v = Math.max(0.05, Math.min(1.0, velocityNormalized));

      // Gentle 432Hz-rooted pentatonic scale frequencies
      const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
      const baseIndex = Math.min(
        pentatonic.length - 1,
        Math.floor(v * (pentatonic.length - 1) + Math.random() * 1.5)
      );
      const freq =
        brushMode === "stardust"
          ? pentatonic[baseIndex] * 1.5
          : brushMode === "mandala"
          ? pentatonic[baseIndex] * 1.0
          : pentatonic[baseIndex];

      // 1. Soft sine harmonic chime
      const osc = this.ctx.createOscillator();
      const chimeGain = this.ctx.createGain();
      osc.type = brushMode === "mandala" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.008, now + 0.65);

      const peakGain = 0.014 + v * 0.022;
      chimeGain.gain.setValueAtTime(0.0001, now);
      chimeGain.gain.linearRampToValueAtTime(peakGain, now + 0.045);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.setValueAtTime(900 + v * 900, now);

      osc.connect(lowpass);
      lowpass.connect(chimeGain);
      chimeGain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 1.0);

      // 2. Whisper-soft airy wind swell proportional to velocity
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.16);
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const out = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        out[i] = (Math.random() * 2 - 1) * 0.25;
      }
      const airSrc = this.ctx.createBufferSource();
      airSrc.buffer = noiseBuffer;

      const airFilter = this.ctx.createBiquadFilter();
      airFilter.type = "bandpass";
      airFilter.frequency.setValueAtTime(520 + v * 680, now);
      airFilter.Q.setValueAtTime(2.2, now);

      const airGain = this.ctx.createGain();
      const airPeak = 0.004 + v * 0.012;
      airGain.gain.setValueAtTime(0.0001, now);
      airGain.gain.linearRampToValueAtTime(airPeak, now + 0.04);
      airGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      airSrc.connect(airFilter);
      airFilter.connect(airGain);
      airGain.connect(this.masterGain);

      airSrc.start(now);
      airSrc.stop(now + 0.17);
    } catch (e) {}
  }

  // ASMR Synthetic Bubble Pop Sound
  public playBubblePopASMR(pitchVariation: number = 1.0) {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const baseFreq = 480 * pitchVariation;

      // Primary acoustic bubble sweep
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq * 0.8, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.2, now + 0.015);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.5, now + 0.08);

      filter.type = "bandpass";
      filter.frequency.setValueAtTime(baseFreq * 1.5, now);
      filter.Q.setValueAtTime(3.2, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.095);

      // Micro sub-click transient for tactile feel
      const clickOsc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      clickOsc.type = "triangle";
      clickOsc.frequency.setValueAtTime(920 * pitchVariation, now);
      clickOsc.frequency.exponentialRampToValueAtTime(140, now + 0.02);

      clickGain.gain.setValueAtTime(0.0001, now);
      clickGain.gain.linearRampToValueAtTime(0.04, now + 0.002);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);

      clickOsc.connect(clickGain);
      clickGain.connect(this.masterGain);

      clickOsc.start(now);
      clickOsc.stop(now + 0.03);
    } catch (e) {}
  }

  // Soft Red Lockout Buzz (when clicking invalid color target)
  public playLockoutBuzz() {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = "sawtooth";
      osc1.frequency.setValueAtTime(120, now);
      osc1.frequency.linearRampToValueAtTime(80, now + 0.15);

      osc2.type = "square";
      osc2.frequency.setValueAtTime(124, now); // subtle detune dissonance
      osc2.frequency.linearRampToValueAtTime(82, now + 0.15);

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(320, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.19);
      osc2.stop(now + 0.19);
    } catch (e) {}
  }

  // Universal 432Hz Solfeggio Audio Sine Drone
  public startSolfeggio432Hz() {
    this.init();
    if (!this.ctx || !this.masterGain || this.isSolfeggioActive) return;
    try {
      const now = this.ctx.currentTime;
      this.solfeggioGain = this.ctx.createGain();
      this.solfeggioGain.gain.setValueAtTime(0.0001, now);
      this.solfeggioGain.gain.setTargetAtTime(0.12, now, 0.2); // Smooth exponential crossfade

      // Primary 432Hz pure sine
      const oscRoot = this.ctx.createOscillator();
      oscRoot.type = "sine";
      oscRoot.frequency.setValueAtTime(432, now);

      // Warm octave sub (216Hz)
      const oscSub = this.ctx.createOscillator();
      oscSub.type = "sine";
      oscSub.frequency.setValueAtTime(216, now);

      // Binaural wave detune (432Hz + 2Hz for delta calming)
      const oscBinaural = this.ctx.createOscillator();
      oscBinaural.type = "sine";
      oscBinaural.frequency.setValueAtTime(434, now);

      const subGain = this.ctx.createGain();
      subGain.gain.setValueAtTime(0.4, now);
      const binGain = this.ctx.createGain();
      binGain.gain.setValueAtTime(0.25, now);

      oscRoot.connect(this.solfeggioGain);
      oscSub.connect(subGain);
      subGain.connect(this.solfeggioGain);
      oscBinaural.connect(binGain);
      binGain.connect(this.solfeggioGain);

      this.solfeggioGain.connect(this.masterGain);

      oscRoot.start(now);
      oscSub.start(now);
      oscBinaural.start(now);

      this.solfeggioOscs = [oscRoot, oscSub, oscBinaural];
      this.isSolfeggioActive = true;
    } catch (e) {
      console.error("Error starting 432Hz audio:", e);
    }
  }

  public stopSolfeggio432Hz() {
    if (!this.ctx || !this.solfeggioGain || !this.isSolfeggioActive) return;
    try {
      const now = this.ctx.currentTime;
      this.solfeggioGain.gain.setTargetAtTime(0.0001, now, 0.15); // Smooth exponential fade-out
      setTimeout(() => {
        this.solfeggioOscs.forEach(osc => {
          try { osc.stop(); osc.disconnect(); } catch (e) {}
        });
        this.solfeggioOscs = [];
        this.isSolfeggioActive = false;
      }, 700);
    } catch (e) {}
  }

  public toggleSolfeggio432Hz(): boolean {
    if (this.isSolfeggioActive) {
      this.stopSolfeggio432Hz();
      return false;
    } else {
      this.startSolfeggio432Hz();
      return true;
    }
  }

  public isSolfeggio432HzRunning(): boolean {
    return this.isSolfeggioActive;
  }

  // =========================================================================
  // PROCEDURAL ACOUSTIC INSTRUMENT ENGINE (Physical Modeling)
  // =========================================================================

  /**
   * Strike Tibetan Singing Bowl (Mallet Impulse Mode)
   * Physically modeled shell vibrational modes with inharmonic overtones and organic beating
   */
  public strikeTibetanBowl(options?: { freq?: number; velocity?: number; duration?: number }) {
    this.init();
    if (!this.ctx || !this.bowlPanner) return;

    try {
      const now = this.ctx.currentTime;
      const f0 = options?.freq || 432;
      const velocity = Math.max(0.1, Math.min(1.0, options?.velocity ?? 0.8));
      const duration = options?.duration || 12.0;

      // Master bowl gain
      const bowlGain = this.ctx.createGain();
      bowlGain.gain.setValueAtTime(0.0001, now);
      bowlGain.gain.linearRampToValueAtTime(0.28 * velocity, now + 0.008);
      bowlGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      bowlGain.connect(this.bowlPanner);

      // Modes: [modeMultiplier, relativeGain, decayRatio]
      // Real bronze bowls have inharmonic modes ~ 1.0, 2.714, 5.42, 8.91
      const modes: [number, number, number][] = [
        [1.0, 1.0, 1.0],       // Fundamental f0
        [1.003, 0.85, 0.95],   // Beating doublet mode (creates organic pulsing)
        [2.714, 0.45, 0.55],   // Mode 2 (rings ~6s)
        [5.42, 0.22, 0.3],     // Mode 3 (rings ~3.5s)
        [8.91, 0.09, 0.18],    // Mode 4 (rings ~1.8s)
      ];

      modes.forEach(([mult, gainMult, decayMult]) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const modeGain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(f0 * mult, now);

        modeGain.gain.setValueAtTime(gainMult * velocity, now);
        modeGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * decayMult);

        osc.connect(modeGain);
        modeGain.connect(bowlGain);

        osc.start(now);
        osc.stop(now + duration * decayMult + 0.1);
      });

      // Soft felt mallet strike contact thump (bandpassed contact impulse)
      const thump = this.ctx.createOscillator();
      const thumpGain = this.ctx.createGain();
      const thumpFilter = this.ctx.createBiquadFilter();

      thump.type = "triangle";
      thump.frequency.setValueAtTime(140, now);
      thump.frequency.exponentialRampToValueAtTime(40, now + 0.06);

      thumpFilter.type = "lowpass";
      thumpFilter.frequency.setValueAtTime(260, now);

      thumpGain.gain.setValueAtTime(0.35 * velocity, now);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

      thump.connect(thumpFilter);
      thumpFilter.connect(thumpGain);
      thumpGain.connect(bowlGain);

      thump.start(now);
      thump.stop(now + 0.08);

      setTimeout(() => {
        try { bowlGain.disconnect(); } catch (e) {}
      }, duration * 1000 + 200);
    } catch (e) {
      console.error("Error striking Tibetan bowl:", e);
    }
  }

  /**
   * Start Singing Bowl Rim Friction (Continuous Puja Striker Rubbing)
   */
  public startSingingBowlRim(freq = 432) {
    this.init();
    if (!this.ctx || !this.bowlPanner || this.isRimSinging) return;

    try {
      const now = this.ctx.currentTime;
      this.rimGain = this.ctx.createGain();
      this.rimGain.gain.setValueAtTime(0.0001, now);
      this.rimGain.gain.linearRampToValueAtTime(0.16, now + 1.2); // gradual swell
      this.rimGain.connect(this.bowlPanner);

      // Rotational LFO simulating hand circling at ~0.75 Hz
      this.rimLfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      this.rimLfo.type = "sine";
      this.rimLfo.frequency.setValueAtTime(0.75, now);
      lfoGain.gain.setValueAtTime(0.04, now);
      this.rimLfo.connect(lfoGain);

      // Fundamental & overtone oscillators
      const osc1 = this.ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 1.0025, now); // subtle beating

      const osc3 = this.ctx.createOscillator();
      osc3.type = "sine";
      osc3.frequency.setValueAtTime(freq * 2.714, now);
      const osc3Gain = this.ctx.createGain();
      osc3Gain.gain.setValueAtTime(0.2, now);
      osc3.connect(osc3Gain);

      osc1.connect(this.rimGain);
      osc2.connect(this.rimGain);
      osc3Gain.connect(this.rimGain);

      lfoGain.connect(this.rimGain.gain);

      this.rimLfo.start(now);
      osc1.start(now);
      osc2.start(now);
      osc3.start(now);

      this.rimOscs = [osc1, osc2, osc3];
      this.isRimSinging = true;
    } catch (e) {
      console.error("Error starting singing bowl rim:", e);
    }
  }

  public stopSingingBowlRim() {
    if (!this.ctx || !this.rimGain || !this.isRimSinging) return;
    try {
      const now = this.ctx.currentTime;
      this.rimGain.gain.cancelScheduledValues(now);
      this.rimGain.gain.setValueAtTime(this.rimGain.gain.value, now);
      this.rimGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

      setTimeout(() => {
        this.rimOscs.forEach(o => { try { o.stop(); o.disconnect(); } catch (e) {} });
        if (this.rimLfo) { try { this.rimLfo.stop(); this.rimLfo.disconnect(); } catch (e) {} }
        this.rimOscs = [];
        this.rimLfo = null;
        this.rimGain = null;
        this.isRimSinging = false;
      }, 1600);
    } catch (e) {}
  }

  public isSingingBowlRimActive(): boolean {
    return this.isRimSinging;
  }

  /**
   * Strike Metal Temple Gong (Deep Bronze Meditation Resonance)
   * Heavy 65Hz fundamental, discordant partials, and expansive wash
   */
  public strikeMetalGong(velocity = 0.85) {
    this.init();
    if (!this.ctx || !this.gongPanner) return;

    try {
      const now = this.ctx.currentTime;
      const duration = 16.0;
      const v = Math.max(0.1, Math.min(1.0, velocity));

      const gongMasterGain = this.ctx.createGain();
      gongMasterGain.gain.setValueAtTime(0.0001, now);
      gongMasterGain.gain.linearRampToValueAtTime(0.38 * v, now + 0.04);
      gongMasterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      gongMasterGain.connect(this.gongPanner);

      // Gong Modes: Deep fundamental and dense metallic inharmonic partials
      const gongPartials = [
        { freq: 64.5, gain: 1.0, decay: 1.0 },   // Deep resonant body
        { freq: 48.0, gain: 0.7, decay: 0.9 },   // Sub-bass bloom
        { freq: 134.0, gain: 0.65, decay: 0.8 }, // Low bronze
        { freq: 248.0, gain: 0.5, decay: 0.65 },
        { freq: 418.0, gain: 0.35, decay: 0.45 },
        { freq: 695.0, gain: 0.22, decay: 0.3 },
        { freq: 1120.0, gain: 0.12, decay: 0.2 },
      ];

      gongPartials.forEach(p => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const pGain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(p.freq, now);

        pGain.gain.setValueAtTime(p.gain * v, now);
        pGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * p.decay);

        osc.connect(pGain);
        pGain.connect(gongMasterGain);

        osc.start(now);
        osc.stop(now + duration * p.decay + 0.1);
      });

      // Metallic Wash / Crash Dispersion (Bandpassed noise explosion that blooms)
      const noise = this.createNoiseBuffer(1.0);
      const noiseSrc = this.ctx.createBufferSource();
      noiseSrc.buffer = noise;

      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = "bandpass";
      noiseFilter.frequency.setValueAtTime(1200, now);
      noiseFilter.Q.setValueAtTime(2.5, now);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.001, now);
      noiseGain.gain.linearRampToValueAtTime(0.22 * v, now + 0.02);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

      noiseSrc.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(gongMasterGain);

      noiseSrc.start(now);
      noiseSrc.stop(now + 1.3);

      setTimeout(() => {
        try { gongMasterGain.disconnect(); } catch (e) {}
      }, duration * 1000 + 300);
    } catch (e) {
      console.error("Error striking gong:", e);
    }
  }

  /**
   * Strike Cathedral Church Bell
   * Five historic campanological partials: Hum, Strike, Tierce, Quint, Nominal
   */
  public strikeChurchBell(note: "C5" | "432" | "A4" = "C5", velocity = 0.85) {
    this.init();
    if (!this.ctx || !this.bellPanner) return;

    try {
      const now = this.ctx.currentTime;
      const duration = 10.0;
      const f0 = note === "432" ? 432 : note === "A4" ? 440 : 523.25;
      const clampedVel = Math.max(0.05, Math.min(1.0, velocity));

      const bellGain = this.ctx.createGain();
      bellGain.gain.setValueAtTime(0.0001, now);
      bellGain.gain.linearRampToValueAtTime(0.25 * clampedVel, now + 0.005);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      bellGain.connect(this.bellPanner);

      // Campanological harmonic structure
      const partials = [
        { freq: f0 * 0.5, gain: 0.85, decay: 1.0 },   // Hum note (octave below)
        { freq: f0, gain: 1.0, decay: 0.8 },          // Strike note
        { freq: f0 * 1.189, gain: 0.6, decay: 0.6 },  // Tierce (minor 3rd)
        { freq: f0 * 1.498, gain: 0.5, decay: 0.5 },  // Quint (perfect 5th)
        { freq: f0 * 2.0, gain: 0.4, decay: 0.35 },   // Nominal (octave above)
        { freq: f0 * 3.0, gain: 0.2, decay: 0.2 },    // Supernominal
      ];

      partials.forEach(p => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const pGain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(p.freq, now);

        pGain.gain.setValueAtTime(p.gain, now);
        pGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * p.decay);

        osc.connect(pGain);
        pGain.connect(bellGain);

        osc.start(now);
        osc.stop(now + duration * p.decay + 0.1);
      });

      // Clapper strike transient
      const click = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      click.type = "square";
      click.frequency.setValueAtTime(1800, now);
      click.frequency.exponentialRampToValueAtTime(300, now + 0.02);

      clickGain.gain.setValueAtTime(0.12, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

      click.connect(clickGain);
      clickGain.connect(bellGain);

      click.start(now);
      click.stop(now + 0.03);

      setTimeout(() => {
        try { bellGain.disconnect(); } catch (e) {}
      }, duration * 1000 + 200);
    } catch (e) {
      console.error("Error striking church bell:", e);
    }
  }

  /**
   * Somatic Zen Clock Ticking
   * Alternating wooden tick-tock pacing at 48 BPM (zen), 60 BPM (calm), or 72 BPM (focus)
   */
  public setClockTicking(enabled: boolean, bpm = 60, volume = 0.45) {
    this.init();
    this.isClockTicking = enabled;
    this.clockBpm = Math.max(30, Math.min(140, bpm));
    this.clockVolume = Math.max(0.0, Math.min(1.0, volume));

    if (this.clockInterval) {
      clearInterval(this.clockInterval);
      this.clockInterval = null;
    }

    if (!enabled || !this.ctx || !this.clockPanner) return;

    const intervalMs = (60 / this.clockBpm) * 1000;

    const playTickOrTock = () => {
      if (!this.ctx || !this.isClockTicking || !this.clockPanner) return;
      const now = this.ctx.currentTime;
      this.clockTickToggle = !this.clockTickToggle;
      const isTick = this.clockTickToggle;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = "sine";
      filter.type = "bandpass";

      if (isTick) {
        // High Tick (1400 Hz snap)
        osc.frequency.setValueAtTime(1550, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.02);
        filter.frequency.setValueAtTime(1400, now);
        filter.Q.setValueAtTime(2.2, now);
        gain.gain.setValueAtTime(0.18 * this.clockVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
      } else {
        // Low Tock (850 Hz body hollow)
        osc.frequency.setValueAtTime(820, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.03);
        filter.frequency.setValueAtTime(750, now);
        filter.Q.setValueAtTime(1.8, now);
        gain.gain.setValueAtTime(0.15 * this.clockVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      }

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.clockPanner);

      osc.start(now);
      osc.stop(now + 0.04);
    };

    playTickOrTock();
    this.clockInterval = setInterval(playTickOrTock, intervalMs);
  }

  public isClockTickingActive(): boolean {
    return this.isClockTicking;
  }

  public getClockBpm(): number {
    return this.clockBpm;
  }

  /**
   * Procedural Rolling Thunder (Deep Organic Weather Expansion)
   */
  public triggerRollingThunder(intensity = 0.8) {
    this.init();
    if (!this.ctx || !this.thunderPanner) return;

    try {
      const now = this.ctx.currentTime;
      const duration = 5.5;
      const v = Math.max(0.1, Math.min(1.0, intensity));

      const thunderGain = this.ctx.createGain();
      thunderGain.gain.setValueAtTime(0.0001, now);
      thunderGain.gain.linearRampToValueAtTime(0.35 * v, now + 0.4); // slow wave swell
      thunderGain.gain.exponentialRampToValueAtTime(0.08 * v, now + 2.0);
      thunderGain.gain.linearRampToValueAtTime(0.18 * v, now + 2.6); // rolling echo wave
      thunderGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      thunderGain.connect(this.thunderPanner);

      const noise = this.createNoiseBuffer(3.0);
      const src = this.ctx.createBufferSource();
      src.buffer = noise;
      src.loop = true;

      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.setValueAtTime(110, now);
      lowpass.Q.setValueAtTime(3.5, now); // resonant boom

      src.connect(lowpass);
      lowpass.connect(thunderGain);

      src.start(now);
      src.stop(now + duration + 0.1);

      setTimeout(() => {
        try { thunderGain.disconnect(); } catch (e) {}
      }, duration * 1000 + 200);
    } catch (e) {
      console.error("Error triggering rolling thunder:", e);
    }
  }

  // =========================================================================
  // CHROME SPATIAL AUDIO & 3D HEAD TRACKING ENGINE
  // =========================================================================

  /**
   * Update Listener 3D Head Orientation in Chrome
   * Translates yaw (0-360) and pitch (-90 to +90) into Web Audio AudioListener forward & up vectors
   */
  public setHeadOrientation(yawDeg: number, pitchDeg: number, rollDeg = 0) {
    this.init();
    if (!this.ctx) return;

    this.currentHeadYaw = yawDeg;
    this.currentHeadPitch = pitchDeg;
    this.currentHeadRoll = rollDeg;

    const yawRad = (yawDeg * Math.PI) / 180;
    const pitchRad = (pitchDeg * Math.PI) / 180;

    // Calculate forward orientation unit vector
    const fx = Math.sin(yawRad) * Math.cos(pitchRad);
    const fy = Math.sin(pitchRad);
    const fz = -Math.cos(yawRad) * Math.cos(pitchRad);

    const ux = 0;
    const uy = 1;
    const uz = 0;

    const now = this.ctx.currentTime;
    const listener = this.ctx.listener;

    if (listener.forwardX && typeof listener.forwardX.setValueAtTime === "function") {
      listener.forwardX.setTargetAtTime(fx, now, 0.05);
      listener.forwardY.setTargetAtTime(fy, now, 0.05);
      listener.forwardZ.setTargetAtTime(fz, now, 0.05);
      listener.upX.setTargetAtTime(ux, now, 0.05);
      listener.upY.setTargetAtTime(uy, now, 0.05);
      listener.upZ.setTargetAtTime(uz, now, 0.05);
    } else if (typeof (listener as any).setOrientation === "function") {
      (listener as any).setOrientation(fx, fy, fz, ux, uy, uz);
    }
  }

  public getHeadOrientation(): { yaw: number; pitch: number; roll: number } {
    return {
      yaw: this.currentHeadYaw,
      pitch: this.currentHeadPitch,
      roll: this.currentHeadRoll,
    };
  }

  /**
   * Initialize Chrome Device Orientation Gyroscope Tracking
   * Fully compatible with Google Chrome on Desktop (with gyro), Chrome Android, and mobile Web Audio
   */
  public setupDeviceOrientation(onOrientationChange?: (yaw: number, pitch: number, roll: number) => void): boolean {
    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
      return false;
    }

    try {
      this.removeDeviceOrientation();

      this.orientationListener = (event: DeviceOrientationEvent) => {
        const yaw = event.alpha ?? 0;   // 0-360 compass heading
        const pitch = event.beta ?? 0;  // -180 to 180 tilt front-to-back
        const roll = event.gamma ?? 0;  // -90 to 90 tilt left-to-right

        // Clamped pitch for comfortable natural listener elevation (-45 to 45 deg)
        const clampedPitch = Math.max(-45, Math.min(45, pitch));

        this.setHeadOrientation(yaw, clampedPitch, roll);
        if (onOrientationChange) {
          onOrientationChange(yaw, clampedPitch, roll);
        }
      };

      // Handle iOS 13+ permission request if needed
      if (typeof (DeviceOrientationEvent as any).requestPermission === "function") {
        (DeviceOrientationEvent as any).requestPermission()
          .then((perm: string) => {
            if (perm === "granted" && this.orientationListener) {
              window.addEventListener("deviceorientation", this.orientationListener, true);
              this.isHeadTrackingActive = true;
            }
          })
          .catch(() => {});
      } else {
        window.addEventListener("deviceorientation", this.orientationListener, true);
        this.isHeadTrackingActive = true;
      }

      return true;
    } catch (e) {
      console.warn("Device orientation not accessible:", e);
      return false;
    }
  }

  public removeDeviceOrientation() {
    if (this.orientationListener && typeof window !== "undefined") {
      window.removeEventListener("deviceorientation", this.orientationListener, true);
      this.orientationListener = null;
    }
    this.isHeadTrackingActive = false;
  }

  public isHeadTrackingActiveState(): boolean {
    return this.isHeadTrackingActive;
  }

  /**
   * Reposition 3D Acoustic Instrument in Virtual Space
   */
  public setInstrumentPosition(instrument: "bowl" | "gong" | "bell" | "clock" | "thunder", x: number, y: number, z: number) {
    this.init();
    this.instrumentPositions[instrument] = { x, y, z };
    
    let targetPanner: PannerNode | null = null;
    if (instrument === "bowl") targetPanner = this.bowlPanner;
    else if (instrument === "gong") targetPanner = this.gongPanner;
    else if (instrument === "bell") targetPanner = this.bellPanner;
    else if (instrument === "clock") targetPanner = this.clockPanner;
    else if (instrument === "thunder") targetPanner = this.thunderPanner;

    if (targetPanner && this.ctx) {
      const now = this.ctx.currentTime;
      if (targetPanner.positionX && typeof targetPanner.positionX.setValueAtTime === "function") {
        targetPanner.positionX.setTargetAtTime(x, now, 0.05);
        targetPanner.positionY.setTargetAtTime(y, now, 0.05);
        targetPanner.positionZ.setTargetAtTime(z, now, 0.05);
      } else if (typeof targetPanner.setPosition === "function") {
        targetPanner.setPosition(x, y, z);
      }
    }
  }

  public getInstrumentPositions(): Record<string, { x: number; y: number; z: number }> {
    return { ...this.instrumentPositions };
  }

  // =========================================================================
  // SOMATIC LANTERN DRIFT: SMART LO-FI DUCKING & SPATIAL VOICE WHISPER BUS
  // =========================================================================

  /**
   * Smoothly duck active Lo-Fi music by 35% (0.65 multiplier) via setTargetAtTime
   */
  public duckLofiForVoice(duckMultiplier = 0.65) {
    this.init();
    this.isVoiceDucked = true;
    if (!this.ctx || !this.lofiMasterGain || !this.isLofiPlaying) return;
    const now = this.ctx.currentTime;
    this.lofiMasterGain.gain.cancelScheduledValues(now);
    this.lofiMasterGain.gain.setTargetAtTime(duckMultiplier, now, 0.2);
  }

  /**
   * Smoothly restore active Lo-Fi volume back to full level after whisper completes
   */
  public restoreLofiAfterVoice() {
    this.isVoiceDucked = false;
    if (!this.ctx || !this.lofiMasterGain || !this.isLofiPlaying) return;
    const now = this.ctx.currentTime;
    this.lofiMasterGain.gain.cancelScheduledValues(now);
    this.lofiMasterGain.gain.setTargetAtTime(1.0, now, 0.45);
  }

  public stopLanternWhisper() {
    if (this.voiceRestoreTimer) {
      clearTimeout(this.voiceRestoreTimer);
      this.voiceRestoreTimer = null;
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }

    if (this.ctx && this.activeVoiceGain) {
      try {
        const now = this.ctx.currentTime;
        this.activeVoiceGain.gain.cancelScheduledValues(now);
        this.activeVoiceGain.gain.setTargetAtTime(0.0001, now, 0.06);
      } catch (e) {}
    }

    if (this.activeVoiceSource) {
      const src = this.activeVoiceSource;
      this.activeVoiceSource = null;
      setTimeout(() => {
        try {
          src.stop();
          src.disconnect();
        } catch (e) {}
      }, 150);
    }

    this.restoreLofiAfterVoice();
  }

  /**
   * Soft nocturnal chime when releasing a lantern (used in Silent Chime mode & release tactile feedback)
   */
  public playLanternReleaseChime() {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    try {
      const now = this.ctx.currentTime;
      const notes = [528, 660, 792];

      notes.forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const startAt = now + idx * 0.14;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startAt);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.004, startAt + 1.8);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1900, startAt);

        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.linearRampToValueAtTime(0.055 - idx * 0.01, startAt + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 2.4);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(startAt);
        osc.stop(startAt + 2.5);
      });
    } catch (e) {}
  }

  /**
   * Decode Gemini TTS WAV base64, duck Lo-Fi by 35%, route spoken whisper through soft spatial reverb, and restore cleanly
   */
  public async playLanternWhisperAudio(
    base64Audio: string,
    onEnd?: () => void
  ): Promise<void> {
    this.init();
    if (!this.ctx) {
      onEnd?.();
      return;
    }

    if (this.ctx.state === "suspended") {
      await this.ctx.resume().catch(() => {});
    }

    this.stopLanternWhisper();
    this.duckLofiForVoice(0.65);

    try {
      const binaryString = atob(base64Audio);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const audioBuffer = await this.ctx.decodeAudioData(bytes.buffer.slice(0));
      const now = this.ctx.currentTime;

      const source = this.ctx.createBufferSource();
      source.buffer = audioBuffer;

      const voiceBus = this.ctx.createGain();
      const targetVoiceLevel = Math.max(0.55, Math.min(1.1, this.masterVolumeNorm * 1.15));
      voiceBus.gain.setValueAtTime(0.0001, now);
      voiceBus.gain.setTargetAtTime(targetVoiceLevel, now, 0.05);
      voiceBus.connect(this.ctx.destination);

      // Dry intimacy path
      const dryGain = this.ctx.createGain();
      dryGain.gain.setValueAtTime(0.92, now);
      source.connect(dryGain);
      dryGain.connect(voiceBus);

      // Soft lake-reflection spatial stereo delay / reverb bloom
      const delayLeft = this.ctx.createDelay(1.0);
      delayLeft.delayTime.setValueAtTime(0.14, now);
      const delayRight = this.ctx.createDelay(1.0);
      delayRight.delayTime.setValueAtTime(0.22, now);

      const reverbFilter = this.ctx.createBiquadFilter();
      reverbFilter.type = "lowpass";
      reverbFilter.frequency.setValueAtTime(2100, now);

      const feedback = this.ctx.createGain();
      feedback.gain.setValueAtTime(0.24, now);

      const wetGain = this.ctx.createGain();
      wetGain.gain.setValueAtTime(0.26, now);

      source.connect(delayLeft);
      delayLeft.connect(delayRight);
      delayRight.connect(reverbFilter);
      reverbFilter.connect(feedback);
      feedback.connect(delayLeft);
      reverbFilter.connect(wetGain);
      wetGain.connect(voiceBus);

      this.activeVoiceSource = source;
      this.activeVoiceGain = voiceBus;

      let cleaned = false;
      const finalize = () => {
        if (cleaned) return;
        cleaned = true;
        if (this.voiceRestoreTimer) {
          clearTimeout(this.voiceRestoreTimer);
          this.voiceRestoreTimer = null;
        }
        if (this.activeVoiceSource === source) {
          this.activeVoiceSource = null;
        }
        this.restoreLofiAfterVoice();
        setTimeout(() => {
          try {
            voiceBus.disconnect();
          } catch (e) {}
        }, 650);
        onEnd?.();
      };

      source.onended = finalize;
      source.start(now);

      const safetyMs = Math.ceil((audioBuffer.duration + 0.9) * 1000);
      this.voiceRestoreTimer = setTimeout(finalize, safetyMs);
    } catch (err) {
      console.warn("Failed to decode/play whisper WAV:", err);
      this.restoreLofiAfterVoice();
      onEnd?.();
    }
  }

  /**
   * Browser SpeechSynthesis fallback when offline / API unavailable, keeping 35% Lo-Fi ducking
   */
  public playBrowserWhisperFallback(
    text: string,
    persona: "deep" | "sweet" | "cute",
    onEnd?: () => void
  ) {
    this.stopLanternWhisper();
    this.duckLofiForVoice(0.65);

    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      typeof SpeechSynthesisUtterance === "undefined"
    ) {
      this.playLanternReleaseChime();
      this.voiceRestoreTimer = setTimeout(() => {
        this.restoreLofiAfterVoice();
        onEnd?.();
      }, 2400);
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.volume = Math.max(0.35, Math.min(0.85, this.masterVolumeNorm));
      if (persona === "deep") {
        utterance.pitch = 0.78;
        utterance.rate = 0.82;
      } else if (persona === "cute") {
        utterance.pitch = 1.18;
        utterance.rate = 0.88;
      } else {
        utterance.pitch = 1.04;
        utterance.rate = 0.85;
      }

      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        if (this.voiceRestoreTimer) {
          clearTimeout(this.voiceRestoreTimer);
          this.voiceRestoreTimer = null;
        }
        this.restoreLofiAfterVoice();
        onEnd?.();
      };

      utterance.onend = done;
      utterance.onerror = done;
      this.voiceRestoreTimer = setTimeout(done, 7000);
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      this.restoreLofiAfterVoice();
      onEnd?.();
    }
  }

  /**
   * Zero-Gravity Harmonic Orbit: Soft pentatonic crystal bell chime tuned to 432Hz or 528Hz
   */
  public playHarmonicOrbitChime(
    tuningHz: 432 | 528 = 432,
    noteIndex: number = 0,
    intensity: number = 0.6
  ) {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    try {
      const now = this.ctx.currentTime;
      // Just-intonation pentatonic ratios anchored to tuningHz (432Hz / 528Hz)
      const ratios = [0.5, 0.75, 1.0, 1.125, 1.25, 1.5, 1.667, 2.0];
      const safeIdx = Math.abs(Math.floor(noteIndex)) % ratios.length;
      const baseFreq = tuningHz * ratios[safeIdx];

      const vol = Math.max(0.015, Math.min(0.085, 0.055 * intensity));

      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      const overtoneGain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq, now);

      overtone.type = "sine";
      overtone.frequency.setValueAtTime(baseFreq * 2.0, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(3200, baseFreq * 3.5), now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.025);
      gain.gain.setTargetAtTime(0.0001, now + 0.06, 0.42);

      overtoneGain.gain.setValueAtTime(0.0001, now);
      overtoneGain.gain.linearRampToValueAtTime(vol * 0.25, now + 0.018);
      overtoneGain.gain.setTargetAtTime(0.0001, now + 0.04, 0.22);

      osc.connect(filter);
      overtone.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.onended = () => {
        try {
          osc.disconnect();
          overtone.disconnect();
          overtoneGain.disconnect();
          filter.disconnect();
          gain.disconnect();
        } catch (e) {}
      };

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 2.2);
      overtone.stop(now + 1.4);
    } catch (e) {}
  }

  /**
   * Grand Aquascape Sanctuary: Gentle water-droplet chime isolated from Lo-Fi decks
   */
  public playAquariumDroplet(pitchScale = 1.0) {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const baseFreq = 580 * Math.max(0.75, Math.min(1.35, pitchScale));

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.48, now + 0.085);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.onended = () => {
        try {
          osc.disconnect();
          gain.disconnect();
        } catch (e) {}
      };

      osc.start(now);
      osc.stop(now + 0.26);
    } catch (e) {}
  }

  /**
   * Nature Heals Open Garden Window: Soft, airy songbird chirp strictly isolated from Lo-Fi decks
   */
  public playGardenBirdChirp(variant: number = 0) {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const baseHz = 1850 + (Math.abs(variant) % 5) * 190;
      const syllables = variant % 2 === 0 ? [0, 0.11] : [0, 0.095, 0.2];

      syllables.forEach((offset, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const startAt = now + offset;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        const pitch = baseHz * (idx === 1 ? 1.18 : idx === 2 ? 1.32 : 1.0);
        osc.type = "sine";
        osc.frequency.setValueAtTime(pitch * 0.92, startAt);
        osc.frequency.exponentialRampToValueAtTime(pitch * 1.14, startAt + 0.045);
        osc.frequency.exponentialRampToValueAtTime(pitch * 0.98, startAt + 0.09);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(3800, startAt);

        const peak = 0.026 - idx * 0.004;
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.linearRampToValueAtTime(peak, startAt + 0.014);
        gain.gain.setTargetAtTime(0.0001, startAt + 0.032, 0.028);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.onended = () => {
          try {
            osc.disconnect();
            filter.disconnect();
            gain.disconnect();
          } catch (e) {}
        };

        osc.start(startAt);
        osc.stop(startAt + 0.16);
      });
    } catch (e) {}
  }

  /**
   * Nature Heals Open Garden Window: Warm hanging brass wind-bell chime (furin) isolated from Lo-Fi decks
   */
  public playBrassWindBell() {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const partials = [
        { freq: 1046.5, amp: 0.048, tau: 0.42 },
        { freq: 1568.0, amp: 0.024, tau: 0.28 },
        { freq: 2349.3, amp: 0.014, tau: 0.18 },
      ];

      partials.forEach((p) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(p.freq, now);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(3400, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(p.amp, now + 0.01);
        gain.gain.setTargetAtTime(0.0001, now + 0.03, p.tau);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.onended = () => {
          try {
            osc.disconnect();
            filter.disconnect();
            gain.disconnect();
          } catch (e) {}
        };

        osc.start(now);
        osc.stop(now + 1.85);
      });
    } catch (e) {}
  }

  /**
   * Nature Heals Open Garden Window: Soft paper page-turn rustle for Morning open book
   */
  public playPaperPageFlip() {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.16);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        const env = Math.sin((i / length) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.35;
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buffer;

      const bandpass = this.ctx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.frequency.setValueAtTime(1600, now);
      bandpass.frequency.exponentialRampToValueAtTime(2600, now + 0.12);
      bandpass.Q.setValueAtTime(1.4, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.035, now + 0.03);
      gain.gain.setTargetAtTime(0.0001, now + 0.06, 0.035);

      src.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(this.masterGain);

      src.onended = () => {
        try {
          src.disconnect();
          bandpass.disconnect();
          gain.disconnect();
        } catch (e) {}
      };

      src.start(now);
      src.stop(now + 0.18);
    } catch (e) {}
  }

  /**
   * Nature Heals Open Garden Window: Delicate iced-coffee ice-cube clink for Sunset sill cup
   */
  public playIceCubeClink() {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const hits = [
        { offset: 0, freq: 2480 },
        { offset: 0.065, freq: 2940 },
      ];
      hits.forEach((h) => {
        if (!this.ctx || !this.masterGain) return;
        const startAt = now + h.offset;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(h.freq, startAt);
        osc.frequency.exponentialRampToValueAtTime(h.freq * 0.96, startAt + 0.12);

        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.linearRampToValueAtTime(0.026, startAt + 0.006);
        gain.gain.setTargetAtTime(0.0001, startAt + 0.015, 0.035);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.onended = () => {
          try {
            osc.disconnect();
            gain.disconnect();
          } catch (e) {}
        };

        osc.start(startAt);
        osc.stop(startAt + 0.18);
      });
    } catch (e) {}
  }

  public cleanup() {
    clearInterval(this.lofiInterval);
    clearInterval(this.crackleInterval);
    clearInterval(this.typeInterval);
    clearInterval(this.deskTypeInterval);
    clearInterval(this.vintageOldiesInterval);
    clearInterval(this.hummingInterval);
    clearInterval(this.cricketInterval);
    clearInterval(this.trainInterval);
    clearInterval(this.groupLaughterInterval);
    clearInterval(this.cricketChorusInterval);
    clearInterval(this.monsoonFrogInterval);
    if (this.clockInterval) {
      clearInterval(this.clockInterval);
      this.clockInterval = null;
    }
    this.stopLanternWhisper();
    this.stopSingingBowlRim();
    this.removeDeviceOrientation();

    Object.values(this.activeSources).forEach((src) => {
      try {
        src.stop();
      } catch (e) {}
    });

    if (this.ctx) {
      this.ctx.close();
    }
    
    this.ctx = null;
    this.isInitialized = false;
  }
}

export const soundEngine = new ChillSoundEngine();
export default soundEngine;
