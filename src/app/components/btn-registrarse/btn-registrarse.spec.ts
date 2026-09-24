import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BtnRegistrarse } from './btn-registrarse';

describe('BtnRegistrarse', () => {
  let component: BtnRegistrarse;
  let fixture: ComponentFixture<BtnRegistrarse>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BtnRegistrarse],
    }).compileComponents();

    fixture = TestBed.createComponent(BtnRegistrarse);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
