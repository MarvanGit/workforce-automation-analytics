import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { apiErrorMessage } from '../../core/api/api-error-message';
import { currentWeekStart, weekStartForDate } from '../../core/dates/planning-week';
import {
  AvailabilityDaySummary,
  AvailabilityImportResponse,
  AvailabilityPreviewResponse,
  EmployeeResponse,
  SchedulingApiService
} from '../../core/api/scheduling-api.service';

@Component({
  selector: 'app-imports-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './imports-page.component.html'
})
export class ImportsPageComponent implements OnInit {
  private readonly schedulingApi = inject(SchedulingApiService);

  weekStart = currentWeekStart();
  employees: EmployeeResponse[] = [];
  availabilityDays: AvailabilityDaySummary[] = [];
  preview: AvailabilityPreviewResponse | null = null;
  importResult: AvailabilityImportResponse | null = null;
  isLoading = false;
  message = 'Ready';
  errorMessage = '';

  get statusText(): string {
    if (this.isLoading) {
      return 'Working...';
    }

    return this.errorMessage || this.message;
  }

  get refreshButtonText(): string {
    return this.isLoading ? 'Loading' : 'Refresh';
  }

  get importButtonText(): string {
    return this.isLoading ? 'Importing' : 'Import';
  }

  get previewButtonText(): string {
    return this.isLoading ? 'Checking' : 'Preview';
  }

  get canImport(): boolean {
    return (
      !this.isLoading &&
      this.preview !== null &&
      this.preview.error_count === 0 &&
      this.preview.row_count > 0
    );
  }

  get totalAvailableEmployees(): number {
    let total = 0;

    for (const day of this.availabilityDays) {
      total += day.available_employee_count;
    }

    return total;
  }

  async ngOnInit(): Promise<void> {
    await this.refreshPage();
  }

  async refreshPage(): Promise<void> {
    await this.runAction('Import page loaded', async () => {
      await this.loadPageData();
    });
  }

  async importAvailability(): Promise<void> {
    await this.runAction('Availability imported', async () => {
      this.importResult = await this.schedulingApi.importAvailability(this.weekStart);
      await this.loadPageData();
    });
  }

  async previewAvailability(): Promise<void> {
    await this.runAction('Sheet preview loaded', async () => {
      this.preview = await this.schedulingApi.previewAvailability(this.weekStart);
      this.importResult = null;
    });
  }

  changeWeekStart(value: string): void {
    this.weekStart = weekStartForDate(value);
    this.preview = null;
    this.importResult = null;
  }

  private async loadPageData(): Promise<void> {
    this.employees = await this.schedulingApi.loadEmployees();
    this.availabilityDays = await this.schedulingApi.loadAvailabilitySummary(
      this.weekStart
    );
  }

  private async runAction(
    successMessage: string,
    action: () => Promise<void>
  ): Promise<void> {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      await action();
      this.message = successMessage;
    } catch (error) {
      this.errorMessage = apiErrorMessage(error);
    } finally {
      this.isLoading = false;
    }
  }
}
