import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import dayjs, { formatDate, getRelativeTime } from './date';

describe('date utils', () => {
  describe('formatDate', () => {
    it('formats date using default format (LL)', () => {
      // Assuming 'en' locale default which formats LL as "Month D, YYYY"
      const date = new Date('2023-01-15T12:00:00Z');
      expect(formatDate(date)).toBe(dayjs(date).format('LL'));
    });

    it('formats date using custom format', () => {
      const date = new Date('2023-01-15T12:00:00Z');
      expect(formatDate(date, 'YYYY-MM-DD')).toBe('2023-01-15');
    });
  });

  describe('getRelativeTime', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      // Set system time to a fixed date
      vi.setSystemTime(new Date('2023-05-15T12:00:00Z'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('returns "a few seconds ago" for a date just now', () => {
      const date = new Date('2023-05-15T11:59:50Z');
      expect(getRelativeTime(date)).toBe('a few seconds ago');
    });

    it('returns "a minute ago" for a date 1 minute ago', () => {
      const date = new Date('2023-05-15T11:59:00Z');
      expect(getRelativeTime(date)).toBe('a minute ago');
    });

    it('returns "an hour ago" for a date 1 hour ago', () => {
      const date = new Date('2023-05-15T11:00:00Z');
      expect(getRelativeTime(date)).toBe('an hour ago');
    });

    it('returns "a day ago" for a date 1 day ago', () => {
      const date = new Date('2023-05-14T12:00:00Z');
      expect(getRelativeTime(date)).toBe('a day ago');
    });

    it('returns "in a few seconds" for a future date', () => {
      const date = new Date('2023-05-15T12:00:10Z');
      expect(getRelativeTime(date)).toBe('in a few seconds');
    });
  });
});
