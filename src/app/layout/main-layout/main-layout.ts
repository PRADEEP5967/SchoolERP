import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

interface MenuItem {
  name: string;
  icon: string;
  route: string;
  disabled?: boolean;
}

@Component({
  imports: [
     MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  selector: 'app-main-layout',
  styleUrl: './main-layout.scss',
  templateUrl: './main-layout.html',
})
export class MainLayout {
   isSidebarOpen = true;
   menuItems: MenuItem[] = [
  { name: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
  { name: 'Students', icon: 'groups', route: '/students',  },
  { name: 'Teachers', icon: 'person', route: '/teachers',  },
  { name: 'Classes', icon: 'class', route: '/classes',  },
  { name: 'Subjects', icon: 'menu_book', route: '/subjects',  },
  { name: 'Attendance', icon: 'event_available', route: '/attendance',  },
  { name: 'Fees', icon: 'payments', route: '/fees', },
  { name: 'Exams', icon: 'assignment', route: '/exams', },
  { name: 'Timetable', icon: 'calendar_month', route: '/timetable', },
  { name: 'Reports', icon: 'bar_chart', route: '/reports',  },
  { name: 'Settings', icon: 'settings', route: '/settings', disabled: true },
  { name : 'Parents', icon: 'supervisor_account', route: '/parents',  },
  { name: 'Marks', icon: 'grading', route: '/marks',  },
  { name: 'Announcements', icon: 'campaign', route: '/announcements',  },
  { name: 'library', icon: 'library',route: '/library', },
];
}
