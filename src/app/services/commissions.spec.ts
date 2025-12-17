import { TestBed } from '@angular/core/testing';

import { Commissions } from './commissions';

describe('Commissions', () => {
  let service: Commissions;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Commissions);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
