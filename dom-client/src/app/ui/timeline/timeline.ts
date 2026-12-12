import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';

export interface TimelineEntry {
  /** ISO calendar date, such as '2026-12-12'. */
  date: string;
  title: string;
  /** One string per paragraph. */
  body: string[];
}

/** Dated cards along a line, in the order given: pass the newest first. */
@Component({
  imports: [DatePipe],
  selector: 'app-timeline',
  styleUrl: './timeline.css',
  templateUrl: './timeline.html',
})
export class Timeline {
  readonly entries = input.required<readonly TimelineEntry[]>();
  /** The level of each card's title: one below the heading the timeline sits under. */
  readonly headingLevel = input<2 | 3>(3);
}
