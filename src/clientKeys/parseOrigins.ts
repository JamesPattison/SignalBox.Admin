/** Most origins a key can have, as the API allows. */
const MaxOrigins = 20;

/** True for `scheme://host[:port]` over http or https, with at most a trailing `/`: the API's rule. */
function isOrigin(text: string): boolean {
  if (!URL.canParse(text) || /[?#@]/.test(text)) {
    return false;
  }

  const url = new URL(text);
  return (url.protocol === 'http:' || url.protocol === 'https:') && url.pathname === '/' && !/^[a-z]+:\/\/[^/]+\/./i.test(text);
}

/** The origins typed one per line, blank lines skipped, or the first reason they can't be sent. */
export function parseOrigins(text: string): { origins: string[] } | { error: string } {
  const origins = text.split('\n').map((line) => line.trim()).filter((line) => line !== '');
  if (origins.length === 0) {
    return { error: 'Add at least one origin.' };
  }

  if (origins.length > MaxOrigins) {
    return { error: `A key can have at most ${String(MaxOrigins)} origins.` };
  }

  const invalid = origins.find((origin) => !isOrigin(origin));
  return invalid === undefined
    ? { origins }
    : { error: `"${invalid}" isn't an origin. Use scheme://host[:port], such as http://localhost:5174, with no path.` };
}
