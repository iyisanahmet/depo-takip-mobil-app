import { create } from 'zustand';
import type { Order, OrderStatus } from '../types';
import { fetchOrders, updateOrderStatus } from '../api/orders';

interface OrdersState {
  orders: Order[];
  isLoading: boolean;
  error: string | null;
  selectedOrder: Order | null;
  filterStatus: OrderStatus | null;
  searchQuery: string;
  setFilterStatus: (status: OrderStatus | null) => void;
  setSearchQuery: (query: string) => void;
  setSelectedOrder: (order: Order | null) => void;
  loadOrders: () => Promise<void>;
  updateStatus: (id: string, status: OrderStatus) => Promise<void>;
  updateOrderInList: (order: Order) => void;
}

export const useOrdersStore = create<OrdersState>((set, get) => ({
  orders: [],
  isLoading: false,
  error: null,
  selectedOrder: null,
  filterStatus: null,
  searchQuery: '',

  setFilterStatus: (status) => {
    set({ filterStatus: status });
    get().loadOrders();
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setSelectedOrder: (order) => set({ selectedOrder: order }),

  loadOrders: async () => {
    const { filterStatus, searchQuery } = get();
    set({ isLoading: true, error: null });
    try {
      const orders = await fetchOrders({
        status: filterStatus ?? undefined,
        search: searchQuery || undefined,
      });
      set({ orders, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  updateStatus: async (id, status) => {
    try {
      const updated = await updateOrderStatus(id, status);
      set((state) => ({
        orders: state.orders.map((o) => (o.id === id ? updated : o)),
        selectedOrder: state.selectedOrder?.id === id ? updated : state.selectedOrder,
      }));
    } catch (err) {
      set({ error: (err as Error).message });
    }
  },

  updateOrderInList: (order) => {
    set((state) => ({
      orders: state.orders.map((o) => (o.id === order.id ? order : o)),
    }));
  },
}));
