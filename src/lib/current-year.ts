const brusselsYear = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Brussels',
  year: 'numeric',
});

export function getBrusselsYear(date = new Date()): string {
  return brusselsYear.format(date);
}
