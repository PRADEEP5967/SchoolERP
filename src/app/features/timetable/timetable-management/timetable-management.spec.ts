import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimetableManagement } from './timetable-management';

describe('TimetableManagement', () => {
  let component: TimetableManagement;
  let fixture: ComponentFixture<TimetableManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimetableManagement],
    }).compileComponents();

    fixture = TestBed.createComponent(TimetableManagement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
