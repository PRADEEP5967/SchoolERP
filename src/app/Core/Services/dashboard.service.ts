import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';


export interface DashboardStat {
  title: string;
  value: number;
  change: string;
  icon: string;
  color: string;
}

export interface Enrollment {
  month: string;
  students: number;
}

export interface Attendance {
  present: number;
  absent: number;
  leave: number;
}

export interface RecentStudent {
  id: number;
  name: string;
  class: string;
  admissionDate: string;
  status: 'Active' | 'Pending';
}

export interface DashboardData {
  stats: DashboardStat[];
  enrollmentData: Enrollment[];
  attendance: Attendance;
  recentStudents: RecentStudent[];
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

   private http = inject(HttpClient);

  private readonly dataUrl = '/assets/data/dashboard.json';

  getDashboardData(): Observable<DashboardData> {
    return this.http.get<DashboardData>(this.dataUrl);
  }
}
