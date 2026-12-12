import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { CanActivateFn } from '@angular/router';
import { filter, take } from 'rxjs';
import { AppState } from '../services/app-state';

/**
 * Holds navigation until the player has passed the age gate, then lets it continue
 * to the page they asked for. The page's code isn't fetched while it waits.
 */
export const consentGuard: CanActivateFn = () =>
  toObservable(inject(AppState).consent).pipe(filter(Boolean), take(1));
