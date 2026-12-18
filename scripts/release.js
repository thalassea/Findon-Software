export const ukDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

const london = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/London' });

export function availability({ status, release }, now = new Date()) {
  const today = london.format(now);
  const released = status === 'released' || (status === 'auto' && release && release <= today);
  const date = status !== 'announced' && release && (released || release >= today) ? release : null;
  let label = 'Announced';
  if (released) label = 'Available now';
  else if (date) label = ukDate.format(new Date(date));
  else if (status === 'upcoming') label = 'Coming soon';
  return { date, label, action: released ? 'View on PlayStation Store' : 'Wishlist on PlayStation' };
}
