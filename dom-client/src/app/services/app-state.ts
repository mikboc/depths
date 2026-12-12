import { Service, signal } from '@angular/core';

@Service()
export class AppState {
  private readonly consentGiven = signal(false);
  consent = this.consentGiven.asReadonly();

  setConsent(value: boolean) {
    this.consentGiven.set(value);
  }
}
