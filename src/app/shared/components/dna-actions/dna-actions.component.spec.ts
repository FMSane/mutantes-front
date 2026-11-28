import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DnaActionsComponent } from './dna-actions.component';

describe('DnaActionsComponent', () => {
  let component: DnaActionsComponent;
  let fixture: ComponentFixture<DnaActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DnaActionsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DnaActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
