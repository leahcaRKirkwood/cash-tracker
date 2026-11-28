import { TestBed } from '@angular/core/testing';
import { Cash } from './cash';

describe('Cash', () => {
  let service: Cash;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Cash);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
