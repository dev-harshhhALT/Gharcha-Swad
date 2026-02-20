// path: /src/stores/cart.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { isUserAuthenticated, getUserAuthHeaders, getUserPhone } from '@/lib/userAuth';

/**
 * Zustand Cart Store
 * Manages shopping cart state with persistence
 */

export interface CartItem {
  id: string;
  nameMarathi: string;
  nameEnglish?: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

interface CartState {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  isAuthenticated: boolean;
  userPhone: string | null;
  isSyncing: boolean;

  // Basic cart actions
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getItem: (id: string) => CartItem | undefined;

  // Auth & sync actions
  setAuthenticated: (phone: string) => void;
  logout: () => void;
  syncToServer: () => Promise<void>;
  loadFromServer: () => Promise<void>;
}

/**
 * Calculate cart totals
 */
function calculateTotals(items: CartItem[]) {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return { totalItems, totalAmount };
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      totalItems: 0,
      totalAmount: 0,
      isAuthenticated: false,
      userPhone: null,
      isSyncing: false,

      addItem: (newItem) => {
        set((state) => {
          const existingItem = state.items.find((item) => item.id === newItem.id);

          let updatedItems;

          if (existingItem) {
            // Increment quantity if item already exists
            updatedItems = state.items.map((item) =>
              item.id === newItem.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
            );
          } else {
            // Add new item with quantity 1
            updatedItems = [...state.items, { ...newItem, quantity: 1 }];
          }

          const { totalItems, totalAmount } = calculateTotals(updatedItems);

          return {
            items: updatedItems,
            totalItems,
            totalAmount,
          };
        });
      },

      removeItem: (id) => {
        set((state) => {
          const updatedItems = state.items.filter((item) => item.id !== id);
          const { totalItems, totalAmount } = calculateTotals(updatedItems);

          return {
            items: updatedItems,
            totalItems,
            totalAmount,
          };
        });
      },

      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }

        set((state) => {
          const updatedItems = state.items.map((item) =>
            item.id === id ? { ...item, quantity } : item
          );

          const { totalItems, totalAmount } = calculateTotals(updatedItems);

          return {
            items: updatedItems,
            totalItems,
            totalAmount,
          };
        });
      },

      clearCart: () => {
        set({ items: [], totalItems: 0, totalAmount: 0 });
      },

      getItem: (id) => {
        return get().items.find((item) => item.id === id);
      },

      // Authentication methods
      setAuthenticated: (phone) => {
        set({ isAuthenticated: true, userPhone: phone });
      },

      logout: () => {
        set({
          isAuthenticated: false,
          userPhone: null,
          items: [],
          totalItems: 0,
          totalAmount: 0,
        });
      },

      // Server sync methods
      syncToServer: async () => {
        if (!isUserAuthenticated()) return;
        set({ isSyncing: true });
        try {
          const { items } = get();
          const formattedCart = items.map(item => ({
            menuItemId: item.id,
            nameMarathi: item.nameMarathi,
            nameEnglish: item.nameEnglish,
            price: item.price,
            quantity: item.quantity,
            imageUrl: item.imageUrl,
          }));
          const response = await fetch('/api/cart', {
            method: 'PUT',
            headers: getUserAuthHeaders(),
            body: JSON.stringify({ cart: formattedCart }),
          });
          if (!response.ok) throw new Error('Failed to sync cart');
        } catch (error) {
          console.error('Error syncing cart:', error);
        } finally {
          set({ isSyncing: false });
        }
      },

      loadFromServer: async () => {
        if (!isUserAuthenticated()) return;
        set({ isSyncing: true });
        try {
          const response = await fetch('/api/cart', {
            method: 'GET',
            headers: getUserAuthHeaders(),
          });
          if (!response.ok) throw new Error('Failed to load cart');
          const data = await response.json();
          if (data.cart && Array.isArray(data.cart) && data.cart.length > 0) {
            const loadedItems = data.cart.map((item: { menuItemId: string, nameMarathi: string, nameEnglish?: string, price: number, quantity: number, imageUrl?: string }) => ({
              id: item.menuItemId,
              nameMarathi: item.nameMarathi,
              nameEnglish: item.nameEnglish,
              price: item.price,
              quantity: item.quantity,
              imageUrl: item.imageUrl,
            }));
            const { totalItems, totalAmount } = calculateTotals(loadedItems);
            set({
              items: loadedItems,
              totalItems,
              totalAmount,
            });
          }
          // If server cart is empty, keep local items as-is
        } catch (error) {
          console.error('Error loading cart:', error);
        } finally {
          set({ isSyncing: false });
        }
      },
    }),
    {
      name: 'gharcha-swad-cart', // LocalStorage key
    }
  )
);
