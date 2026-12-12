import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';

export interface NewsEntry {
  /** ISO calendar date, such as '2026-12-12'. */
  date: string;
  title: string;
  /** One string per paragraph. */
  body: string[];
}

/** One news post as a card. The list that holds it draws the timeline. */
@Component({
  imports: [DatePipe],
  selector: 'app-news-item',
  styles: ':host { display: block; }',
  template: `
    <article class="panel">
      <time class="eyebrow" [attr.datetime]="entry().date">{{
        entry().date | date: 'd MMMM y'
      }}</time>
      <h3>{{ entry().title }}</h3>
      @for (paragraph of entry().body; track $index) {
        <p>{{ paragraph }}</p>
      }
    </article>
  `,
})
export class NewsItem {
  readonly entry = input.required<NewsEntry>();
}
