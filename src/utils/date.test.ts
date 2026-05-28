import { describe, it, expect } from 'vitest';
import { formatDate } from './date';

describe('formatDate', () => {
  it('formats a date string with the default format (LL)', () => {
    const dateStr = '2023-10-25T10:00:00Z';
    expect(formatDate(dateStr)).toBe('October 25, 2023');
  });

  it('formats a Date object with the default format (LL)', () => {
    const dateObj = new Date('2023-10-25T10:00:00Z');
    expect(formatDate(dateObj)).toBe('October 25, 2023');
  });

  it('formats a date string with a custom format', () => {
    const dateStr = '2023-10-25T10:00:00Z';
    expect(formatDate(dateStr, 'YYYY-MM-DD')).toBe('2023-10-25');
  });

  it('formats a Date object with a custom format', () => {
    const dateObj = new Date('2023-10-25T10:00:00Z');
    expect(formatDate(dateObj, 'DD/MM/YYYY')).toBe('25/10/2023');
  });
});
