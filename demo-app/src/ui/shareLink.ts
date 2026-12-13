// A read-only passport link. The API makes the token; the front end puts it in
// the address after the hash, so a static host needs no path rewrite.

export function shareLink(href: string, token: string): string {
  const base = href.split("#")[0];
  return `${base}#/passport?d=${token}`;
}
