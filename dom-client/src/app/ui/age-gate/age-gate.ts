import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { Component, InjectionToken, afterNextRender, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, maxDate, minDate, required } from '@angular/forms/signals';
import { AppState } from '../../services/app-state';
import { StorageWriter } from '../../utilities/storage-writer';
import { Button } from '../button/button';
import { AgeSelector } from '../inputs/age-selector/age-selector';
import { isAdult, todayUtc } from './age';

/** Where anyone who refuses, or is under 18, is sent. */
export const REFUSAL_URL = 'https://www.google.com/search?q=toys+for+children';

/** The browser's location, injectable because tests can't replace the real one. */
export const BROWSER_LOCATION = new InjectionToken<Pick<Location, 'replace'>>('BROWSER_LOCATION', {
  factory: () => inject(DOCUMENT).location,
});

@Component({
  imports: [AgeSelector, Button, FormField, FormRoot, NgOptimizedImage],
  selector: 'app-age-gate',
  styleUrl: './age-gate.css',
  templateUrl: './age-gate.html',
  host: {
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'age-gate-title',
    'aria-describedby': 'age-gate-notice',
  },
})
export class AgeGate {
  private readonly state = inject(AppState);
  private readonly location = inject(BROWSER_LOCATION);

  private readonly model = signal<{ birthdate: Date | null }>({ birthdate: null });
  protected readonly form = form(
    this.model,
    (path) => {
      required(path.birthdate, { message: 'Enter your date of birth.' });
      minDate(path.birthdate, new Date('1900-01-01'), { message: 'Check the year.' });
      maxDate(path.birthdate, () => todayUtc(), { message: 'This date is in the future.' });
    },
    {
      submission: {
        action: async () => this.enter(),
        onInvalid: () => this.form.birthdate().focusBoundControl(),
      },
    },
  );

  constructor() {
    afterNextRender(() => this.form.birthdate().focusBoundControl());
  }

  /** Replaces the history entry, so the back button doesn't return to the gate. */
  protected refuse(): void {
    this.location.replace(REFUSAL_URL);
  }

  private enter(): void {
    const { birthdate } = this.model();
    if (!birthdate || !isAdult(birthdate)) {
      this.refuse();
      return;
    }

    // A failed save only means being asked again next visit. The birthdate is never stored.
    new StorageWriter().setStorage({ consented: true });
    this.state.setConsent(true);
  }
}
