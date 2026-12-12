import type { CSSProperties } from 'react';
import type { MediaImage } from '@/types/media.types';

const stageRatio = 3 / 2;

function getAxis(size: number, crop: number, position: number) {
  const margin = (1 - size) / 2;
  const start = (1 - crop) * (position / 100);
  const end = 1 - crop - start;
  return { margin, start, end, frameStart: margin + start * size, frameEnd: margin + end * size };
}

export function framingGeometry(image: MediaImage, targetRatio: number, position: number) {
  const sourceRatio = image.width / image.height;
  const x = getAxis(
    Math.min(1, sourceRatio / stageRatio),
    Math.min(1, targetRatio / sourceRatio),
    position,
  );
  const y = getAxis(
    Math.min(1, stageRatio / sourceRatio),
    Math.min(1, sourceRatio / targetRatio),
    position,
  );
  const percent = (value: number) => `${Math.max(0, value) * 100}%`;
  const signedPercent = (value: number) => `${value * 100}%`;
  const resultScale = 1 / Math.max(1 - x.frameStart - x.frameEnd, 1 - y.frameStart - y.frameEnd);

  return {
    moves: targetRatio === sourceRatio ? null : targetRatio < sourceRatio ? 'horizontal' : 'vertical',
    variables: {
      '--source-x': percent(x.margin),
      '--source-y': percent(y.margin),
      '--crop-left': percent(x.start),
      '--crop-right': percent(x.end),
      '--crop-top': percent(y.start),
      '--crop-bottom': percent(y.end),
      '--frame-left': percent(x.frameStart),
      '--frame-right': percent(x.frameEnd),
      '--frame-top': percent(y.frameStart),
      '--frame-bottom': percent(y.frameEnd),
      '--crop-offset-x': signedPercent((x.end - x.start) / 2),
      '--crop-offset-y': signedPercent((y.end - y.start) / 2),
      '--result-scale': resultScale,
    } as CSSProperties,
  };
}
