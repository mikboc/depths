import { Component, signal } from '@angular/core';
import { Timeline, TimelineEntry } from '../../ui/timeline/timeline';

@Component({
  imports: [Timeline],
  selector: 'app-changelog',
  styleUrl: './changelog.css',
  templateUrl: './changelog.html',
})
export class Changelog {
  /**
   * Newest first. Keep the entries in this file: it loads only after consent.
   * Nothing explicit goes in the repository, so explicit notes can't be written here.
   */
  protected readonly entries = signal<TimelineEntry[]>([
    {
      date: '2026-12-12',
      title: 'Lorem ipsum dolor sit amet',
      body: [
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
      ],
    },
  ]);
}
