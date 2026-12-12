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
        'The screen shown is step one: product details. Category, price and condition, and parcel size follow as three separate steps, outside the account setup flow.',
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
    {
      id: 'guidance',
      label: 'Seller tips',
      detail:
        'Short tips sit next to the form, where they are useful: show the item from several angles, photograph defects, and include details like the model, size or mileage when relevant.',
      x: 91,
      y: 29,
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
