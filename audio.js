// Street sound. Engines, horns, voices of a crowd and birds are short licensed
// recordings (see CREDITS.md); bell, wind, steps, shouts, crickets and crashes
// are synthesized here.
import { TIPPER } from "./street.js";

// Tune of the waste tippers, in hertz, eight steps to a bar. 0 rests.
const JINGLE = [523, 523, 587, 659, 0, 659, 587, 523, 587, 587, 659, 784, 0, 659, 587, 0, 880, 784, 659, 784, 0, 659, 587, 523, 587, 659, 587, 523, 523, 0, 0, 0];
const FILES = ["crowd", "motorbike", "scooter", "sparrows", "koel", "horn", "beep"], ENGINES = 4;

// Devanagari for Hindi voices, Roman Hindi for English-only devices.
const LINES = [
  ["भिया, कैसे हो यार?", "Bhiya, kaise ho yaar?"],
  ["और भिया, क्या सीन है?", "Aur bhiya, kya scene hai?"],
  ["कहाँ जा रिये हो भिया?", "Kahaan ja riye ho bhiya?"],
  ["अपन तो छप्पन जा रिये हैं।", "Apan toh Chhappan ja riye hain."],
  ["भिया, पोहे में सेव ज़्यादा डालना!", "Bhiya, pohe mein sev zyada daalna!"],
  ["अरे ओ भिया, सुनो तो!", "Arre o bhiya, suno toh!"],
  ["काय को टेंशन ले रिया है?", "Kaay ko tension le riya hai?"],
  ["अरे, ये तो भोत भयंकर है!", "Arre, yeh toh bhot bhayankar hai!"],
  ["भिया, एक कट चाय लगाना!", "Bhiya, ek cut chai lagaana!"],
  ["चलो यार, सराफ़ा चलते हैं।", "Chalo yaar, Sarafa chalte hain."],
  ["हाँ नी तो, और क्या!", "Haan ni toh, aur kya!"],
  ["बड़े, कहाँ गायब हो आजकल?", "Bade, kahaan gayab ho aajkal?"],
];

// SpeechSynthesisVoice has no standard gender field. Prefer named voices
// and keep anonymous device voices separate when there are at least two.
function voiceRole(voice) {
  const name = (voice.name || "").replace(/Neural\b/gi, "");
  if (/\b(male|madhur|hemant|ravi|prabhat|rishi|david|mark|james|alex|daniel|fred|aaron|guy|ryan)\b/i.test(name)) return "male";
  if (/\b(female|swara|kalpana|heera|lekha|veena|neerja|zira|samantha|susan|karen|jenny|aria)\b/i.test(name)) return "female";
}

function chooseVoice(voices, role, id) {
  const pools = [/^hi([-_]|$)/i, /^en[-_]IN$/i, /^en([-_]|$)/i].map(re => voices.filter(v => re.test(v.lang)));
  for (const pool of pools) {
    const matches = pool.filter(v => voiceRole(v) === role);
    if (matches.length) return matches[Math.abs(id) % matches.length];
  }
  for (const pool of pools) {
    const unknown = pool.filter(v => !voiceRole(v));
    if (unknown.length) return unknown[role === "female" && unknown.length > 1 ? 1 : 0];
  }
  return pools.find(pool => pool.length)?.[0];
}

function streetTalk(caption) {
  const synth = window.speechSynthesis;
  let due = 3, active, lastSpeaker, lastLine, nextRole = "male", bag = [];
  function stop() {
    if (!active) return;
    active = null;
    synth.cancel();
  }
  function update(t, actors, me, far) {
    if (document.hidden) return;
    if (active) {
      if (t > active.until || !actors.some(o => o.model === active.model && o.deck === me.deck && far(o) < 36)) stop();
      return;
    }
    if (t < due) return;
    due = t + 1;
    if (synth?.speaking || synth?.pending) return;
    const nearby = actors.filter(o => o.walk && o.deck === me.deck && far(o) < 16);
    if (!nearby.length) return;
    const preferred = nearby.filter(o => o.voiceRole === nextRole);
    const others = nearby.filter(o => o.model !== lastSpeaker);
    const pick = list => list[Math.floor(Math.random() * list.length)];
    const speaker = pick(preferred.length ? preferred : others.length ? others : nearby);
    const role = speaker.voiceRole || nextRole;
    nextRole = role === "male" ? "female" : "male";
    lastSpeaker = speaker.model;
    due = t + 12 + Math.random() * 14;
    if (!bag.length) bag = LINES.slice();
    const line = pick(bag.filter(l => l !== lastLine));
    bag.splice(bag.indexOf(line), 1);
    lastLine = line;
    if (!synth || !window.SpeechSynthesisUtterance) return caption(line[1]);
    const voice = chooseVoice(synth.getVoices(), role, speaker.id);
    const hindi = !voice || /^hi/i.test(voice.lang);
    if (!voice || !hindi) caption(line[1]);
    // Some mobile engines expose no voice list but can still resolve hi-IN.
    const speech = new SpeechSynthesisUtterance(line[hindi ? 0 : 1]);
    if (voice) speech.voice = voice;
    if (!voice || voiceRole(voice) !== role) speech.pitch = role === "male" ? 0.74 : 1.12;
    speech.lang = speech.voice?.lang || "hi-IN";
    speech.volume = 0.65 / (1 + (far(speaker) / 11) ** 2);
    speech.rate = 1.04;
    active = { speech, model: speaker.model, until: t + 6 };
    speech.onend = speech.onerror = event => {
      if (active?.speech !== speech) return;
      active = null;
      if (event.type === "error" && voice && hindi) caption(line[1]);
    };
    try {
      synth.speak(speech);
    } catch {
      active = null;
      if (voice && hindi) caption(line[1]);
    }
  }
  return { update, stop };
}

export function sound(button, caption) {
  const talk = streetTalk(caption);
  let ctx, master, wind, road, patter, pour, crowd, sparrows, crickets, hiss, own = null, mine = null, engines = [], clips = {}, phase = 0, enabled = true,
    last = -2, nextHonk = 4, nextKoel = 6, nextTune = 0, tuneAt = 0, stepped = 0;
  const gain = (level, out) => {
    const g = ctx.createGain();
    g.gain.value = level;
    g.connect(out);
    return g;
  };
  function source(buffer, out, rate = 1, loop = false) {
    const s = ctx.createBufferSource();
    s.buffer = buffer;
    s.loop = loop;
    s.playbackRate.value = rate;
    s.connect(out);
    return s;
  }
  // Recorded loops repeat exactly between these two points.
  function repeat(name, out) {
    const s = source(clips[name], out, 1, true);
    s.loopStart = 0.1;
    s.loopEnd = clips[name].duration > 0.4 ? 0.1 + Math.round(clips[name].duration - 0.4) : 0;
    s.start(0, 0.1 + Math.random());
    return s;
  }
  function start() {
    if (!enabled) return;
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      return;
    }
    ctx = new AudioContext();
    master = gain(0.5, ctx.destination);
    hiss = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = (freq) => {
      const f = ctx.createBiquadFilter(), g = gain(0, master);
      f.type = "bandpass";
      f.frequency.value = freq;
      f.Q.value = 0.7;
      source(hiss, f, 1, true).start();
      f.connect(g);
      return g;
    };
    wind = noise(490);
    patter = noise(5400);
    pour = noise(1100);
    road = noise(2350);
    // Crickets: three quick chirps every second.
    const chirp = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), c = chirp.getChannelData(0);
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < ctx.sampleRate * 0.03; i++)
        c[Math.floor(ctx.sampleRate * (0.1 + k * 0.055)) + i] = Math.sin((i / ctx.sampleRate) * 6.283 * 4350) * Math.sin((i / (ctx.sampleRate * 0.03)) * Math.PI);
    crickets = gain(0, master);
    source(chirp, crickets, 1, true).start();
    source(chirp, gain(0.5, crickets), 0.93, true).start(0, 0.4);
    Promise.all(FILES.map(async (name) => {
      const res = await fetch("assets/sounds/" + name + ".mp3");
      if (res.ok) clips[name] = await ctx.decodeAudioData(await res.arrayBuffer());
    })).then(() => {
      if (clips.crowd) repeat("crowd", (crowd = gain(0, master)));
      if (clips.sparrows) repeat("sparrows", (sparrows = gain(0, master)));
      if (clips.scooter && clips.motorbike)
        engines = Array.from({ length: ENGINES }, () => {
          const pan = ctx.createStereoPanner(), tone = ctx.createBiquadFilter(), level = gain(0, tone);
          tone.connect(pan).connect(master);
          tone.type = "lowpass";
          return { pan, tone, level, id: null };
        });
    }).catch(() => {});
  }
  function note(hz, duration, volume, delay = 0, out = master) {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = gain(0, out);
    o.frequency.value = hz;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    o.connect(g);
    o.start(t);
    o.stop(t + duration);
  }
  // A short burst of filtered noise: footsteps, wings, metal and grit.
  function burst(freq, duration, volume, delay = 0, q = 0.8, out = master) {
    const t = ctx.currentTime + delay, f = ctx.createBiquadFilter(), g = gain(0, out), s = source(hiss, f, 1);
    f.type = "bandpass";
    f.frequency.value = freq;
    f.Q.value = q;
    f.connect(g);
    g.gain.setValueAtTime(volume, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    s.start(t, Math.random() * 2, duration + 0.02);
  }
  // Where a sound comes from, for a listener facing `yaw`.
  function placed(level, x, z, me, reach) {
    const u = x - me.x, w = z - me.z, far = Math.hypot(u, w), pan = ctx.createStereoPanner();
    pan.pan.value = far > 0.5 ? (0.8 * (u * Math.cos(me.yaw) + w * Math.sin(me.yaw))) / far : 0;
    pan.connect(master);
    return gain(level / (1 + (far / reach) ** 2), pan);
  }
  // "Arre!": a buzzing voice whose two vowel resonances glide from a to e.
  function shout(out, pitch, strong) {
    const t = ctx.currentTime, o = ctx.createOscillator(), long = strong ? 0.42 : 0.28, g = gain(0, out);
    o.type = "sawtooth";
    o.frequency.setValueAtTime(pitch, t);
    o.frequency.linearRampToValueAtTime(pitch * 1.45, t + long * 0.35);
    o.frequency.linearRampToValueAtTime(pitch * 0.9, t + long);
    for (const [from, to, level] of [[760, 470, 1], [1250, 1950, 0.6], [2600, 2700, 0.2]]) {
      const f = ctx.createBiquadFilter();
      f.type = "bandpass";
      f.Q.value = 7;
      f.frequency.setValueAtTime(from, t);
      f.frequency.linearRampToValueAtTime(to, t + long * 0.7);
      o.connect(f).connect(gain(level, g));
    }
    g.gain.linearRampToValueAtTime(1, t + 0.03);
    g.gain.setValueAtTime(1, t + long * 0.6);
    g.gain.linearRampToValueAtTime(0, t + long);
    o.start(t);
    o.stop(t + long + 0.02);
  }
  function honk(e, me, level) {
    const clip = clips[e.id % 3 ? "beep" : "horn"];
    if (clip) source(clip, placed(level, e.x, e.z, me, 14), 0.9 + (e.id % 7) * 0.05).start();
  }
  function crash(strength, soft) {
    const s = Math.min(1, strength / 9);
    note(soft ? 80 : 62, 0.22 + 0.2 * s, 0.25 + 0.5 * s);
    burst(soft ? 420 : 900, 0.12 + 0.2 * s, 0.25 + 0.5 * s);
    if (soft) return;
    burst(3200, 0.1 + 0.35 * s, 0.35 * s, 0.02, 2);
    for (const [k, hz] of [523, 811, 1307, 1973].entries()) note(hz, 0.15 + 0.4 * s, 0.09 * s, 0.015 * k);
  }
  function bell() {
    start();
    // Motor vehicles have a horn instead.
    if (mine) return void (clips[mine.horn] && enabled && source(clips[mine.horn], gain(0.4, master)).start());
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
    if (!enabled) {
      talk.stop();
      ctx?.suspend();
    }
    else bell();
  };
  window.addEventListener("pointerdown", start);
  window.addEventListener("keydown", (e) => {
    start();
    if ((e.code === "KeyB" || e.code === "KeyE") && !e.repeat) bell();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      talk.stop();
      ctx?.suspend();
    }
    else if (ctx && enabled) ctx.resume();
  });
  // me: x, z, yaw, speed, walking, braking, throttle and motor, which is null on
  // the bicycle. scene: actors, events, hit (m/s),
  // soft (hit a person), wings (birds taking off), dark (0 day to 1 night).
  return (me, dt, { actors, events, hit, soft, wings, dark, rain = 0 }) => {
    mine = me.motor;
    if (!ctx || !enabled) return;
    const t = ctx.currentTime, s = me.walking ? 0 : Math.abs(me.speed), ease = (param, value, time = 0.2) => param.setTargetAtTime(value, t, time);
    ease(wind.gain, 0.003 + s * 0.011, 0.15);
    ease(road.gain, Math.min(0.09, s * 0.005) + (me.braking && s > 2 ? 0.12 : 0), 0.08);
    ease(patter.gain, 0.055 * rain, 0.6);
    ease(pour.gain, 0.05 * rain, 0.6);
    ease(crickets.gain, dark > 0.6 && rain < 0.5 ? 0.022 : 0, 1);

    // The engine under the rider, idling at a stop.
    if (engines.length && own?.clip !== mine?.clip) {
      own?.voice.stop();
      own = mine && { clip: mine.clip, level: gain(0, master) };
      if (own) own.voice = repeat(own.clip, own.level);
    }
    if (own) {
      ease(own.level.gain, me.walking ? 0 : 0.1 + Math.min(0.14, s * 0.012), 0.15);
      if (mine) ease(own.voice.playbackRate, mine.rev * (0.68 + 0.036 * s + (me.throttle ? 0.12 : 0)), 0.16);
    }

    // The nearest vehicles each keep one engine voice.
    const far = (o) => Math.hypot(o.x - me.x, o.z - me.z), riding = actors.filter((o) => !o.walk && !o.parked && far(o) < 55).sort((a, b) => far(a) - far(b)),
      near = riding.slice(0, engines.length);
    for (const e of engines) if (!near.some((o) => o.id === e.id)) e.id = null;
    for (const o of near) {
      let e = engines.find((q) => q.id === o.id);
      if (!e) {
        e = engines.find((q) => q.id === null);
        e.id = o.id;
        e.voice?.stop();
        e.voice = repeat(o.kind === "auto" || o.kind === "scooter" ? "scooter" : "motorbike", e.level);
        e.level.gain.setValueAtTime(0, t);
      }
      const d = far(o), u = (o.x - me.x) / (d || 1), w = (o.z - me.z) / (d || 1),
        away = o.dx * u * o.speed + o.dz * w * o.speed - (Math.sin(me.yaw) * u - Math.cos(me.yaw) * w) * s,
        base = { car: 0.62, auto: 0.8, scooter: 1.05, motorbike: 1 }[o.kind] || 1;
      ease(e.level.gain, (0.42 * (0.45 + 0.55 * Math.min(1, o.speed / 8))) / (1 + (d / 7) ** 2), 0.12);
      // Revs follow speed, and pitch drops as a vehicle passes.
      ease(e.voice.playbackRate, base * (0.72 + 0.045 * o.speed + (o.id % 5) * 0.03) * (1 - away / 343), 0.12);
      ease(e.tone.frequency, 700 + 9000 / (1 + d / 8));
      ease(e.pan.pan, Math.max(-0.9, Math.min(0.9, (u * Math.cos(me.yaw) + w * Math.sin(me.yaw)) * Math.min(1, d / 3))));
    }
    for (const e of engines) if (e.id === null) ease(e.level.gain, 0);

    // The waste tipper plays a short original tune as it goes round.
    const cart = actors.filter((o) => o.id === TIPPER && far(o) < 60).sort((a, b) => far(a) - far(b))[0];
    if (cart && t > nextTune) {
      const step = tuneAt++ % JINGLE.length, hz = JINGLE[step];
      nextTune = t + 0.21;
      if (hz) {
        const out = placed(0.11, cart.x, cart.z, me, 14);
        note(hz, 0.3, 0.5, 0, out);
        note(hz * 2, 0.16, 0.2, 0, out);
      }
    }

    // People talking, louder in a busy street.
    if (ctx.state === "running") talk.update(t, actors, me, far);
    const people = actors.reduce((sum, o) => sum + (o.walk ? 1 / (1 + (far(o) / 9) ** 2) : 0), 0);
    if (crowd) ease(crowd.gain, Math.min(0.3, 0.02 + people * 0.075), 0.5);
    if (sparrows) ease(sparrows.gain, 0.09 * (1 - Math.min(1, dark * 1.6)) * (1 - 0.8 * rain), 1);
    if (t > nextKoel && clips.koel) {
      nextKoel = t + 25 + Math.random() * 40;
      const a = Math.random() * 6.28;
      if (dark < 0.3) source(clips.koel, placed(0.16, me.x + 30 * Math.cos(a), me.z + 30 * Math.sin(a), me, 40)).start();
    }
    if (wings) for (let k = 0; k < 7; k++) burst(900 + k * 60, 0.05, 0.1, k * 0.06, 1.2);

    for (const e of events)
      if (e.kind === "horn") honk(e, me, 0.4);
      else if (e.kind === "thunder") for (const [freq, long, level] of [[70, 3.6, 2.4], [130, 2.2, 1.1], [420, 0.7, 0.25]]) burst(freq, long, level, e.after, 0.5);
      else if (e.kind === "temple") {
        // A hanging bell: partials that beat against each other and die away.
        const out = placed(0.5, e.x, e.z, me, 20), hz = e.hz;
        for (const [times, level, long] of [[1, 0.2, 3.2], [1.006, 0.12, 2.9], [2.01, 0.13, 2], [2.76, 0.09, 1.4], [5.1, 0.04, 0.6]]) note(hz * times, long, level, 0, out);
        burst(3400, 0.03, 0.12, 0, 1.5, out);
      } else if (e.kind === "dhol") {
        const out = placed(0.75, e.x, e.z, me, 42);
        if (e.deep) note(74, 0.3, 0.6, 0, out), note(112, 0.14, 0.3, 0, out);
        else note(310, 0.07, 0.16, 0, out), burst(1700, 0.045, 0.3, 0, 1.4, out);
      } else if (e.kind === "firework") {
        const out = placed(1, e.x, e.z, me, 170);
        burst(110, 0.9, 1.3, e.after, 0.6, out);
        burst(700, 0.25, 0.5, e.after, 0.6, out);
        for (let k = 0; k < 9; k++) burst(3200, 0.04, 0.16, e.after + 0.5 + Math.random() * 1.1, 1.5, out);
      } else if (e.kind === "flute") {
        const out = placed(0.5, e.x, e.z, me, 45);
        for (const [times, level] of [[1, 0.2], [2, 0.07], [3, 0.025]]) note(e.hz * times, 1.3 / times, level, 0, out);
      } else shout(placed(e.strong ? 0.4 : 0.24, e.x, e.z, me, 9), [125, 210, 150, 235][e.id % 4], e.strong);
    // Someone is always honking somewhere.
    if (t > nextHonk) {
      nextHonk = t + 5 + Math.random() * 11;
      const o = riding.at(-1);
      if (o && far(o) > 9) honk(o, me, 0.3);
    }
    if (me.walking) {
      stepped += Math.abs(me.speed) * dt;
      if (stepped > 0.75) {
        stepped = 0;
        burst(260 + Math.random() * 90, 0.07, 0.22);
        burst(1900, 0.03, 0.04, 0.02);
      }
    }
    phase += dt * s * 1.8;
    if (phase >= 1) {
      phase %= 1;
      if (!mine) note(670, 0.022, 0.024);
    }
    if (hit && t - last > 0.25) {
      last = t;
      crash(hit, soft);
    }
  };
}
