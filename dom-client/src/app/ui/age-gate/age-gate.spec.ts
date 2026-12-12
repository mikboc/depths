import { TestBed } from '@angular/core/testing';
import { AppState } from '../../services/app-state';
import { StorageReader } from '../../utilities/storage-reader';
import { AgeGate, BROWSER_LOCATION, REFUSAL_URL } from './age-gate';

describe('AgeGate', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  const render = async () => {
    const replace = vi.fn();
    TestBed.configureTestingModule({
      providers: [{ provide: BROWSER_LOCATION, useValue: { replace } }],
    });
    const fixture = TestBed.createComponent(AgeGate);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    return {
      replace,
      element,
      consent: TestBed.inject(AppState).consent,
      submit: async (birthdate: string) => {
        const input = element.querySelector('input')!;
        input.value = birthdate;
        input.dispatchEvent(new InputEvent('input'));
        element.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
        await fixture.whenStable();
      },
    };
  };

  it('lets an adult in and remembers only the consent', async () => {
    const { consent, replace, submit } = await render();
    await submit('31121990');
    expect(consent()).toBe(true);
    expect(new StorageReader().getStorage()).toEqual({ kind: 'Ok', consented: true });
    expect(JSON.stringify({ ...localStorage })).not.toContain('1990');
    expect(replace).not.toHaveBeenCalled();
  });

  it('lets an adult in when storage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    const { consent, submit } = await render();
    await submit('31121990');
    expect(consent()).toBe(true);
  });

  it('sends a minor away and stores nothing', async () => {
    const { consent, replace, submit } = await render();
    await submit(`0101${new Date().getFullYear() - 10}`);
    expect(replace).toHaveBeenCalledExactlyOnceWith(REFUSAL_URL);
    expect(consent()).toBe(false);
    expect(localStorage.length).toBe(0);
  });

  it('sends away anyone who refuses', async () => {
    const { consent, element, replace } = await render();
    element.querySelector<HTMLButtonElement>('button[type="button"]')!.click();
    expect(replace).toHaveBeenCalledExactlyOnceWith(REFUSAL_URL);
    expect(consent()).toBe(false);
  });

  it.each([
    ['', 'Enter your date of birth.'],
    ['3112', 'Enter the full date as DD/MM/YYYY.'],
    ['31121890', 'Check the year.'],
    ['31129999', 'This date is in the future.'],
  ])('asks again for %j instead of sending anyone away', async (birthdate, message) => {
    const { consent, element, replace, submit } = await render();
    await submit(birthdate);
    expect(element.querySelector('[role="alert"]')?.textContent).toContain(message);
    expect(consent()).toBe(false);
    expect(replace).not.toHaveBeenCalled();
  });
});
