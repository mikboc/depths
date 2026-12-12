import { InjectionToken } from '@angular/core';
import { Environment } from '../environments/environment.model';
import { environment } from '../environments/environment';

/** The current environment. Inject this instead of importing environment.ts. */
export const ENVIRONMENT = new InjectionToken<Environment>('ENVIRONMENT', {
  factory: () => environment,
});
