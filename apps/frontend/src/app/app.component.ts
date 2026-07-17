import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { SchedulingApiService } from './core/api/scheduling-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  private readonly schedulingApi = inject(SchedulingApiService);

  environmentLabel = 'Connecting';

  async ngOnInit(): Promise<void> {
    try {
      const health = await this.schedulingApi.checkHealth();
      this.environmentLabel = this.titleCase(health.environment);
    } catch {
      this.environmentLabel = 'Offline';
    }
  }

  private titleCase(value: string): string {
    if (value === '') {
      return 'Unknown';
    }

    return value.charAt(0).toUpperCase() + value.slice(1);
  }
}
