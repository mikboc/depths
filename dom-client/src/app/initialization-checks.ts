import { inject } from '@angular/core';
import { AppState } from './services/app-state';
import { Logger } from './services/logger';
import { StorageReader } from './utilities/storage-reader';

export function initializationChecks() {
  const state = inject(AppState);
  const storedState = new StorageReader().getStorage();
  if (storedState.kind === 'Ok') {
    state.setConsent(storedState.consented);
  }

  inject(Logger).log('APPLICATION STATE INITIALIZED');
}
