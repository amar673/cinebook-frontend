import { TestBed } from '@angular/core/testing';

import { TicketVerification } from './ticket-verification';

describe('TicketVerification', () => {
  let service: TicketVerification;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TicketVerification);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
