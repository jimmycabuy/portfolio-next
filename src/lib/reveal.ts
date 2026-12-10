type RevealAttribute = 'data-revealed' | 'data-entered';

const pending = 'data-reveal-pending';
const targets = new Map<Element, RevealAttribute>();
let observer: IntersectionObserver | undefined;
let bottomInset = 0;

function stopObserving(element: Element) {
  observer?.unobserve(element);
  targets.delete(element);
  if (!targets.size) {
    observer?.disconnect();
    observer = undefined;
    window.removeEventListener('resize', connectObserver);
  }
}

function connectObserver() {
  const inset = Math.round(window.innerHeight / 3);
  if (observer && Math.abs(inset - bottomInset) < 12) return;
  bottomInset = inset;
  observer?.disconnect();
  observer = new IntersectionObserver(
    (entries, source) => {
      if (source !== observer) return;
      for (const entry of entries) {
        const { target } = entry;
        const attribute = targets.get(target);
        if (!attribute) continue;

        if (target.hasAttribute(pending)) {
          if (!entry.isIntersecting) continue;
          target.setAttribute(attribute, '');
          target.removeAttribute(pending);
        } else {
          const viewportBottom = (entry.rootBounds?.bottom ?? window.innerHeight - inset) + inset;
          if (entry.boundingClientRect.top >= viewportBottom) {
            target.setAttribute(pending, '');
            continue;
          }
        }
        stopObserving(target);
      }
    },
    { rootMargin: `0px 0px -${inset}px 0px` },
  );
  for (const target of targets.keys()) observer.observe(target);
}

export function observeReveal(element: Element, attribute: RevealAttribute) {
  if (
    !('IntersectionObserver' in window) ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  targets.set(element, attribute);
  if (!observer) {
    window.addEventListener('resize', connectObserver);
    connectObserver();
  } else {
    observer.observe(element);
  }

  return () => {
    element.removeAttribute(pending);
    stopObserving(element);
  };
}
