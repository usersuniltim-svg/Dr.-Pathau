import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useReminderStore } from '../useReminderStore';
import { auth, handleFirestoreError, OperationType } from '../../lib/firebase';
import { onSnapshot, setDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';

vi.mock('../../lib/firebase', () => ({
  db: {},
  auth: {
    currentUser: null,
  },
  handleFirestoreError: vi.fn(),
  OperationType: { LIST: 'list', UPDATE: 'update', CREATE: 'create', DELETE: 'delete' },
}));

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  onSnapshot: vi.fn(),
  doc: vi.fn((db, path) => ({ db, path })),
  setDoc: vi.fn(),
  updateDoc: vi.fn(),
  deleteDoc: vi.fn(),
  query: vi.fn(),
  orderBy: vi.fn(),
  serverTimestamp: vi.fn(() => 'mocked_timestamp'),
}));

describe('useReminderStore', () => {
  beforeEach(() => {
    useReminderStore.setState({
      medicines: [],
      isLoading: true,
      error: null,
    });
    vi.clearAllMocks();
    (auth as any).currentUser = null;
  });

  it('should initialize with correct default state', () => {
    const state = useReminderStore.getState();
    expect(state.medicines).toEqual([]);
    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('subscribe should handle unauthenticated user correctly', () => {
    const state = useReminderStore.getState();

    // Auth is mocked to return currentUser: null
    const unsubscribe = state.subscribe();

    // Should return a no-op function
    expect(typeof unsubscribe).toBe('function');

    // Should update state to set isLoading: false
    const newState = useReminderStore.getState();
    expect(newState.isLoading).toBe(false);
    expect(newState.medicines).toEqual([]);
  });

  it('subscribe should handle authenticated user and handle snapshot correctly', () => {
    (auth as any).currentUser = { uid: 'user123' };

    const mockUnsubscribe = vi.fn();
    (onSnapshot as any).mockImplementation((query: any, callback: any) => {
      // Simulate an initial empty snapshot
      callback({
        docs: []
      });
      return mockUnsubscribe;
    });

    const state = useReminderStore.getState();
    const unsubscribe = state.subscribe();

    expect(typeof unsubscribe).toBe('function');

    const newState = useReminderStore.getState();
    expect(newState.isLoading).toBe(false);
    expect(newState.medicines).toEqual([]);
  });

  it('subscribe should map snapshot docs to medicines correctly', () => {
    (auth as any).currentUser = { uid: 'user123' };

    const mockUnsubscribe = vi.fn();
    (onSnapshot as any).mockImplementation((query: any, callback: any) => {
      callback({
        docs: [
          {
            id: 'med1',
            data: () => ({ name: 'Aspirin', dosage: '100mg' })
          },
          {
            id: 'med2',
            data: () => ({ name: 'Ibuprofen', dosage: '200mg' })
          }
        ]
      });
      return mockUnsubscribe;
    });

    useReminderStore.getState().subscribe();

    const newState = useReminderStore.getState();
    expect(newState.isLoading).toBe(false);
    expect(newState.medicines).toEqual([
      { id: 'med1', name: 'Aspirin', dosage: '100mg' },
      { id: 'med2', name: 'Ibuprofen', dosage: '200mg' }
    ]);
  });

  it('subscribe should handle firestore error correctly', () => {
    (auth as any).currentUser = { uid: 'user123' };

    (onSnapshot as any).mockImplementation((query: any, callback: any, errorCallback: any) => {
      errorCallback(new Error('Permission denied'));
      return vi.fn();
    });

    useReminderStore.getState().subscribe();

    const newState = useReminderStore.getState();
    expect(newState.isLoading).toBe(false);
    expect(newState.error).toBe('Permission denied');
  });

  describe('toggleMedicine', () => {
    it('should do nothing if user is unauthenticated', async () => {
      useReminderStore.setState({ medicines: [{ id: 'med1', name: 'Aspirin', dosage: '100mg', time: '10:00', taken: false, userId: 'user123' }] });
      await useReminderStore.getState().toggleMedicine('med1');

      expect(updateDoc).not.toHaveBeenCalled();
    });

    it('should do nothing if medicine is not found', async () => {
      (auth as any).currentUser = { uid: 'user123' };
      useReminderStore.setState({ medicines: [] });
      await useReminderStore.getState().toggleMedicine('med1');

      expect(updateDoc).not.toHaveBeenCalled();
    });

    it('should update medicine taken status if found', async () => {
      (auth as any).currentUser = { uid: 'user123' };
      useReminderStore.setState({ medicines: [{ id: 'med1', name: 'Aspirin', dosage: '100mg', time: '10:00', taken: false, userId: 'user123' }] });

      await useReminderStore.getState().toggleMedicine('med1');

      expect(updateDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: 'users/user123/reminders/med1' }),
        {
          taken: true,
          updatedAt: 'mocked_timestamp'
        }
      );
    });

    it('should call handleFirestoreError on failure', async () => {
      (auth as any).currentUser = { uid: 'user123' };
      useReminderStore.setState({ medicines: [{ id: 'med1', name: 'Aspirin', dosage: '100mg', time: '10:00', taken: false, userId: 'user123' }] });

      (updateDoc as any).mockRejectedValueOnce(new Error('Update failed'));

      await useReminderStore.getState().toggleMedicine('med1');

      expect(handleFirestoreError).toHaveBeenCalledWith(
        new Error('Update failed'),
        OperationType.UPDATE,
        'users/user123/reminders/med1'
      );
    });
  });

  describe('addMedicine', () => {
    let mathRandomSpy: any;

    beforeEach(() => {
      mathRandomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.123456789);
    });

    afterEach(() => {
      mathRandomSpy.mockRestore();
    });

    it('should do nothing if user is unauthenticated', async () => {
      await useReminderStore.getState().addMedicine({ name: 'Aspirin', dosage: '100mg', time: '10:00' });

      expect(setDoc).not.toHaveBeenCalled();
    });

    it('should set doc correctly if user is authenticated', async () => {
      (auth as any).currentUser = { uid: 'user123' };

      const expectedId = Math.random().toString(36).substring(2, 9);

      await useReminderStore.getState().addMedicine({ name: 'Aspirin', dosage: '100mg', time: '10:00' });

      expect(setDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: `users/user123/reminders/${expectedId}` }),
        {
          name: 'Aspirin',
          dosage: '100mg',
          time: '10:00',
          id: expectedId,
          userId: 'user123',
          taken: false,
          createdAt: 'mocked_timestamp',
          updatedAt: 'mocked_timestamp'
        }
      );
    });

    it('should call handleFirestoreError on failure', async () => {
      (auth as any).currentUser = { uid: 'user123' };

      const expectedId = Math.random().toString(36).substring(2, 9);

      (setDoc as any).mockRejectedValueOnce(new Error('Add failed'));

      await useReminderStore.getState().addMedicine({ name: 'Aspirin', dosage: '100mg', time: '10:00' });

      expect(handleFirestoreError).toHaveBeenCalledWith(
        new Error('Add failed'),
        OperationType.CREATE,
        `users/user123/reminders/${expectedId}`
      );
    });
  });

  describe('deleteMedicine', () => {
    it('should do nothing if user is unauthenticated', async () => {
      await useReminderStore.getState().deleteMedicine('med1');

      expect(deleteDoc).not.toHaveBeenCalled();
    });

    it('should delete doc correctly if user is authenticated', async () => {
      (auth as any).currentUser = { uid: 'user123' };

      await useReminderStore.getState().deleteMedicine('med1');

      expect(deleteDoc).toHaveBeenCalledWith(
        expect.objectContaining({ path: 'users/user123/reminders/med1' })
      );
    });

    it('should call handleFirestoreError on failure', async () => {
      (auth as any).currentUser = { uid: 'user123' };

      (deleteDoc as any).mockRejectedValueOnce(new Error('Delete failed'));

      await useReminderStore.getState().deleteMedicine('med1');

      expect(handleFirestoreError).toHaveBeenCalledWith(
        new Error('Delete failed'),
        OperationType.DELETE,
        'users/user123/reminders/med1'
      );
    });
  });
});
