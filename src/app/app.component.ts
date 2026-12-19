import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { openProfilerConfig } from '@open-profiler/config/open-profiler.config';
import { ThemeService } from '@open-profiler/services/theme.service';

/** The app shell: sets up the theme and colors once, then lets the router pick the page. */
@Component({
  standalone: true,
  selector: 'open-profiler-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class AppComponent implements OnInit {
  private readonly theme = inject(ThemeService);

  ngOnInit(): void {
    this.theme.init(openProfilerConfig);
  }
}
