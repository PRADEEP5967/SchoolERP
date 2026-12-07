
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, tap } from 'rxjs';

import {
  Announcement,
  AnnouncementResponse
} from '../Models/announcement.model';

@Injectable({
  providedIn: 'root'
})
export class AnnouncementService {
  private http = inject(HttpClient);

  private readonly dataUrl = '/assets/data/announcements.json';
  private readonly storageKey = 'school_management_announcements';

  private announcementsSubject = new BehaviorSubject<Announcement[]>([]);
  private isLoaded = false;

  getAnnouncements(): Observable<AnnouncementResponse> {
    if (this.isLoaded) {
      return of({ announcements: this.announcementsSubject.value });
    }

    const storedData = this.readFromStorage();

    if (storedData !== null) {
      this.announcementsSubject.next(storedData);
      this.isLoaded = true;

      return of({ announcements: storedData });
    }

    return this.http.get<AnnouncementResponse>(this.dataUrl).pipe(
      tap(response => {
        const announcements = response.announcements ?? [];
        this.announcementsSubject.next(announcements);
        this.saveToStorage();
        this.isLoaded = true;
      })
    );
  }

  getAnnouncementsFromStore(): Observable<Announcement[]> {
    return this.announcementsSubject.asObservable();
  }

  addAnnouncement(announcement: Announcement): void {
    this.announcementsSubject.next([
      announcement,
      ...this.announcementsSubject.value
    ]);

    this.saveToStorage();
  }

  updateAnnouncement(updated: Announcement): boolean {
    const announcements = [...this.announcementsSubject.value];
    const index = announcements.findIndex(item => item.id === updated.id);

    if (index === -1) return false;

    announcements[index] = updated;
    this.announcementsSubject.next(announcements);
    this.saveToStorage();

    return true;
  }

  deleteAnnouncement(id: number): boolean {
    const announcements = this.announcementsSubject.value;
    const exists = announcements.some(item => item.id === id);

    if (!exists) return false;

    this.announcementsSubject.next(
      announcements.filter(item => item.id !== id)
    );

    this.saveToStorage();
    return true;
  }

  toggleReadStatus(id: number): boolean {
    const announcement = this.announcementsSubject.value.find(
      item => item.id === id
    );

    if (!announcement) return false;

    return this.updateAnnouncement({
      ...announcement,
      isRead: !announcement.isRead
    });
  }

  private readFromStorage(): Announcement[] | null {
    try {
      const stored = localStorage.getItem(this.storageKey);

      if (stored === null) return null;

      const parsed: unknown = JSON.parse(stored);

      return Array.isArray(parsed) ? parsed as Announcement[] : null;
    } catch {
      return null;
    }
  }

  private saveToStorage(): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(this.announcementsSubject.value)
    );
  }
}
