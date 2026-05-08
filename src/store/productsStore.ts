import { create } from 'zustand';
import type { Product, StockMovement } from '../types';
import { fetchProducts, fetchStockMovements } from '../api/products';

interface ProductsState {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  selectedProduct: Product | null;
  stockMovements: StockMovement[];
  searchQuery: string;
  showLowStockOnly: boolean;
  setSearchQuery: (query: string) => void;
  setShowLowStockOnly: (show: boolean) => void;
  setSelectedProduct: (product: Product | null) => void;
  loadProducts: () => Promise<void>;
  loadStockMovements: (productId: string) => Promise<void>;
}

export const useProductsStore = create<ProductsState>((set, get) => ({
  products: [],
  isLoading: false,
  error: null,
  selectedProduct: null,
  stockMovements: [],
  searchQuery: '',
  showLowStockOnly: false,

  setSearchQuery: (query) => set({ searchQuery: query }),
  setShowLowStockOnly: (show) => {
    set({ showLowStockOnly: show });
    get().loadProducts();
  },

  setSelectedProduct: (product) => set({ selectedProduct: product }),

  loadProducts: async () => {
    const { searchQuery, showLowStockOnly } = get();
    set({ isLoading: true, error: null });
    try {
      const products = await fetchProducts({
        search: searchQuery || undefined,
        lowStock: showLowStockOnly,
      });
      set({ products, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  loadStockMovements: async (productId) => {
    try {
      const movements = await fetchStockMovements(productId);
      set({ stockMovements: movements });
    } catch (err) {
      set({ error: (err as Error).message });
    }
  },
}));
