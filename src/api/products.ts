import { supabase } from './supabase';
import type { Product, StockMovement } from '../types';

export async function fetchProducts(filters?: { search?: string; lowStock?: boolean }) {
  let query = supabase
    .from('products')
    .select(`*, warehouse_location:warehouse_locations(*)`)
    .order('name');

  if (filters?.search) {
    query = query.or(`name.ilike.%${filters.search}%,sku.ilike.%${filters.search}%,barcode.eq.${filters.search}`);
  }

  if (filters?.lowStock) {
    query = query.lt('available_quantity', supabase.rpc('get_minimum_stock_level'));
  }

  const { data, error } = await query;
  if (error) throw error;
  return data as Product[];
}

export async function fetchProductById(id: string) {
  const { data, error } = await supabase
    .from('products')
    .select(`*, warehouse_location:warehouse_locations(*)`)
    .eq('id', id)
    .single();

  if (error) throw error;
  return data as Product;
}

export async function fetchProductByBarcode(barcode: string) {
  const { data, error } = await supabase
    .from('products')
    .select(`*, warehouse_location:warehouse_locations(*)`)
    .eq('barcode', barcode)
    .single();

  if (error) throw error;
  return data as Product;
}

export async function fetchStockMovements(productId: string) {
  const { data, error } = await supabase
    .from('stock_movements')
    .select('*')
    .eq('product_id', productId)
    .order('timestamp', { ascending: false })
    .limit(50);

  if (error) throw error;
  return data as StockMovement[];
}

export async function fetchLowStockProducts() {
  const { data, error } = await supabase
    .from('products')
    .select(`*, warehouse_location:warehouse_locations(*)`)
    .filter('available_quantity', 'lte', 'minimum_stock_level')
    .order('available_quantity');

  if (error) throw error;
  return data as Product[];
}
