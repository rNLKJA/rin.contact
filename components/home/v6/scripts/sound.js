/*
 * Square-wave blips, off until someone presses Sound. No files are loaded, and
 * nothing here runs, not even the audio engine, before that press.
 */
export default function sound() {
  const V6 = window.V6;
  const buttons = [...document.querySelectorAll("[data-sound]")];
  let audio = null;
  let on = false;

  /** One note: frequency, start and length in seconds, and where it slides to. */
  const note = (hz, at, length, to = hz) => {
    const t = audio.currentTime + at;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(hz, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(0.05, t);
    gain.gain.exponentialRampToValueAtTime(0.0005, t + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + length);
  };
  const SCALE = [262, 294, 330, 392, 440, 523, 659]; // each career stop is one step up
  const TUNES = {
    jump: () => note(330, 0, 0.16, 720),
    stop: (i = 0) => [note(SCALE[i % 7] * 2, 0, 0.07), note(SCALE[i % 7] * 3, 0.07, 0.16)],
    miss: () => note(196, 0, 0.16, 150),
    caught: () => [392, 523, 659, 784].forEach((hz, i) => note(hz, i * 0.075, 0.13)),
    home: () => [523, 659, 784, 1047].forEach((hz, i) => note(hz, i * 0.1, i === 3 ? 0.4 : 0.12)),
  };
  V6.sound = (name, i) => {
    if (on && !document.hidden && audio.state !== "closed") TUNES[name](i);
  };

  V6.onLeave(() => audio?.close());
  for (const b of buttons)
    V6.listenTo(b, "click", () => {
      on = !on;
      audio ||= new AudioContext();
      audio.resume();
      buttons.forEach((x) => x.setAttribute("aria-pressed", String(on)));
      V6.sound("stop", 4);
    });
}
