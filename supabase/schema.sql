-- =============================================
-- Sipariş & Depo Takip Uygulaması - Supabase Schema
-- =============================================

-- Kullanıcı profilleri (auth.users ile ilişkili)
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'warehouse_staff' CHECK (role IN ('admin', 'warehouse_staff', 'field_staff')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Depo konumları
CREATE TABLE warehouse_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  warehouse TEXT NOT NULL DEFAULT 'Ana Depo',
  zone TEXT NOT NULL,
  aisle TEXT NOT NULL,
  shelf TEXT NOT NULL,
  bin TEXT NOT NULL,
  full_code TEXT GENERATED ALWAYS AS (zone || '-' || aisle || '-' || shelf || '-' || bin) STORED,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ürünler
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  barcode TEXT UNIQUE,
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  reserved_quantity INTEGER NOT NULL DEFAULT 0,
  available_quantity INTEGER GENERATED ALWAYS AS (stock_quantity - reserved_quantity) STORED,
  minimum_stock_level INTEGER NOT NULL DEFAULT 10,
  warehouse_location_id UUID REFERENCES warehouse_locations(id),
  category TEXT NOT NULL DEFAULT 'Genel',
  unit TEXT NOT NULL DEFAULT 'Adet',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Siparişler
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  customer_id UUID,
  customer_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','ready','shipped','delivered','cancelled')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low','normal','high','urgent')),
  expected_delivery_date TIMESTAMPTZ NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sipariş kalemleri
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  product_name TEXT NOT NULL,
  sku TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  picked_quantity INTEGER NOT NULL DEFAULT 0,
  warehouse_status TEXT NOT NULL DEFAULT 'in_stock' CHECK (warehouse_status IN ('in_stock','low_stock','out_of_stock','reserved')),
  warehouse_location_id UUID REFERENCES warehouse_locations(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Stok hareketleri
CREATE TABLE stock_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id),
  type TEXT NOT NULL CHECK (type IN ('in','out','transfer','adjustment')),
  quantity INTEGER NOT NULL,
  reference_type TEXT CHECK (reference_type IN ('order','return','purchase','manual')),
  reference_id UUID,
  performed_by UUID REFERENCES auth.users(id),
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT
);

-- Bildirimler
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('low_stock','order_status','delayed_order')),
  reference_id UUID,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- INDEXES
-- =============================================
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_barcode ON products(barcode);
CREATE INDEX idx_stock_movements_product_id ON stock_movements(product_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);

-- =============================================
-- RLS (Row Level Security)
-- =============================================
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouse_locations ENABLE ROW LEVEL SECURITY;

-- Tüm authenticated kullanıcılar okuyabilir
CREATE POLICY "Authenticated users can read" ON orders FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read" ON order_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read" ON products FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read" ON stock_movements FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read" ON warehouse_locations FOR SELECT TO authenticated USING (true);

-- Admin ve depo personeli yazabilir
CREATE POLICY "Staff can update orders" ON orders FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Staff can update products" ON products FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Staff can insert movements" ON stock_movements FOR INSERT TO authenticated WITH CHECK (true);

-- Kullanıcı sadece kendi bildirimlerini görür
CREATE POLICY "Own notifications" ON notifications FOR ALL TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Own profile" ON user_profiles FOR ALL TO authenticated USING (id = auth.uid());

-- =============================================
-- FUNCTIONS
-- =============================================

-- Dashboard istatistikleri
CREATE OR REPLACE FUNCTION get_dashboard_stats()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'pendingOrders', (SELECT COUNT(*) FROM orders WHERE status = 'pending'),
    'processingOrders', (SELECT COUNT(*) FROM orders WHERE status = 'processing'),
    'readyOrders', (SELECT COUNT(*) FROM orders WHERE status = 'ready'),
    'completedToday', (SELECT COUNT(*) FROM orders WHERE status = 'delivered' AND DATE(updated_at) = CURRENT_DATE),
    'lowStockProducts', (SELECT COUNT(*) FROM products WHERE available_quantity <= minimum_stock_level AND available_quantity > 0),
    'criticalStockProducts', (SELECT COUNT(*) FROM products WHERE available_quantity = 0)
  ) INTO result;
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Sipariş numarası otomatik oluşturma
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    NEW.order_number := 'ORD-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(NEXTVAL('order_seq')::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE SEQUENCE IF NOT EXISTS order_seq START 1;
CREATE TRIGGER set_order_number BEFORE INSERT ON orders FOR EACH ROW EXECUTE FUNCTION generate_order_number();

-- updated_at otomatik güncelleme
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =============================================
-- REALTIME (Supabase Dashboard'dan aktive edin)
-- =============================================
-- ALTER PUBLICATION supabase_realtime ADD TABLE orders;
-- ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
