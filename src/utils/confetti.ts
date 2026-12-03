import confetti from 'canvas-confetti';

export function triggerMilestoneConfetti(): void {
  if (typeof window === 'undefined') return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  confetti({
    particleCount: 55,
    spread: 65,
    origin: { y: 0.72 },
    colors: ['#6366F1', '#818CF8', '#16A34A', '#F59E0B'],
  });
}
