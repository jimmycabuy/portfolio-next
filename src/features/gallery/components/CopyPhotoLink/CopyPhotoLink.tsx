import { useState } from 'react';
import { photoSharePath } from '../../photoLink';
import styles from './CopyPhotoLink.module.css';

type CopyResult = { name: string; url: string; copied: boolean };

export function CopyPhotoLink({ name }: { name: string }) {
  const [result, setResult] = useState<CopyResult | null>(null);
  const current = result?.name === name ? result : null;

  async function copy() {
    const url = new URL(photoSharePath(name), window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setResult({ name, url, copied: true });
    } catch {
      setResult({ name, url, copied: false });
    }
  }

  return (
    <div className={styles.share}>
      <button className={styles.button} type="button" onClick={copy}>
        Copy photo link
      </button>
      <span className={styles.status} aria-live="polite">
        {current?.copied ? 'Link copied.' : current ? 'Select the link to copy it.' : ''}
      </span>
      {current && !current.copied && (
        <input
          className={styles.link}
          aria-label="Photo link"
          value={current.url}
          readOnly
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </div>
  );
}
