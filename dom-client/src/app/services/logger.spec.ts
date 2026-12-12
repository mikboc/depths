import { TestBed } from '@angular/core/testing';
import { Environment } from '../../environments/environment.model';
import { ENVIRONMENT } from '../environment.token';
import { Logger } from './logger';

describe('Logger', () => {
  afterEach(() => vi.restoreAllMocks());

  const setUp = (name: Environment['name']) => {
    TestBed.configureTestingModule({ providers: [{ provide: ENVIRONMENT, useValue: { name } }] });
    return {
      logger: TestBed.inject(Logger),
      log: vi.spyOn(console, 'log').mockImplementation(() => undefined),
      error: vi.spyOn(console, 'error').mockImplementation(() => undefined),
    };
  };

  it('prints log messages in development', () => {
    const { logger, log } = setUp('development');
    logger.log('ready', { count: 1 });
    expect(log).toHaveBeenCalledExactlyOnceWith('ready', { count: 1 });
  });

  it('suppresses log messages in production', () => {
    const { logger, log } = setUp('production');
    logger.log('ready');
    expect(log).not.toHaveBeenCalled();
  });

  it.each(['development', 'production'] as const)('prints errors in %s', (name) => {
    const { logger, error } = setUp(name);
    logger.error('broken');
    expect(error).toHaveBeenCalledExactlyOnceWith('broken');
  });
});
