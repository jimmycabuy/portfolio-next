'use client';

import { useState } from 'react';
import { Media } from '@/components/ui/Media/Media';
import type { GalleryPhoto } from '@/content/gallery';
import { framingGeometry } from './framingGeometry';
import styles from './FramingStudy.module.css';

type Format = 'wide' | 'portrait';
type View = 'guide' | 'result';

const formats = {
  wide: {
    ratio: 3 / 2,
    label: 'Desktop 3:2',
    alt: 'A skater in a painted bowl above the coast in Taghazout.',
    note: 'Move the crop vertically to balance the skater with the coastline and the sky.',
    defaultPosition: 69,
    title: 'Skatepark',
  },
  portrait: {
    ratio: 4 / 5,
    label: 'Mobile 4:5',
    alt: 'Colourful gondolas suspended above palms and a boardwalk in Santa Cruz.',
    note: 'Move the crop horizontally to choose which gondolas and palms stay in the portrait frame.',
    defaultPosition: 52,
    title: 'Escape',
  },
} as const;

export function FramingStudy({ photos }: { photos: Record<Format, GalleryPhoto> }) {
  const [format, setFormat] = useState<Format>('portrait');
  const [view, setView] = useState<View>('guide');
  const [positions, setPositions] = useState<Record<Format, number>>({
    wide: formats.wide.defaultPosition,
    portrait: formats.portrait.defaultPosition,
  });
  const position = positions[format];
  const preset = formats[format];
  const photo = photos[format];
  const { moves, variables } = framingGeometry(photo.image, preset.ratio, position);
  const [start, end] = moves === 'vertical' ? ['Top', 'Bottom'] : ['Left', 'Right'];

  function setPosition(value: number) {
    setPositions((current) => ({ ...current, [format]: value }));
  }

  return (
    <div className={styles.layout}>
      <figure className={styles.figure}>
        <div className={styles.stage} data-view={view} style={variables}>
          <div className={styles.picture}>
            <Media
              image={photo.image}
              alt={preset.alt}
              sizes={
                format === 'wide'
                  ? '(max-width: 704px) 41vw, 25vw'
                  : '(max-width: 704px) 90vw, (max-width: 1600px) 56vw, 56rem'
              }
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
          <span>
            {preset.title} · {photo.place}
          </span>
          <span>Photograph by Jimmy Cabuy</span>
        </figcaption>
      </figure>

      <div className={styles.panel}>
        <div className={styles.position}>
          <div className={styles.positionHeader}>
            <label htmlFor="framing-position" className={styles.label}>
              01 / Crop position
            </label>
            <button
              type="button"
              className={styles.reset}
              onClick={() => setPosition(preset.defaultPosition)}
              disabled={!moves}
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
            disabled={!moves}
            aria-describedby="framing-note"
            aria-valuetext={`${position}% from the ${start.toLowerCase()}`}
            onChange={(event) => setPosition(event.currentTarget.valueAsNumber)}
          />
          <div className={styles.ends} aria-hidden="true">
            <span>{start}</span>
            <span>{end}</span>
          </div>
        </div>

        <fieldset className={styles.group}>
          <legend className={styles.label}>02 / Format</legend>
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
          <legend className={styles.label}>03 / View</legend>
          <div className={styles.options}>
            <button type="button" aria-pressed={view === 'guide'} onClick={() => setView('guide')}>
              Crop guide
            </button>
            <button type="button" aria-pressed={view === 'result'} onClick={() => setView('result')}>
              Final crop
            </button>
          </div>
        </fieldset>

        <p id="framing-note" className={styles.note}>
          {preset.note}
        </p>
      </div>
    </div>
  );
}
