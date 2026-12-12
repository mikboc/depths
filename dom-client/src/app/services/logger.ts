import { Service, inject } from '@angular/core';
import { ENVIRONMENT } from '../environment.token';

/**
 * The client's only way to the console. Suppressed messages still ship in the
 * production bundle, so never log anything secret or explicit.
 */
@Service()
export class Logger {
  private readonly environment = inject(ENVIRONMENT);

  /** Prints in development only. */
  log(...message: unknown[]): void {
    if (this.environment.name === 'production') return;
    console.log(...message);
  }

  /** Always prints: failures stay visible on the live site. */
  error(...message: unknown[]): void {
    console.error(...message);
  }
}
