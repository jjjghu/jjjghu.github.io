import { afterEach, expect, it, vi } from 'vitest';
import { storage } from './storage';

afterEach(() => vi.unstubAllGlobals());

it('keeps preferences usable when reads and writes are denied', () => {
  vi.stubGlobal('localStorage', {
    getItem() { throw new Error('denied'); },
    setItem() { throw new Error('quota'); },
    removeItem() { throw new Error('denied'); },
  });
  expect(storage.getItem('blocked')).toBeNull();
  expect(storage.setItem('blocked', 'true')).toBe(false);
  expect(storage.getItem('blocked')).toBe('true');
  storage.removeItem('blocked');
  expect(storage.getItem('blocked')).toBeNull();
});
