import type { ReactNode } from 'react';
import { RouteEntry } from '@/components/editorial-motion';
export default function Template({ children }: { children: ReactNode }) {
  return <RouteEntry>{children}</RouteEntry>;
}
