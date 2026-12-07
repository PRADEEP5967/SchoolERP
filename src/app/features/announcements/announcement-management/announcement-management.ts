
import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  Announcement,
  AnnouncementAudience,
  AnnouncementPriority
} from '../../../Core/Models/announcement.model';

import { AnnouncementService } from '../../../Core/Services/announcement.service';

@Component({
  selector: 'app-announcement-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './announcement-management.html',
  styleUrl: './announcement-management.scss'
})
export class AnnouncementManagementComponent implements OnInit {
  private announcementService = inject(AnnouncementService);
  private changeDetectorRef = inject(ChangeDetectorRef);

  announcements: Announcement[] = [];

  isLoading = true;
  errorMessage = '';

  searchText = '';
  audienceFilter = 'All';
  priorityFilter = 'All';
  statusFilter = 'All';

  isFormOpen = false;
  isEditMode = false;
  editingId: number | null = null;

  formError = '';

  form = this.getEmptyForm();

  ngOnInit(): void {
    this.loadAnnouncements();
  }

  private getEmptyForm() {
    return {
      title: '',
      message: '',
      audience: 'Everyone' as AnnouncementAudience,
      priority: 'Medium' as AnnouncementPriority,
      publishDate: this.getToday(),
      expiryDate: ''
    };
  }

  private getToday(): string {
    const today = new Date();

    return [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');
  }

  loadAnnouncements(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.announcementService.getAnnouncements().subscribe({
      next: response => {
        this.announcements = response.announcements;
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Unable to load announcements. Please try again.';
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      }
    });
  }

  get filteredAnnouncements(): Announcement[] {
    const search = this.searchText.trim().toLowerCase();

    return this.announcements.filter(item => {
      const matchesSearch =
        !search ||
        item.title.toLowerCase().includes(search) ||
        item.message.toLowerCase().includes(search);

      const matchesAudience =
        this.audienceFilter === 'All' ||
        item.audience === this.audienceFilter;

      const matchesPriority =
        this.priorityFilter === 'All' ||
        item.priority === this.priorityFilter;

      const status = item.isPublished ? 'Published' : 'Draft';

      const matchesStatus =
        this.statusFilter === 'All' ||
        status === this.statusFilter;

      return (
        matchesSearch &&
        matchesAudience &&
        matchesPriority &&
        matchesStatus
      );
    });
  }

  get totalAnnouncements(): number {
    return this.announcements.length;
  }

  get publishedCount(): number {
    return this.announcements.filter(item => item.isPublished).length;
  }

  get draftCount(): number {
    return this.announcements.filter(item => !item.isPublished).length;
  }

  get unreadCount(): number {
    return this.announcements.filter(item => !item.isRead).length;
  }

  openAddForm(): void {
    this.isEditMode = false;
    this.editingId = null;
    this.form = this.getEmptyForm();
    this.formError = '';
    this.isFormOpen = true;
  }

  openEditForm(item: Announcement): void {
    this.isEditMode = true;
    this.editingId = item.id;

    this.form = {
      title: item.title,
      message: item.message,
      audience: item.audience,
      priority: item.priority,
      publishDate: item.publishDate,
      expiryDate: item.expiryDate
    };

    this.formError = '';
    this.isFormOpen = true;
  }

  closeForm(): void {
    this.isFormOpen = false;
    this.formError = '';
  }

  saveAnnouncement(): void {
    this.formError = '';

    const title = this.form.title.trim();
    const message = this.form.message.trim();

    if (!title || !message || !this.form.publishDate || !this.form.expiryDate) {
      this.formError = 'Please complete all required fields.';
      return;
    }

    if (this.form.expiryDate < this.form.publishDate) {
      this.formError = 'Expiry date cannot be before the publish date.';
      return;
    }

    if (this.isEditMode && this.editingId !== null) {
      const existing = this.announcements.find(
        item => item.id === this.editingId
      );

      if (!existing) {
        this.formError = 'Announcement not found.';
        return;
      }

      const updated: Announcement = {
        ...existing,
        ...this.form,
        title,
        message
      };

      if (!this.announcementService.updateAnnouncement(updated)) {
        this.formError = 'Unable to update announcement.';
        return;
      }
    } else {
      const announcement: Announcement = {
        id: Date.now(),
        ...this.form,
        title,
        message,
        isPublished: false,
        isRead: false,
        createdAt: new Date().toISOString()
      };

      this.announcementService.addAnnouncement(announcement);
    }

    this.announcements = [...this.announcements];
    this.closeForm();
  }

  togglePublish(item: Announcement): void {
    const updated: Announcement = {
      ...item,
      isPublished: !item.isPublished
    };

    if (this.announcementService.updateAnnouncement(updated)) {
      this.announcements = this.announcements.map(existing =>
        existing.id === item.id ? updated : existing
      );
    }
  }


  toggleRead(item: Announcement): void {
    if (this.announcementService.toggleReadStatus(item.id)) {
      this.announcements = this.announcements.map(existing =>
        existing.id === item.id
          ? { ...existing, isRead: !existing.isRead }
          : existing
      );
    }
  }

  deleteAnnouncement(item: Announcement): void {
    const confirmed = window.confirm(
      `Delete "${item.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    if (this.announcementService.deleteAnnouncement(item.id)) {
      this.announcements = this.announcements.filter(
        existing => existing.id !== item.id
      );
    }
  }

  trackById(_: number, item: Announcement): number {
    return item.id;
  }
}
