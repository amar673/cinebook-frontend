import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TheatreList } from './theatre-list';

describe('TheatreList', () => {
  let component: TheatreList;
  let fixture: ComponentFixture<TheatreList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TheatreList],
    }).compileComponents();

    fixture = TestBed.createComponent(TheatreList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
