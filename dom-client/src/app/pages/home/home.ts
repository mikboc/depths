import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '../../ui/button/button';
import { NewsEntry, NewsItem } from './news-item/news-item';

@Component({
  imports: [Button, NewsItem, RouterLink],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  /** Newest first. */
  protected readonly news = signal<NewsEntry[]>([
    {
      date: '2026-12-12',
      title: 'Lorem ipsum dolor sit amet',
      body: [
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
        'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
      ],
    },
  ]);
}
