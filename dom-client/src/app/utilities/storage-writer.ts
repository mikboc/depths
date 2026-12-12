import { KEY_VERSION, STORAGE_NAME, StorageEnvelope, StoredData } from './storage';

export class StorageWriter {
  /** Replaces whatever was stored. False when storage is blocked, full or missing. */
  setStorage(data: StoredData): boolean {
    const envelope: StorageEnvelope = { version: KEY_VERSION, data };

    try {
      localStorage.setItem(STORAGE_NAME, JSON.stringify(envelope));
      return true;
    } catch {
      return false;
    }
  }
}
