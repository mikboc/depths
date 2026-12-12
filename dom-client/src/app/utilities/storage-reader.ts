import { KEY_VERSION, STORAGE_NAME, StorageEnvelope, StorageResults, StoredData } from './storage';

export class StorageReader {
  getStorage(): StorageResults {
    if (!this.storageIsAvailable()) return { kind: 'Empty' };

    return this.readStorage();
  }

  private storageIsAvailable() {
    if (typeof window === 'undefined') return false;

    try {
      localStorage.setItem('test_key', '1');
      localStorage.removeItem('test_key');
    } catch {
      return false;
    }

    return true;
  }

  private readStorage(): StorageResults {
    const stored = localStorage.getItem(STORAGE_NAME);
    if (stored === null) return { kind: 'Empty' };

    try {
      const parsed: unknown = JSON.parse(stored);
      if (this.validate(parsed)) return { kind: 'Ok', consented: parsed.data.consented };
    } catch {
      // Not JSON: discarded below, like any other invalid payload.
    }

    // DELETE whatever was there since it does not pass validation
    localStorage.removeItem(STORAGE_NAME);
    return { kind: 'Empty' };
  }

  /** Only the latest version is valid: a new storage shape gets a new key and starts empty. */
  private validate(payload: unknown): payload is StorageEnvelope {
    if (typeof payload !== 'object' || payload === null) return false;

    const { version, data } = payload as Partial<Record<keyof StorageEnvelope, unknown>>;
    if (version !== KEY_VERSION || typeof data !== 'object' || data === null) return false;

    const { consented } = data as Partial<Record<keyof StoredData, unknown>>;
    return typeof consented === 'boolean';
  }
}
