
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import {
  DashboardService,
  DashboardData
} from '../../Core/Services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class DashboardComponent implements OnInit {

  private dashboardService = inject(DashboardService);
  private changeDetectorRef = inject(ChangeDetectorRef);

  dashboardData: DashboardData | null = null;

  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.dashboardService.getDashboardData().subscribe({
      next: (response) => {
        console.log('Dashboard API Response:', response);

        this.dashboardData = response;
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error) => {
        console.error('Dashboard Loading Error:', error);

        this.errorMessage = 'Unable to load dashboard data.';
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      }
    });
  }

  retry(): void {
    this.loadDashboard();
  }

  get attendancePercentage(): number {
    if (!this.dashboardData) return 0;

    const { present, absent, leave } = this.dashboardData.attendance;
    const total = present + absent + leave;

    return total === 0 ? 0 : Math.round((present / total) * 100);
  }

  getBarHeight(value: number): string {
    const enrollments = this.dashboardData?.enrollmentData ?? [];
    const maximum = Math.max(...enrollments.map(item => item.students), 1);

    return `${Math.round((value / maximum) * 100)}%`;
  }
}
