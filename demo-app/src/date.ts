// Today's date in the user's own time zone, as YYYY-MM-DD.
// toISOString() gives the UTC date, which is still the day before in the UAE
// for every evening shift.
export function today(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
