'use client';

import { useState, type CSSProperties } from 'react';
import { Media } from '@/components/ui/Media/Media';
import type { MediaImage } from '@/types/media.types';
import styles from './FramingStudy.module.css';

type Format = 'wide' | 'portrait';
type View = 'guide' | 'result';

const formats = {
  wide: {
    ratio: 3 / 2,
    label: 'Desktop 3:2',
    note: 'The wide frame leaves room for the coastline and the bridge together.',
  },
  portrait: {
    ratio: 4 / 5,
    label: 'Mobile 4:5',
    note: 'Move the crop toward the bridge to make it the subject. Move it left to give the water more space.',
  },
} as const;

const defaultPosition = 75;

export function FramingStudy({ image }: { image: MediaImage }) {
  const [format, setFormat] = useState<Format>('portrait');
  const [view, setView] = useState<View>('guide');
  const [position, setPosition] = useState(defaultPosition);
  const preset = formats[format];
  const width = Math.min(1, preset.ratio / (image.width / image.height));
  const left = (1 - width) * (position / 100);
  const right = 1 - width - left;
  const offset = (1 - width) / 2 - left;
  const variables = {
    '--crop-left': `${left * 100}%`,
    '--crop-right': `${right * 100}%`,
    '--crop-offset': `${offset * 100}%`,
  } as CSSProperties;

  return (
    <div className={styles.layout}>
      <figure className={styles.figure}>
        <div className={styles.stage} data-view={view} style={variables}>
          <div className={styles.picture}>
            <Media
              image={image}
              alt="The Golden Gate Bridge and headlands on the right, with open water on the left."
              sizes="(max-width: 704px) 90vw, (max-width: 1600px) 56vw, 56rem"
              className={styles.photo}
            />
          </div>
          {view === 'guide' && (
            <div className={styles.frame} aria-hidden="true">
              <span className={styles.grid} />
            </div>
          )}
          <span className={styles.stageLabel} aria-hidden="true">
            {view === 'guide' ? 'Crop guide' : 'Final crop'}
          </span>
        </div>
        <figcaption className={styles.caption}>
          <span>San Francisco, California</span>
          <span>Photograph by Jimmy Cabuy</span>
        </figcaption>
      </figure>

      <div className={styles.panel}>
        <fieldset className={styles.group}>
          <legend className={styles.label}>01 / Format</legend>
          <div className={styles.options}>
            {(Object.keys(formats) as Format[]).map((value) => (
              <button
                type="button"
                key={value}
                aria-pressed={format === value}
                onClick={() => setFormat(value)}
              >
                {formats[value].label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.group}>
          <legend className={styles.label}>02 / View</legend>
          <div className={styles.options}>
            <button type="button" aria-pressed={view === 'guide'} onClick={() => setView('guide')}>
              Crop guide
            </button>
            <button type="button" aria-pressed={view === 'result'} onClick={() => setView('result')}>
              Final crop
            </button>
          </div>
        </fieldset>

        <div className={styles.position}>
          <div className={styles.positionHeader}>
            <label htmlFor="framing-position" className={styles.label}>
              03 / Crop position
            </label>
            <button
              type="button"
              className={styles.reset}
              onClick={() => setPosition(defaultPosition)}
              disabled={format === 'wide'}
            >
              Reset
            </button>
          </div>
          <input
            id="framing-position"
            className={styles.range}
            type="range"
            min={0}
            max={100}
            value={position}
            disabled={format === 'wide'}
            aria-describedby="framing-note"
            aria-valuetext={`${position}% from the left`}
            onChange={(event) => setPosition(event.currentTarget.valueAsNumber)}
          />
          <div className={styles.ends} aria-hidden="true">
            <span>Left</span>
            <span>Right</span>
          </div>
        </div>

        <p id="framing-note" className={styles.note}>
          {preset.note}
        </p>
      </div>
    </div>
  );
}
