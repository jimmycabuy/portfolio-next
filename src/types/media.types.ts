import type { InternalPath } from './navigation.types';

export type MediaImage = Readonly<{
  src: InternalPath;
  width: number;
  height: number;
}>;
