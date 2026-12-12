import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should list the news under its own heading', () => {
    const section = (fixture.nativeElement as HTMLElement).querySelector('.home--news');
    expect(section?.querySelector('h2')?.textContent).toBe('News');
    expect(section?.querySelectorAll('li app-news-item')).toHaveLength(1);
  });

  it('should link the hero button to the game', () => {
    const link = (fixture.nativeElement as HTMLElement).querySelector('.home--hero a');
    expect(link?.textContent).toBe('Play DOM');
    expect(link?.getAttribute('href')).toBe('/p/dom');
  });
});
