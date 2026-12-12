type ScreenNote = Readonly<{
  id: string;
  label: string;
  detail: string;
  x: number;
  y: number;
}>;

export const sellerScreens = {
  'seller-journey': [
    {
      id: 'steps',
      label: 'Four focused steps',
      detail:
        'The stepper separates product details, category, price and condition, and parcel size. Selling has its own form instead of being part of account setup.',
      x: 52,
      y: 25,
    },
    {
      id: 'photos',
      label: 'Photos first',
      detail:
        'Sellers can add up to seven photos. Guidance next to the upload asks them to show different angles and include any visible defects.',
      x: 36,
      y: 43,
    },
    {
      id: 'details',
      label: 'Product details',
      detail:
        'Examples in the title and description fields show what a useful listing looks like. Account verification is not part of this form.',
      x: 42,
      y: 70,
    },
  ],
  locker: [
    {
      id: 'catalogue',
      label: 'Reuse catalogue details',
      detail:
        'A catalogue photo is included and the product title comes prefilled. Unlike the four-step route, sellers start from a known product in a single modal.',
      x: 53,
      y: 13,
    },
    {
      id: 'pricing',
      label: 'Review price and condition',
      detail:
        'A suggested price range gives sellers a starting point. They enter their own price and choose the item’s current condition before listing it.',
      x: 36,
      y: 67,
    },
  ],
} as const satisfies Record<string, readonly ScreenNote[]>;

export function getSellerScreen(chapter: string): readonly ScreenNote[] | undefined {
  return sellerScreens[chapter as keyof typeof sellerScreens];
}
