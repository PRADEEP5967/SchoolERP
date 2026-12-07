import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import {
  AttendanceRecord
} from '../Models/attendance.model';

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {

  private readonly storageKey = 'school_management_attendance';

  private attendanceSubject = new BehaviorSubject<AttendanceRecord[]>(
    this.loadFromStorage()
  );

  getRecords(): AttendanceRecord[] {
    return this.attendanceSubject.value;
  }

  getRecordsFor(
    date: string,
    className: string,
    section: string
  ): AttendanceRecord[] {

    return this.attendanceSubject.value.filter(record =>
      record.date === date &&
      record.className === className &&
      record.section === section
    );
  }

  saveAttendance(records: AttendanceRecord[]): void {

    const existingRecords = this.attendanceSubject.value;

    const updatedRecords = [...existingRecords];

    records.forEach(record => {

      const index = updatedRecords.findIndex(item =>
        item.date === record.date &&
        item.studentId === record.studentId
      );

      if (index >= 0) {
        updatedRecords[index] = record;
      } else {
        updatedRecords.push(record);
      }

    });

    this.attendanceSubject.next(updatedRecords);
    this.saveToStorage(updatedRecords);
  }

  removeAttendance(
    date: string,
    studentId: number
  ): void {

    const updatedRecords = this.attendanceSubject.value.filter(record =>
      !(record.date === date && record.studentId === studentId)
    );

    this.attendanceSubject.next(updatedRecords);
    this.saveToStorage(updatedRecords);
  }

  private loadFromStorage(): AttendanceRecord[] {

    const savedData = localStorage.getItem(this.storageKey);

    if (!savedData) {
      return [];
    }

    try {
      const records: unknown = JSON.parse(savedData);

      return Array.isArray(records)
        ? records as AttendanceRecord[]
        : [];

    } catch (error) {
      console.error('Invalid attendance data:', error);
      localStorage.removeItem(this.storageKey);
      return [];
    }
  }

  private saveToStorage(records: AttendanceRecord[]): void {

    localStorage.setItem(
      this.storageKey,
      JSON.stringify(records)
    );
  }
}
