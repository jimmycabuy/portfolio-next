import type { CSSProperties } from 'react';
import { Media } from '@/components/ui/Media/Media';
import type { ProjectMedia } from '@/types/project.types';
import type { SellerScreenData } from './sellerScreens';
import styles from './SellerScreen.module.css';

export function SellerScreen({ screen, image }: { screen: SellerScreenData; image: ProjectMedia }) {
  const name = `inspect-${screen.id}`;

  return (
    <fieldset className={styles.inspector}>
      <legend>Inspect this screen: {screen.label}</legend>
      <div className={styles.layout}>
        <figure className={styles.capture}>
          <div className={styles.frame} data-screen={screen.id}>
            <Media image={image} alt={image.alt} sizes="(max-width: 760px) 90vw, 58vw" />
            {screen.notes.map((note, i) => (
              <label
                key={note.id}
                className={styles.hotspot}
                data-note={i}
                htmlFor={`${name}-${note.id}`}
                aria-hidden="true"
                style={{ '--x': `${note.x}%`, '--y': `${note.y}%` } as CSSProperties}
              >
                <span>{i + 1}</span>
              </label>
            ))}
          </div>
          {image.caption && <figcaption>{image.caption}</figcaption>}
        </figure>

        <div className={styles.notes}>
          {screen.notes.map((note, i) => (
            <div className={styles.note} key={note.id}>
              <label className={styles.option}>
                <input
                  className="sr-only"
                  type="radio"
                  id={`${name}-${note.id}`}
                  name={name}
                  data-note={i}
                  defaultChecked={i === 0}
                  aria-labelledby={`${name}-${note.id}-label`}
                  aria-describedby={`${name}-${note.id}-detail`}
                />
                <span aria-hidden="true">0{i + 1}</span>
                <span id={`${name}-${note.id}-label`}>{note.label}</span>
              </label>
              <p id={`${name}-${note.id}-detail`}>{note.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
