type RevealAttribute = 'data-revealed' | 'data-entered';

const targets = new Map<Element, { attribute: RevealAttribute; initial: boolean }>();
let observer: IntersectionObserver | undefined;

export function observeReveal(element: Element, attribute: RevealAttribute) {
  if (
    !('IntersectionObserver' in window) ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const target = targets.get(entry.target);
        if (!target) continue;

        const alreadyVisible =
          target.initial &&
          (entry.isIntersecting ||
            (entry.boundingClientRect.top < (entry.rootBounds?.bottom ?? window.innerHeight) &&
              entry.boundingClientRect.bottom > (entry.rootBounds?.top ?? 0)));

        target.initial = false;
        if (!alreadyVisible && !entry.isIntersecting) continue;
        if (!alreadyVisible && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          entry.target.setAttribute(target.attribute, '');
        }
        observer?.unobserve(entry.target);
        targets.delete(entry.target);
      }
    },
    { threshold: 0.1 },
  );
  targets.set(element, { attribute, initial: true });
  observer.observe(element);

  return () => {
    observer?.unobserve(element);
    targets.delete(element);
  };
}
