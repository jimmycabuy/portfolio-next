import type { CSSProperties } from 'react';
import { Media } from '@/components/ui/Media/Media';
import type { ProjectMedia } from '@/types/project.types';
import { sellerGuideNotes, type GuideFrame } from './sellerGuideInspection';
import styles from './ScreenInspector.module.css';

function markerStyles({ marker: [x, y], box: [left, top, width, height] }: GuideFrame) {
  return {
    '--point-x': `${x}%`,
    '--point-y': `${y}%`,
    '--box-x': `${left}%`,
    '--box-y': `${top}%`,
    '--box-width': `${width}%`,
    '--box-height': `${height}%`,
  } as CSSProperties;
}

function guideId(id: (typeof sellerGuideNotes)[number]['id']) {
  return `seller-guide-${id}`;
}

export function ScreenInspector({ items }: { items: readonly ProjectMedia[] }) {
  return (
    <fieldset className={styles.inspector}>
      <legend>Inspect this screen</legend>
      <p className={styles.caption}>
        Public seller guide. Select a numbered point to see how it relates to the seller journey.
      </p>
      <div className={styles.controls}>
        {sellerGuideNotes.map(({ id, label }, index) => (
          <label className={styles.option} key={id}>
            <input
              className="sr-only"
              type="radio"
              id={guideId(id)}
              name="seller-guide-note"
              value={id}
              defaultChecked={index === 0}
              aria-describedby={`${guideId(id)}-note`}
            />
            <span className={styles.index} aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            {label}
          </label>
        ))}
      </div>
      <div className={styles.notes}>
        {sellerGuideNotes.map(({ id, description }) => (
          <p key={id} id={`${guideId(id)}-note`} className={styles.note} data-note={id}>
            {description}
          </p>
        ))}
      </div>
      <div className={styles.captures}>
        {items.map((item) => {
          if (item.kind !== 'desktop' && item.kind !== 'mobile') return null;
          const viewport = item.kind;
          return (
            <figure className={viewport === 'mobile' ? styles.phone : undefined} key={item.src}>
              <div className={`${styles.screen} ${viewport === 'desktop' ? styles.desktop : ''}`}>
                <Media
                  image={item}
                  alt={item.alt}
                  sizes={
                    viewport === 'mobile'
                      ? '(max-width: 700px) min(74vw, 320px), 20vw'
                      : '(max-width: 700px) 90vw, 65vw'
                  }
                />
                {sellerGuideNotes.map(({ id, frames }, index) => (
                  <span
                    key={id}
                    data-note={id}
                    style={markerStyles(frames[viewport])}
                    aria-hidden="true"
                  >
                    <span className={styles.highlight} />
                    <label className={styles.marker} htmlFor={guideId(id)}>
                      <span>{index + 1}</span>
                    </label>
                  </span>
                ))}
              </div>
              {item.caption && <figcaption>{item.caption}</figcaption>}
            </figure>
          );
        })}
      </div>
    </fieldset>
  );
}
