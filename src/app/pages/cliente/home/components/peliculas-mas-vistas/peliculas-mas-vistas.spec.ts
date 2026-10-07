import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PeliculasMasVistas } from './peliculas-mas-vistas';

describe('PeliculasMasVistas', () => {
  let component: PeliculasMasVistas;
  let fixture: ComponentFixture<PeliculasMasVistas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PeliculasMasVistas],
    }).compileComponents();

    fixture = TestBed.createComponent(PeliculasMasVistas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
