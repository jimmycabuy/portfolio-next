import type { InternalPath } from '@/types/navigation.types';

type ScreenNote = Readonly<{
  id: string;
  label: string;
  detail: string;
  x: number;
  y: number;
}>;

export type SellerScreenData = Readonly<{
  id: string;
  label: string;
  notes: readonly ScreenNote[];
}>;

const sellerScreens: Partial<Record<InternalPath, SellerScreenData>> = {
  '/media/screens/c2c-dashboard-with-sidebar.webp': {
    id: 'dashboard',
    label: 'Seller dashboard',
    notes: [
      {
        id: 'selling-routes',
        label: 'Two ways to start selling',
        detail:
          'The two cards are entry points for different starting situations: create a listing from scratch, or resell a past Decathlon purchase with catalogue information already filled in.',
        x: 52,
        y: 58,
      },
      {
        id: 'account-nav',
        label: 'Seller navigation',
        detail:
          'The sidebar keeps the dashboard, Locker, products, sales, account details and settings one click away, without returning through the marketplace homepage.',
        x: 20,
        y: 34,
      },
      {
        id: 'sign-out',
        label: 'Sign out',
        detail:
          'The sign-out action sits at the bottom of the account sidebar, separate from seller tasks.',
        x: 17,
        y: 79,
      },
    ],
  },
  '/media/screens/c2c-listing-form.webp': {
    id: 'listing',
    label: 'Standard listing',
    notes: [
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
  },
  '/media/screens/c2c-quick-resale.webp': {
    id: 'quick-resale',
    label: 'Quick Resale',
    notes: [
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
  },
  '/media/screens/c2c-locker.webp': {
    id: 'locker',
    label: 'Locker products',
    notes: [
      {
        id: 'size',
        label: 'Size from the original order',
        detail:
          'Each card shows the size associated with the original purchase, which helps sellers recognise the item before opening the resale form.',
        x: 15,
        y: 76,
      },
      {
        id: 'suggested-price',
        label: 'Suggested price range',
        detail:
          'The suggested resale range is visible on the product card. It gives sellers a reference before they decide what to charge.',
        x: 62,
        y: 85,
      },
      {
        id: 'open-quick',
        label: 'Open the Quick Resale form',
        detail:
          'Selecting Resell opens the shorter form for that item. The catalogue photo and product title carry over.',
        x: 85,
        y: 91,
      },
      {
        id: 'no-longer-own',
        label: 'I no longer own this item',
        detail:
          'A separate action lets sellers tell Locker that the item is no longer theirs, without starting a listing.',
        x: 38,
        y: 96,
      },
    ],
  },
};

export function getSellerScreen(path: InternalPath) {
  return sellerScreens[path];
}
