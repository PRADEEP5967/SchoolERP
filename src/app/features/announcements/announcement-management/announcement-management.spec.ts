import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';

import { AnnouncementResponse } from '../../../Core/Models/announcement.model';
import { AnnouncementService } from '../../../Core/Services/announcement.service';
import { AnnouncementManagementComponent } from './announcement-management';

describe('AnnouncementManagementComponent', () => {
  let component: AnnouncementManagementComponent;
  let fixture: ComponentFixture<AnnouncementManagementComponent>;
  let announcementsSubject: Subject<AnnouncementResponse>;

  beforeEach(async () => {
    announcementsSubject = new Subject<AnnouncementResponse>();

    await TestBed.configureTestingModule({
      imports: [AnnouncementManagementComponent],
      providers: [
        {
          provide: AnnouncementService,
          useValue: {
            getAnnouncements: () => announcementsSubject.asObservable()
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AnnouncementManagementComponent);
    component = fixture.componentInstance;
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('updates the view after announcements load asynchronously', async () => {
    announcementsSubject.next({
      announcements: [
        {
          id: 1,
          title: 'School meeting',
          message: 'Meeting at 10 AM',
          audience: 'Everyone',
          priority: 'Medium',
          publishDate: '2026-12-04',
          expiryDate: '2026-12-10',
          isPublished: true,
          isRead: false,
          createdAt: '2026-12-04T00:00:00.000Z'
        }
      ]
    });

    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(component.isLoading).toBe(false);
    expect(compiled.textContent).toContain('School meeting');
  });
});
