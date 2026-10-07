import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GestionCandy } from './gestion-candy';

describe('GestionCandy', () => {
  let component: GestionCandy;
  let fixture: ComponentFixture<GestionCandy>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GestionCandy],
    }).compileComponents();

    fixture = TestBed.createComponent(GestionCandy);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
