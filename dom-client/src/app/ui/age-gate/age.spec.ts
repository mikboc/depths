import { isAdult } from './age';

describe('isAdult', () => {
  it.each([
    ['2008-12-12', new Date(2026, 11, 12), true],
    ['2008-12-13', new Date(2026, 11, 12), false],
    ['2008-12-12', new Date(2026, 11, 12, 23, 59), true],
    ['2008-12-13', new Date(2026, 11, 12, 23, 59), false],
    ['2008-02-29', new Date(2026, 1, 28), false],
    ['2008-02-29', new Date(2026, 2, 1), true],
    ['2010-03-01', new Date(2028, 1, 29), false],
    ['1950-01-01', new Date(2026, 11, 12), true],
  ])('born %s, on %s: %s', (birthdate, now, adult) => {
    expect(isAdult(new Date(birthdate), now)).toBe(adult);
  });
});
