import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';

import {
  TimetableEntry,
  TimetableResponse
} from '../Models/timetable.model';

@Injectable({
  providedIn: 'root'
})
export class TimetableService {

  private http = inject(HttpClient);

  private readonly dataUrl = '/assets/data/timetable.json';
  private readonly storageKey = 'school_management_timetable';

  private entries: TimetableEntry[] = [];
  private isLoaded = false;

  getTimetable(): Observable<TimetableResponse> {

    if (this.isLoaded) {
      return of({ timetable: this.entries });
    }

    const saved = localStorage.getItem(this.storageKey);

    if (saved) {
      try {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          this.entries = parsed as TimetableEntry[];
          this.isLoaded = true;
          return of({ timetable: this.entries });
        }
      } catch {
        localStorage.removeItem(this.storageKey);
      }
    }

    return this.http.get<TimetableResponse>(this.dataUrl).pipe(
      tap(response => {
        this.entries = response.timetable ?? [];
        this.isLoaded = true;
        this.saveToStorage();
      })
    );
  }

  getEntries(): TimetableEntry[] {
    return [...this.entries];
  }

  addEntry(entry: TimetableEntry): void {
    this.entries = [...this.entries, entry];
    this.saveToStorage();
  }

  updateEntry(updatedEntry: TimetableEntry): boolean {

    const index = this.entries.findIndex(
      entry => entry.id === updatedEntry.id
    );

    if (index === -1) return false;

    this.entries = this.entries.map(entry =>
      entry.id === updatedEntry.id ? updatedEntry : entry
    );

    this.saveToStorage();
    return true;
  }

  deleteEntry(id: number): boolean {

    const exists = this.entries.some(entry => entry.id === id);

    if (!exists) return false;

    this.entries = this.entries.filter(entry => entry.id !== id);
    this.saveToStorage();

    return true;
  }

  private saveToStorage(): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(this.entries)
    );
  }
}
