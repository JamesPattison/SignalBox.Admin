/** Where the last company opened is remembered. */
const LastCompanyKey = 'signalbox.lastCompany';

/** The key of the company opened last, or null. */
export function readLastCompany(): string | null {
  return window.localStorage.getItem(LastCompanyKey);
}

/** Remembers `companyKey` as the company opened last. */
export function rememberLastCompany(companyKey: string): void {
  window.localStorage.setItem(LastCompanyKey, companyKey);
}
