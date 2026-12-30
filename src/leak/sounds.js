// أصوات مصنوعة هون، بدون ملفات
let ctx;
const audio = () => {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
};
export function thud(power = 0.3, pitch = 260) {
  const a = audio();
  const length = 0.16;
  const buffer = a.createBuffer(1, a.sampleRate * length, a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  const source = a.createBufferSource();
  source.buffer = buffer;
  const low = a.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = pitch * 4;
  const gain = a.createGain();
  gain.gain.value = power * 2;
  source.connect(low).connect(gain).connect(a.destination);
  source.start();
  tone(pitch / 3, 0.18, power);
}
export function tone(frequency, seconds, power = 0.15, type = 'sine') {
  const a = audio();
  const wave = a.createOscillator();
  const gain = a.createGain();
  wave.type = type;
  wave.frequency.setValueAtTime(frequency, a.currentTime);
  gain.gain.setValueAtTime(0, a.currentTime);
  gain.gain.linearRampToValueAtTime(power, a.currentTime + Math.min(0.02, seconds / 4));
  gain.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + seconds);
  wave.connect(gain).connect(a.destination);
  wave.start();
  wave.stop(a.currentTime + seconds);
}
// همهمة واطية ورا المشهد، بترجع دالة بتوقفها
export function hum() {
  const a = audio();
  const gain = a.createGain();
  gain.gain.setValueAtTime(0, a.currentTime);
  gain.gain.linearRampToValueAtTime(0.12, a.currentTime + 2.5);
  gain.connect(a.destination);
  const waves = [55, 55.7, 82.4, 110.6].map((frequency) => {
    const wave = a.createOscillator();
    wave.type = 'triangle';
    wave.frequency.value = frequency;
    wave.connect(gain);
    wave.start();
    return wave;
  });
  return () => {
    gain.gain.cancelScheduledValues(a.currentTime);
    gain.gain.setTargetAtTime(0, a.currentTime, 0.15);
    waves.forEach((wave) => wave.stop(a.currentTime + 1));
  };
}
