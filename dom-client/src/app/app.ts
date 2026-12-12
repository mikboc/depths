import { NgOptimizedImage } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

interface MenuItem {
  /** Absolute path of the page, as registered in `pages/page.routes.ts`. */
  reference: string;
  label: string;
}

@Component({
  imports: [NgOptimizedImage, RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly menu = signal<MenuItem[]>([
    { reference: '/p/home', label: 'News and Updates' },
    { reference: '/p/dom', label: 'Play DOM' },
  ]);
}
