import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GridPainterComponent } from './grid-painter.component';

describe('GridPainterComponent', () => {
  let component: GridPainterComponent;
  let fixture: ComponentFixture<GridPainterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GridPainterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GridPainterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
