import { ValidationError } from '@angular/forms/signals';

/** The order `maskBirthdate` writes and `parseBirthdate` reads. */
export const BIRTHDATE_FORMAT = 'DD/MM/YYYY';

const ISO_DATE = /^\s*(\d{4})-(\d{2})-(\d{2})\s*$/;

/** Keeps the digits of `text` and separates them as DD/MM/YYYY, as far as they go. */
export function maskBirthdate(text: string): string {
  // Browsers autofill birthdays as ISO dates.
  const digits = text.replace(ISO_DATE, '$3$2$1').replace(/\D/g, '');
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean).join('/');
}

/** Where the caret sits in masked text, right after its first `digitCount` digits. */
export function caretAfter(digitCount: number): number {
  const digits = Math.min(digitCount, 8);
  return digits + (digits > 2 ? 1 : 0) + (digits > 4 ? 1 : 0);
}

/**
 * Reads masked text as a date at midnight UTC, the form `minDate` and `maxDate`
 * compare against. Incomplete and impossible dates give null and an error.
 */
export function parseBirthdate(text: string): {
  value: Date | null;
  error?: ValidationError.WithoutFieldTree;
} {
  if (text === '') return { value: null };

  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!match) {
    return {
      value: null,
      error: {
        kind: 'birthdateIncomplete',
        message: `Enter the full date as ${BIRTHDATE_FORMAT}.`,
      },
    };
  }

  const [day, month, year] = match.slice(1).map(Number);
  const value = new Date(Date.UTC(year, month - 1, day));
  // Date rolls impossible dates over (31 February becomes 3 March), so compare.
  if (formatBirthdate(value) !== text) {
    return {
      value: null,
      error: { kind: 'birthdateImpossible', message: 'This date doesn’t exist.' },
    };
  }
  return { value };
}

export function formatBirthdate(value: Date | null): string {
  if (!value || Number.isNaN(value.getTime())) return '';
  const pad = (part: number, length: number) => String(part).padStart(length, '0');
  return [
    pad(value.getUTCDate(), 2),
    pad(value.getUTCMonth() + 1, 2),
    pad(value.getUTCFullYear(), 4),
  ].join('/');
}
