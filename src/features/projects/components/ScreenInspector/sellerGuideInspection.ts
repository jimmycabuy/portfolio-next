type GuideViewport = 'desktop' | 'mobile';

export type GuideFrame = Readonly<{
  marker: readonly [x: number, y: number];
  box: readonly [x: number, y: number, width: number, height: number];
}>;

type GuideNote = Readonly<{
  id: 'account' | 'listing' | 'verification';
  label: string;
  description: string;
  frames: Readonly<Record<GuideViewport, GuideFrame>>;
}>;

export const sellerGuideNotes = [
  {
    id: 'account',
    label: 'Seller profile',
    description:
      'We separated seller account setup from listing an item. The public guide shows that distinction as its first two steps.',
    frames: {
      desktop: { marker: [4.1, 23.5], box: [6.4, 20.1, 41.5, 12.5] },
      mobile: { marker: [9.3, 28.5], box: [17.2, 25.5, 78, 22] },
    },
  },
  {
    id: 'listing',
    label: 'Standalone listing',
    description:
      'I worked on the standalone listing form. Sellers could start adding item details before completing identity verification.',
    frames: {
      desktop: { marker: [4.1, 38.5], box: [6.4, 35.1, 41.5, 9.4] },
      mobile: { marker: [9.3, 55], box: [17.2, 52.3, 78, 14] },
    },
  },
  {
    id: 'verification',
    label: 'Identity reminder',
    description:
      'A listing needed verified identity to go live. I worked on reminders for incomplete verification in the seller dashboard, which is not pictured here.',
    frames: {
      desktop: { marker: [4.1, 48], box: [6.4, 43.9, 41.5, 6.7] },
      mobile: { marker: [9.3, 69.7], box: [17.2, 65.8, 78, 7.8] },
    },
  },
] as const satisfies readonly GuideNote[];
