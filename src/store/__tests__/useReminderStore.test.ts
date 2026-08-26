import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({}))
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({ currentUser: { uid: 'test-user-123' } })),
  GoogleAuthProvider: vi.fn()
}));

const mockSetDoc = vi.fn().mockResolvedValue(undefined);
const mockDoc = vi.fn((_db, path) => ({ path }));

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({})),
  collection: vi.fn(),
  onSnapshot: vi.fn(),
  doc: (_db: any, path: string) => mockDoc(_db, path),
  setDoc: (...args: any[]) => mockSetDoc(...args),
  updateDoc: vi.fn(),
  deleteDoc: vi.fn(),
  query: vi.fn(),
  orderBy: vi.fn(),
  serverTimestamp: vi.fn(() => 'MOCK_TIMESTAMP'),
  getDocFromServer: vi.fn().mockResolvedValue({}),
  getDoc: vi.fn().mockResolvedValue({ exists: () => false })
}));

import { useReminderStore } from '../useReminderStore';

describe('useReminderStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('uses crypto.randomUUID() to generate UUID when adding a medicine', async () => {
    const randomUUIDSpy = vi.spyOn(crypto, 'randomUUID');

    await useReminderStore.getState().addMedicine({
      name: 'Aspirin',
      dosage: '100mg',
      time: '08:00'
    });

    expect(randomUUIDSpy).toHaveBeenCalled();
    const generatedId = randomUUIDSpy.mock.results[0].value;
    expect(typeof generatedId).toBe('string');
    expect(generatedId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);

    expect(mockSetDoc).toHaveBeenCalledWith(
      { path: `users/test-user-123/reminders/${generatedId}` },
      {
        name: 'Aspirin',
        dosage: '100mg',
        time: '08:00',
        id: generatedId,
        userId: 'test-user-123',
        taken: false,
        createdAt: 'MOCK_TIMESTAMP',
        updatedAt: 'MOCK_TIMESTAMP'
      }
    );
  });
});
