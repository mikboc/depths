import { STORAGE_NAME } from './storage';
import { StorageReader } from './storage-reader';
import { StorageWriter } from './storage-writer';

describe('storage', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('is empty before anything is written', () => {
    expect(new StorageReader().getStorage()).toEqual({ kind: 'Empty' });
  });

  it.each([true, false])('reads back consented: %s', (consented) => {
    expect(new StorageWriter().setStorage({ consented })).toBe(true);
    expect(new StorageReader().getStorage()).toEqual({ kind: 'Ok', consented });
  });

  it('replaces what was stored', () => {
    const writer = new StorageWriter();
    writer.setStorage({ consented: true });
    writer.setStorage({ consented: false });
    expect(new StorageReader().getStorage()).toEqual({ kind: 'Ok', consented: false });
  });

  it('reports a failed write', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError');
    });
    expect(new StorageWriter().setStorage({ consented: true })).toBe(false);
  });

  it.each([
    '{bad',
    'null',
    '{"version":1}',
    '{"version":2,"data":{"consented":true}}',
    '{"version":1,"data":{"consented":"true"}}',
  ])('discards the invalid %s', (stored) => {
    localStorage.setItem(STORAGE_NAME, stored);
    expect(new StorageReader().getStorage()).toEqual({ kind: 'Empty' });
    expect(localStorage.getItem(STORAGE_NAME)).toBeNull();
  });
});
