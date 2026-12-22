import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketVerification } from './ticket-verification';

describe('TicketVerification', () => {
  let component: TicketVerification;
  let fixture: ComponentFixture<TicketVerification>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TicketVerification],
    }).compileComponents();

    fixture = TestBed.createComponent(TicketVerification);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
