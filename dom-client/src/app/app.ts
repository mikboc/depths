import { NgOptimizedImage } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AppState } from './services/app-state';
import { AgeGate } from './ui/age-gate/age-gate';

interface MenuItem {
  /** Absolute path of the page, as registered in `pages/page.routes.ts`. */
  reference: string;
  label: string;
}

@Component({
  imports: [NgOptimizedImage, RouterLink, RouterLinkActive, RouterOutlet, AgeGate],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly consent = inject(AppState).consent;
  protected readonly menu = signal<MenuItem[]>([
    { reference: '/p/home', label: 'News' },
    { reference: '/p/changelog', label: 'Changelog' },
    { reference: '/p/dom', label: 'Play DOM' },
  ]);
}
