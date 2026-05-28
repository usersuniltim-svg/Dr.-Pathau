import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock dependencies
vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(),
}));

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(),
  doc: vi.fn(),
  getDocFromServer: vi.fn(),
  setDoc: vi.fn(),
  getDoc: vi.fn(),
  serverTimestamp: vi.fn(),
}));

vi.mock('firebase/auth', () => {
  return {
    getAuth: vi.fn(() => ({
      currentUser: null,
    })),
    GoogleAuthProvider: vi.fn(),
    signInWithPopup: vi.fn(),
    createUserWithEmailAndPassword: vi.fn(),
    signInWithEmailAndPassword: vi.fn(),
    updateProfile: vi.fn(),
    sendEmailVerification: vi.fn(),
  };
});

import { handleFirestoreError, OperationType, auth } from './firebase';

describe('handleFirestoreError', () => {
  let consoleErrorSpy: any;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    // Reset auth mock state to null
    Object.defineProperty(auth, 'currentUser', {
      value: null,
      writable: true
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should format standard Error correctly when currentUser is null', () => {
    const error = new Error('Test standard error');

    let caughtError;
    try {
      handleFirestoreError(error, OperationType.GET, 'test/path');
    } catch (e) {
      caughtError = e;
    }

    expect(caughtError).toBeInstanceOf(Error);
    const errObj = JSON.parse((caughtError as Error).message);

    expect(errObj).toEqual({
      error: 'Test standard error',
      operationType: OperationType.GET,
      path: 'test/path',
      authInfo: {
        userId: undefined,
        email: undefined,
        emailVerified: undefined,
        isAnonymous: undefined,
        tenantId: undefined,
        providerInfo: [],
      }
    });

    expect(consoleErrorSpy).toHaveBeenCalledWith('Firestore Error: ', JSON.stringify(errObj));
  });

  it('should format non-Error objects correctly', () => {
    const error = 'String error message';

    let caughtError;
    try {
      handleFirestoreError(error, OperationType.CREATE, null);
    } catch (e) {
      caughtError = e;
    }

    expect(caughtError).toBeInstanceOf(Error);
    const errObj = JSON.parse((caughtError as Error).message);

    expect(errObj).toEqual({
      error: 'String error message',
      operationType: OperationType.CREATE,
      path: null,
      authInfo: {
        userId: undefined,
        email: undefined,
        emailVerified: undefined,
        isAnonymous: undefined,
        tenantId: undefined,
        providerInfo: [],
      }
    });
  });

  it('should include currentUser data when present', () => {
    Object.defineProperty(auth, 'currentUser', {
      value: {
        uid: 'user123',
        email: 'test@example.com',
        emailVerified: true,
        isAnonymous: false,
        tenantId: 'tenant456',
        providerData: [
          { providerId: 'google.com', email: 'test@example.com' },
          { providerId: 'password', email: 'test@example.com' }
        ]
      },
      writable: true
    });

    const error = new Error('Permission denied');

    let caughtError;
    try {
      handleFirestoreError(error, OperationType.WRITE, 'users/user123');
    } catch (e) {
      caughtError = e;
    }

    expect(caughtError).toBeInstanceOf(Error);
    const errObj = JSON.parse((caughtError as Error).message);

    expect(errObj).toEqual({
      error: 'Permission denied',
      operationType: OperationType.WRITE,
      path: 'users/user123',
      authInfo: {
        userId: 'user123',
        email: 'test@example.com',
        emailVerified: true,
        isAnonymous: false,
        tenantId: 'tenant456',
        providerInfo: [
          { providerId: 'google.com', email: 'test@example.com' },
          { providerId: 'password', email: 'test@example.com' }
        ],
      }
    });
  });

  it('should handle currentUser with empty providerData', () => {
     Object.defineProperty(auth, 'currentUser', {
      value: {
        uid: 'user123',
        providerData: null // simulating null/undefined providerData
      },
      writable: true
    });

    const error = new Error('Permission denied');

    let caughtError;
    try {
      handleFirestoreError(error, OperationType.DELETE, 'users/user123');
    } catch (e) {
      caughtError = e;
    }

    const errObj = JSON.parse((caughtError as Error).message);
    expect(errObj.authInfo.providerInfo).toEqual([]);
  });
});
