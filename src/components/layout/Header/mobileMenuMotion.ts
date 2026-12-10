import { motionTokens } from '@/lib/motion';

export function animateMenuExit(panel: HTMLDialogElement, rows: readonly HTMLAnchorElement[]) {
  const total = motionTokens.duration.menuExit * 1000;
  const rowDuration = total * 0.6;
  const stagger = (motionTokens.stagger * 1000) / 2;
  const easing = `cubic-bezier(${motionTokens.ease.join(',')})`;
  const drift = rows.map((row, index) =>
    row.animate(
      [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-8px)' },
      ],
      {
        duration: rowDuration,
        delay: Math.min(index * stagger, total - rowDuration),
        easing,
        fill: 'both',
      },
    ),
  );
  const wash = panel.animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.42, easing: 'ease-in-out' }, { opacity: 0 }],
    { duration: total, fill: 'forwards' },
  );
  return { drift, wash };
}
