export type StorageReadResult = 'Empty' | 'Ok';

export interface DataFromStorage<T extends StorageReadResult> {
  kind: T;
}

export interface OkDataStorageResult extends DataFromStorage<'Ok'> {
  kind: 'Ok';
  consented: boolean;
}

export interface EmptyDataStorageResult extends DataFromStorage<'Empty'> {
  kind: 'Empty';
}

export interface StoredData {
  consented: boolean;
}

export interface StorageEnvelope {
  version: number;
  data: StoredData;
}

export type StorageResults = OkDataStorageResult | EmptyDataStorageResult;

/** Bump when the stored shape changes: the new key starts empty. */
export const KEY_VERSION = 1;
export const STORAGE_NAME = `aramuto_local_data.${KEY_VERSION}`;
