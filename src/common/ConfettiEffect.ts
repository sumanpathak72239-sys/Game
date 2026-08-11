import confetti from 'canvas-confetti';
import { soundEffects } from './SoundEffects';

export const triggerCelebration = () => {
  soundEffects.playSuccess();

  // Burst 1: Center burst
  confetti({
    particleCount: 60,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#FF6B8B', '#FFD166', '#06D6A0', '#118AB2', '#8338EC', '#FF9F1C'],
    disableForReducedMotion: true,
  });

  // Burst 2: Left and right cannons
  setTimeout(() => {
    confetti({
      particleCount: 40,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.7 },
      colors: ['#FF6B8B', '#FFE066', '#48CAE4', '#9B5DE5']
    });
    confetti({
      particleCount: 40,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.7 },
      colors: ['#FF6B8B', '#FFE066', '#48CAE4', '#9B5DE5']
    });
  }, 250);
};

export const triggerStarBurst = (x = 0.5, y = 0.5) => {
  soundEffects.playSparkle(2);
  confetti({
    particleCount: 30,
    spread: 60,
    origin: { x, y },
    shapes: ['star'],
    colors: ['#FFD700', '#FFA500', '#FF4500', '#FFFF00'],
    scalar: 1.2
  });
};
