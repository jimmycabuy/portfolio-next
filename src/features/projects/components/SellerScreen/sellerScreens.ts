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
      id: 'history',
      label: 'Start from a past purchase',
      detail:
        'Locker uses eligible Decathlon purchases as a starting point. The purchase information is already there, so sellers do not have to begin with a blank listing.',
      x: 61,
      y: 26,
    },
    {
      id: 'resell',
      label: 'Resell the item',
      detail:
        'The resale action sits on each item. Sellers select the one they want to list rather than looking it up and entering its details again.',
      x: 49,
      y: 79,
    },
  ],
} as const satisfies Record<string, readonly ScreenNote[]>;

export function getSellerScreen(chapter: string): readonly ScreenNote[] | undefined {
  return sellerScreens[chapter as keyof typeof sellerScreens];
}
