export type OrderStatus = 'pending' | 'processing' | 'ready' | 'shipped' | 'delivered' | 'cancelled';
export type OrderPriority = 'low' | 'normal' | 'high' | 'urgent';
export type WarehouseStatus = 'in_stock' | 'low_stock' | 'out_of_stock' | 'reserved';
export type StockMovementType = 'in' | 'out' | 'transfer' | 'adjustment';
export type UserRole = 'admin' | 'warehouse_staff' | 'field_staff';

export interface WarehouseLocation {
  warehouse: string;
  zone: string;
  aisle: string;
  shelf: string;
  bin: string;
  fullCode: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  pickedQuantity: number;
  warehouseStatus: WarehouseStatus;
  warehouseLocation: WarehouseLocation;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  status: OrderStatus;
  priority: OrderPriority;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
  expectedDeliveryDate: string;
  notes?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  barcode: string;
  stockQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  minimumStockLevel: number;
  warehouseLocation: WarehouseLocation;
  category: string;
  unit: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  type: StockMovementType;
  quantity: number;
  referenceType: 'order' | 'return' | 'purchase' | 'manual';
  referenceId?: string;
  performedBy: string;
  timestamp: string;
  notes?: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: 'low_stock' | 'order_status' | 'delayed_order';
  referenceId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardStats {
  pendingOrders: number;
  processingOrders: number;
  readyOrders: number;
  completedToday: number;
  lowStockProducts: number;
  criticalStockProducts: number;
}
