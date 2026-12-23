export const AVATARS = [
  "🦊", "🐱", "🐶", "🐸", "🦁", "🐯", "🐻", "🐼",
  "🐨", "🐰", "🦄", "🐙", "🦋", "🐢", "🦈", "🐬",
  "🦉", "🐝", "🦖", "🐲", "🦩", "🐺", "🦝", "🐵"
];

export const ANSWER_COLORS = [
  { bg: "bg-red-500", hover: "hover:bg-red-600", hex: "#ef4444", icon: "triangle" },
  { bg: "bg-blue-500", hover: "hover:bg-blue-600", hex: "#3b82f6", icon: "diamond" },
  { bg: "bg-yellow-500", hover: "hover:bg-yellow-600", hex: "#eab308", icon: "circle" },
  { bg: "bg-green-500", hover: "hover:bg-green-600", hex: "#22c55e", icon: "square" }
];

export const MUSIC_TRACKS = [
  { id: 'none', label: 'Sin música (Silencio)', url: '' },
  { id: 'monkeys', label: 'Monkeys Spinning (Divertido)', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 'fluffing', label: 'Fluffing a Duck (Cómico)', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 'sneaky', label: 'Sneaky Snitch (Misterio)', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
  { id: 'scheming', label: 'Scheming Weasel (Intriga)', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
  { id: 'troll', label: 'Happy Troll (Rápido)', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3' },
  { id: 'entertainer', label: 'The Entertainer (Clásico)', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3' },
  { id: 'tetris', label: 'Korobeiniki (Estilo Arcade)', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3' },
];

export function generateGamePin() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function generatePlayerId() {
  return 'p_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

export function calculatePoints(isCorrect, timeTaken, timeLimit, streak) {
  if (!isCorrect) return 0;
  const timeBonus = Math.max(0, Math.round((1 - timeTaken / timeLimit) * 500));
  const streakBonus = Math.min(streak, 5) * 100;
  return 500 + timeBonus + streakBonus;
}

export function playSound(type) {
  const audioContext = new (window.AudioContext || /** @type {any} */ (window).webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  gainNode.gain.value = 0.15;

  switch (type) {
    case 'countdown':
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.15);
      break;
    case 'correct':
      oscillator.frequency.value = 523;
      oscillator.type = 'sine';
      oscillator.start();
      setTimeout(() => { oscillator.frequency.value = 659; }, 100);
      setTimeout(() => { oscillator.frequency.value = 784; }, 200);
      oscillator.stop(audioContext.currentTime + 0.4);
      break;
    case 'wrong':
      oscillator.frequency.value = 200;
      oscillator.type = 'sawtooth';
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.3);
      break;
    case 'join':
      oscillator.frequency.value = 600;
      oscillator.type = 'sine';
      oscillator.start();
      setTimeout(() => { oscillator.frequency.value = 900; }, 80);
      oscillator.stop(audioContext.currentTime + 0.2);
      break;
    case 'tick':
      oscillator.frequency.value = 1000;
      oscillator.type = 'sine';
      gainNode.gain.value = 0.05;
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.05);
      break;
    case 'finish':
      oscillator.frequency.value = 440;
      oscillator.type = 'sine';
      oscillator.start();
      setTimeout(() => { oscillator.frequency.value = 554; }, 150);
      setTimeout(() => { oscillator.frequency.value = 659; }, 300);
      setTimeout(() => { oscillator.frequency.value = 880; }, 450);
      oscillator.stop(audioContext.currentTime + 0.7);
      break;
    default:
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.1);
  }
}