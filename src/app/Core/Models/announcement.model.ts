
export type AnnouncementPriority = 'Low' | 'Medium' | 'High';
export type AnnouncementAudience =
  | 'Everyone'
  | 'Students'
  | 'Teachers'
  | 'Parents';

export interface Announcement {
  id: number;
  title: string;
  message: string;
  audience: AnnouncementAudience;
  priority: AnnouncementPriority;
  publishDate: string;
  expiryDate: string;
  isPublished: boolean;
  isRead: boolean;
  createdAt: string;
}

export interface AnnouncementResponse {
  announcements: Announcement[];
}
