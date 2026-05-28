import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { testConnection } from './firebase';
import { getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Mock the firebase/app module
vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(),
}));

// Mock the firebase/auth module
vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(),
  GoogleAuthProvider: vi.fn(),
  signInWithPopup: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  updateProfile: vi.fn(),
  sendEmailVerification: vi.fn(),
}));

// Mock the firebase/firestore module
vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(),
  doc: vi.fn(),
  getDocFromServer: vi.fn(),
  setDoc: vi.fn(),
  getDoc: vi.fn(),
  serverTimestamp: vi.fn(),
}));

// Mock console methods
const originalConsoleInfo = console.info;
const originalConsoleWarn = console.warn;

describe('testConnection', () => {
  beforeEach(() => {
    console.info = vi.fn();
    console.warn = vi.fn();
    vi.clearAllMocks();

    // Store original config values we might want to change
    (global as any).originalProjectId = firebaseConfig.projectId;
    (global as any).originalApiKey = firebaseConfig.apiKey;
  });

  afterEach(() => {
    console.info = originalConsoleInfo;
    console.warn = originalConsoleWarn;

    // Restore config values
    firebaseConfig.projectId = (global as any).originalProjectId;
    firebaseConfig.apiKey = (global as any).originalApiKey;
  });

  it('should skip connection test if in placeholder mode (projectId)', async () => {
    firebaseConfig.projectId = 'remixed-123';
    await testConnection();
    expect(console.info).toHaveBeenCalledWith(
      expect.stringContaining("Firebase is in 'Demo Mode'")
    );
    expect(getDocFromServer).not.toHaveBeenCalled();
  });

  it('should skip connection test if in placeholder mode (apiKey)', async () => {
    firebaseConfig.apiKey = 'remixed-123';
    await testConnection();
    expect(console.info).toHaveBeenCalledWith(
      expect.stringContaining("Firebase is in 'Demo Mode'")
    );
    expect(getDocFromServer).not.toHaveBeenCalled();
  });

  it('should handle offline error successfully', async () => {
    // Ensure we're not in placeholder mode
    firebaseConfig.projectId = 'real-project-id';
    firebaseConfig.apiKey = 'real-api-key';

    const offlineError = new Error('Some error message stating the client is offline...');
    vi.mocked(getDocFromServer).mockRejectedValueOnce(offlineError);

    await testConnection();

    expect(getDocFromServer).toHaveBeenCalled();
    expect(console.warn).toHaveBeenCalledWith(
      "Firebase connection failed: The project may not have a Firestore database provisioned yet."
    );
  });

  it('should handle permission-denied error successfully', async () => {
    // Ensure we're not in placeholder mode
    firebaseConfig.projectId = 'real-project-id';
    firebaseConfig.apiKey = 'real-api-key';

    const permissionError = new Error('Some error message stating permission-denied...');
    vi.mocked(getDocFromServer).mockRejectedValueOnce(permissionError);

    await testConnection();

    expect(getDocFromServer).toHaveBeenCalled();
    expect(console.warn).toHaveBeenCalledWith(
      "Firebase connection failed: The project may not have a Firestore database provisioned yet."
    );
  });

  it('should ignore other errors', async () => {
    // Ensure we're not in placeholder mode
    firebaseConfig.projectId = 'real-project-id';
    firebaseConfig.apiKey = 'real-api-key';

    const otherError = new Error('Some other error');
    vi.mocked(getDocFromServer).mockRejectedValueOnce(otherError);

    await testConnection();

    expect(getDocFromServer).toHaveBeenCalled();
    expect(console.warn).not.toHaveBeenCalled();
  });
});
