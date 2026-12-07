import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ParentManagement } from './parent-management';

describe('ParentManagement', () => {
  let component: ParentManagement;
  let fixture: ComponentFixture<ParentManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParentManagement],
    }).compileComponents();

    fixture = TestBed.createComponent(ParentManagement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
