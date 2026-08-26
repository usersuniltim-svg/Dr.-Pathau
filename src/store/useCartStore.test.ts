import { describe, it, expect, beforeEach, beforeAll } from 'vitest';

const storage: Record<string, string> = {};
const localStorageMock = {
  getItem: (key: string) => storage[key] ?? null,
  setItem: (key: string, value: string) => { storage[key] = value; },
  removeItem: (key: string) => { delete storage[key]; },
  clear: () => {
    for (const key in storage) {
      delete storage[key];
    }
  },
  length: 0,
  key: (_index: number) => null,
};

if (typeof globalThis.window === 'undefined') {
  (globalThis as any).window = globalThis;
}
Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
  configurable: true,
});
Object.defineProperty(globalThis.window, 'localStorage', {
  value: localStorageMock,
  writable: true,
  configurable: true,
});

import { useCartStore } from './useCartStore';

describe('useCartStore', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  const sampleProduct = {
    id: 1,
    name: 'Paracetamol 500mg',
    price: 10,
    img: 'paracetamol.jpg'
  };

  const sampleProduct2 = {
    id: 2,
    name: 'Amoxicillin 250mg',
    price: 25,
    img: 'amoxicillin.jpg'
  };

  it('should start with an empty cart', () => {
    const state = useCartStore.getState();
    expect(state.items).toEqual([]);
    expect(state.total()).toBe(0);
  });

  it('should add a new product with quantity 1', () => {
    useCartStore.getState().addItem(sampleProduct);
    const state = useCartStore.getState();
    expect(state.items).toEqual([{ ...sampleProduct, quantity: 1 }]);
    expect(state.total()).toBe(10);
  });

  it('should increment quantity when adding an existing product', () => {
    useCartStore.getState().addItem(sampleProduct);
    useCartStore.getState().addItem(sampleProduct);
    const state = useCartStore.getState();
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(2);
    expect(state.total()).toBe(20);
  });

  it('should remove an item by id', () => {
    useCartStore.getState().addItem(sampleProduct);
    useCartStore.getState().addItem(sampleProduct2);
    useCartStore.getState().removeItem(1);

    const state = useCartStore.getState();
    expect(state.items).toEqual([{ ...sampleProduct2, quantity: 1 }]);
    expect(state.total()).toBe(25);
  });

  it('should clear the cart', () => {
    useCartStore.getState().addItem(sampleProduct);
    useCartStore.getState().addItem(sampleProduct2);
    useCartStore.getState().clearCart();

    const state = useCartStore.getState();
    expect(state.items).toEqual([]);
    expect(state.total()).toBe(0);
  });

  describe('updateQuantity', () => {
    it('should increment item quantity when positive delta is provided', () => {
      useCartStore.getState().addItem(sampleProduct);
      useCartStore.getState().updateQuantity(1, 2);

      const state = useCartStore.getState();
      expect(state.items[0].quantity).toBe(3);
      expect(state.total()).toBe(30);
    });

    it('should decrement item quantity when negative delta is provided', () => {
      useCartStore.getState().addItem(sampleProduct);
      useCartStore.getState().updateQuantity(1, 3); // quantity becomes 4
      useCartStore.getState().updateQuantity(1, -2); // quantity becomes 2

      const state = useCartStore.getState();
      expect(state.items[0].quantity).toBe(2);
      expect(state.total()).toBe(20);
    });

    it('should clamp quantity to 1 when decrementing below 1 (edge case: delta -1 from quantity 1)', () => {
      useCartStore.getState().addItem(sampleProduct); // quantity starts at 1
      useCartStore.getState().updateQuantity(1, -1);

      const state = useCartStore.getState();
      expect(state.items[0].quantity).toBe(1);
      expect(state.total()).toBe(10);
    });

    it('should clamp quantity to 1 when decrementing by a large negative delta', () => {
      useCartStore.getState().addItem(sampleProduct);
      useCartStore.getState().updateQuantity(1, 2); // quantity is 3
      useCartStore.getState().updateQuantity(1, -100); // delta -100

      const state = useCartStore.getState();
      expect(state.items[0].quantity).toBe(1);
      expect(state.total()).toBe(10);
    });

    it('should handle updateQuantity for non-existent product ID gracefully without mutating items', () => {
      useCartStore.getState().addItem(sampleProduct);
      useCartStore.getState().updateQuantity(999, 5);

      const state = useCartStore.getState();
      expect(state.items).toEqual([{ ...sampleProduct, quantity: 1 }]);
      expect(state.total()).toBe(10);
    });
  });
});
