export type InternalPath = '/' | `/${string}`;
export type Navigation = Readonly<{ label: string; href: InternalPath; index: string }>;
export type SocialLink = Readonly<{ label: string; href: string }>;
