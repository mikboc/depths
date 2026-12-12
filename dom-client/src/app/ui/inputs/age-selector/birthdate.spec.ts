import { caretAfter, formatBirthdate, maskBirthdate, parseBirthdate } from './birthdate';

describe('birthdate', () => {
  it.each([
    ['', ''],
    ['12', '12'],
    ['123', '12/3'],
    ['12/', '12'],
    ['12a/b3', '12/3'],
    ['31121990', '31/12/1990'],
    ['31.12.1990', '31/12/1990'],
    ['311219901', '31/12/1990'],
    ['1990-12-31', '31/12/1990'],
  ])('masks %j as %j', (typed, masked) => {
    expect(maskBirthdate(typed)).toBe(masked);
  });

  it('places the caret after a number of digits, before a separator', () => {
    expect([0, 2, 3, 4, 5, 8, 9].map(caretAfter)).toEqual([0, 2, 4, 5, 7, 10, 10]);
  });

  it('reads a real date as midnight UTC and writes it back', () => {
    const { value, error } = parseBirthdate('29/02/2000');
    expect(error).toBeUndefined();
    expect(value?.toISOString()).toBe('2000-02-29T00:00:00.000Z');
    expect(formatBirthdate(value)).toBe('29/02/2000');
  });

  it('accepts an empty field: only the form knows whether it is required', () => {
    expect(parseBirthdate('')).toEqual({ value: null });
  });

  it.each(['1', '12/03', '12/03/199'])('rejects the incomplete %j', (text) => {
    expect(parseBirthdate(text)).toMatchObject({
      value: null,
      error: { kind: 'birthdateIncomplete' },
    });
  });

  it.each(['31/02/2000', '29/02/2001', '00/01/2000', '01/13/2000', '01/01/0000'])(
    'rejects the impossible %j',
    (text) => {
      expect(parseBirthdate(text)).toMatchObject({
        value: null,
        error: { kind: 'birthdateImpossible' },
      });
    },
  );
});
