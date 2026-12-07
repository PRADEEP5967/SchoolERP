import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LibraryManagement } from './library-management';

describe('LibraryManagement', () => {
  let component: LibraryManagement;
  let fixture: ComponentFixture<LibraryManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LibraryManagement],
    }).compileComponents();

    fixture = TestBed.createComponent(LibraryManagement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
