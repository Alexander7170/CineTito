import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BtnMiPerfil } from './btn-mi-perfil';

describe('BtnMiPerfil', () => {
  let component: BtnMiPerfil;
  let fixture: ComponentFixture<BtnMiPerfil>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BtnMiPerfil],
    }).compileComponents();

    fixture = TestBed.createComponent(BtnMiPerfil);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
