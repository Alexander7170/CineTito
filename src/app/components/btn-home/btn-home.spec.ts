import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BtnHome } from './btn-home';

describe('BtnHome', () => {
  let component: BtnHome;
  let fixture: ComponentFixture<BtnHome>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BtnHome],
    }).compileComponents();

    fixture = TestBed.createComponent(BtnHome);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
