// Locally synthesized bicycle, wind and road sounds. No external streams.
export function sound(button) {
  let ctx,
    master,
    wind,
    road,
    engine,
    motor,
    phase = 0,
    enabled = true,
    last = -2;
  const gain = (level, out) => {
    const g = ctx.createGain();
    g.gain.value = level;
    g.connect(out);
    return g;
  };
  function start() {
    if (!enabled) return;
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      return;
    }
    ctx = new AudioContext();
    master = gain(0.44, ctx.destination);
    const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
      data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    function noise(freq) {
      const s = ctx.createBufferSource(),
        f = ctx.createBiquadFilter(),
        g = gain(0, master);
      s.buffer = buf;
      s.loop = true;
      f.type = "bandpass";
      f.frequency.value = freq;
      f.Q.value = 0.7;
      s.connect(f).connect(g);
      s.start();
      return g;
    }
    wind = noise(490);
    road = noise(2350);
    engine = gain(0, master);
    motor = ctx.createOscillator();
    motor.type = "triangle";
    motor.frequency.value = 67;
    motor.connect(engine);
    motor.start();
  }
  function note(hz, duration, volume, delay = 0) {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime + delay,
      o = ctx.createOscillator(),
      g = gain(0, master);
    o.frequency.value = hz;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    o.connect(g);
    o.start(t);
    o.stop(t + duration);
  }
  function bell() {
    start();
    for (const t of [0, 0.15]) {
      note(1450, 0.76, 0.19, t);
      note(2210, 0.5, 0.09, t);
    }
  }
  document.getElementById("bell").onclick=bell;
  button.onclick = () => {
    enabled = !enabled;
    button.textContent = enabled ? "Sound on" : "Muted";
    button.setAttribute("aria-pressed", String(enabled));
    if (!enabled) ctx?.suspend();
    else bell();
  };
  window.addEventListener("pointerdown", start);
  window.addEventListener("keydown", (e) => {
    start();
    if (e.code === "KeyB" && !e.repeat) bell();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) ctx?.suspend();
    else if (ctx && enabled) ctx.resume();
  });
  return (speed, dt, proximity, impact, braking) => {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime,
      s = Math.abs(speed);
    wind.gain.setTargetAtTime(0.003 + s * 0.013, t, 0.15);
    road.gain.setTargetAtTime(
      Math.min(0.09, s * 0.005) + (braking && s > 2 ? 0.12 : 0),
      t,
      0.08,
    );
    engine.gain.setTargetAtTime(0.063 * proximity, t, 0.18);
    motor.frequency.setTargetAtTime(48 + 32 * proximity, t, 0.2);
    phase += dt * s * 1.8;
    if (phase >= 1) {
      phase %= 1;
      note(670, 0.022, 0.024);
    }
    if (impact && t - last > 0.5) {
      last = t;
      note(94, 0.26, 0.36);
      note(155, 0.11, 0.22);
    }
  };
}
