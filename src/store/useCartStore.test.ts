import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { useCartStore } from './useCartStore';

const storageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = String(value);
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(globalThis, 'localStorage', {
  value: storageMock,
  writable: true,
});

if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'localStorage', {
    value: storageMock,
    writable: true,
  });
}

describe('useCartStore', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  describe('addItem', () => {
    it('should add a new item to the cart with quantity 1', () => {
      const product = { id: 1, name: 'Paracetamol', price: 10, img: 'para.png' };
      useCartStore.getState().addItem(product);

      const items = useCartStore.getState().items;
      expect(items).toHaveLength(1);
      expect(items[0]).toEqual({
        id: 1,
        name: 'Paracetamol',
        price: 10,
        img: 'para.png',
        quantity: 1,
      });
    });

    it('should increment quantity when adding an existing item', () => {
      const product = { id: 1, name: 'Paracetamol', price: 10, img: 'para.png' };
      useCartStore.getState().addItem(product);
      useCartStore.getState().addItem(product);

      const items = useCartStore.getState().items;
      expect(items).toHaveLength(1);
      expect(items[0].quantity).toBe(2);
    });

    it('should handle adding different items independently', () => {
      const product1 = { id: 1, name: 'Paracetamol', price: 10, img: 'para.png' };
      const product2 = { id: 2, name: 'Aspirin', price: 15, img: 'asp.png' };

      useCartStore.getState().addItem(product1);
      useCartStore.getState().addItem(product2);

      const items = useCartStore.getState().items;
      expect(items).toHaveLength(2);
      expect(items[0].id).toBe(1);
      expect(items[0].quantity).toBe(1);
      expect(items[1].id).toBe(2);
      expect(items[1].quantity).toBe(1);
    });
  });

  describe('removeItem', () => {
    it('should remove an item from the cart by id', () => {
      const product1 = { id: 1, name: 'Paracetamol', price: 10, img: 'para.png' };
      const product2 = { id: 2, name: 'Aspirin', price: 15, img: 'asp.png' };
      useCartStore.getState().addItem(product1);
      useCartStore.getState().addItem(product2);

      useCartStore.getState().removeItem(1);

      const items = useCartStore.getState().items;
      expect(items).toHaveLength(1);
      expect(items[0].id).toBe(2);
    });
  });

  describe('updateQuantity', () => {
    it('should increase item quantity when delta is positive', () => {
      const product = { id: 1, name: 'Paracetamol', price: 10, img: 'para.png' };
      useCartStore.getState().addItem(product);

      useCartStore.getState().updateQuantity(1, 2);

      const items = useCartStore.getState().items;
      expect(items[0].quantity).toBe(3);
    });

    it('should decrease item quantity when delta is negative but not below 1', () => {
      const product = { id: 1, name: 'Paracetamol', price: 10, img: 'para.png' };
      useCartStore.getState().addItem(product);
      useCartStore.getState().updateQuantity(1, 5); // total 6

      useCartStore.getState().updateQuantity(1, -2); // total 4
      expect(useCartStore.getState().items[0].quantity).toBe(4);

      useCartStore.getState().updateQuantity(1, -10); // should clamp to 1
      expect(useCartStore.getState().items[0].quantity).toBe(1);
    });
  });

  describe('clearCart', () => {
    it('should remove all items from the cart', () => {
      const product = { id: 1, name: 'Paracetamol', price: 10, img: 'para.png' };
      useCartStore.getState().addItem(product);
      expect(useCartStore.getState().items).toHaveLength(1);

      useCartStore.getState().clearCart();
      expect(useCartStore.getState().items).toHaveLength(0);
    });
  });

  describe('total', () => {
    it('should calculate total price correctly', () => {
      const product1 = { id: 1, name: 'Paracetamol', price: 10, img: 'para.png' };
      const product2 = { id: 2, name: 'Aspirin', price: 15, img: 'asp.png' };

      useCartStore.getState().addItem(product1);
      useCartStore.getState().addItem(product1); // 2 * 10 = 20
      useCartStore.getState().addItem(product2); // 1 * 15 = 15

      expect(useCartStore.getState().total()).toBe(35);
    });

    it('should return 0 when cart is empty', () => {
      expect(useCartStore.getState().total()).toBe(0);
    });
  });
});
