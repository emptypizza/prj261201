// These notification notes and ambient loops are synthesized for the fictional city.
type Cue = "start" | "alert" | "blackout" | "radio" | "step" | "finish";
type Ambience = "street" | "shelter" | "outage";
export class GameAudio {
  enabled = true;
  private ctx?: AudioContext;
  private ambienceGain?: GainNode;
  private ventilation?: BiquadFilterNode;
  private hum?: OscillatorNode;

  constructor() {
    try {
      this.enabled = localStorage.getItem("after-siren.sound") !== "off";
    } catch {
      /* session default */
    }
  }

  wake() {
    if (!this.enabled) return;
    try {
      this.ctx ??= new AudioContext();
      const ctx = this.ctx;
      void ctx.resume().catch(() => {});
      if (this.ambienceGain) return;

      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      this.ambienceGain = master;

      const hum = ctx.createOscillator(),
        humLevel = ctx.createGain();
      hum.frequency.value = 72;
      humLevel.gain.value = 0.25;
      hum.connect(humLevel).connect(master);
      hum.start();
      this.hum = hum;

      const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++)
        samples[i] = Math.random() * 2 - 1;
      const air = ctx.createBufferSource();
      air.buffer = buffer;
      air.loop = true;
      this.ventilation = ctx.createBiquadFilter();
      this.ventilation.type = "lowpass";
      this.ventilation.frequency.value = 720;
      air.connect(this.ventilation).connect(master);
      air.start();
    } catch {
      /* Captions and controls work without Web Audio. */
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    try {
      localStorage.setItem("after-siren.sound", this.enabled ? "on" : "off");
    } catch {
      /* session only */
    }
    if (this.enabled) this.wake();
    else if (this.ctx) void this.ctx.suspend().catch(() => {});
  }

  texture(active: boolean, space: Ambience) {
    if (!this.ambienceGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    const profile = {
      street: { level: 0.045, cutoff: 1100, hum: 72 },
      shelter: { level: 0.052, cutoff: 450, hum: 59 },
      outage: { level: 0.022, cutoff: 260, hum: 48 },
    }[space];
    this.ambienceGain.gain.setTargetAtTime(
      active ? profile.level : 0,
      now,
      0.35,
    );
    this.hum?.frequency.setTargetAtTime(profile.hum, now, 0.4);
    this.ventilation?.frequency.setTargetAtTime(profile.cutoff, now, 0.4);
  }

  cue(name: Cue) {
    this.wake();
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx;
    const notes: Record<Cue, number[]> = {
      start: [246, 330],
      alert: [330, 277, 392],
      blackout: [128, 82],
      radio: [207, 293, 233],
      step: [226],
      finish: [247, 294, 370],
    };
    for (const [i, f] of notes[name].entries()) {
      const t = ctx.currentTime + i * 0.18;
      const osc = ctx.createOscillator(),
        gain = ctx.createGain();
      osc.type = name === "blackout" || name === "radio" ? "triangle" : "sine";
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.065, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.21);
    }
  }
}
