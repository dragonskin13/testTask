import { describe, expect, it } from 'vitest';
import { formatPhone, isValidPhone, normalizePhone } from './phone.ts';

describe('phone utils', () => {
  it('normalizes a formatted phone number', () => {
    expect(normalizePhone('+7 (999) 123-45-67')).toBe('79991234567');
  });

  it('validates international phone lengths', () => {
    expect(isValidPhone('+7 999 123-45-67')).toBe(true);
    expect(isValidPhone('123')).toBe(false);
  });

  it('formats a Russian phone number for the chat header', () => {
    expect(formatPhone('79991234567')).toBe('+7 (999) 123-45-67');
  });
});
