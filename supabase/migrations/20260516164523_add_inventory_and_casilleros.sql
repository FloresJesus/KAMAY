/*
  # Kamay Inventory & Casilleros Schema

  1. New Tables
    - `products`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users — nullable for now, multi-user future)
      - `name` (text)
      - `stock_current` (numeric)
      - `stock_initial` (numeric)
      - `unit` (text: unidades/kg/porciones/docenas)
      - `price` (numeric)
      - `low_stock_threshold` (numeric)
      - `created_at` (timestamptz)

    - `stock_movements`
      - `id` (uuid, primary key)
      - `product_id` (uuid, FK products)
      - `user_id` (uuid, nullable)
      - `quantity_change` (numeric — positive=reponer, negative=venta/ajuste)
      - `reason` (text: venta/reposicion/ajuste)
      - `reference_sale_id` (text, nullable — links to sale id)
      - `created_at` (timestamptz)

    - `casillero_reservations`
      - `id` (uuid, primary key)
      - `user_id` (uuid, nullable)
      - `product_id` (uuid, nullable FK products)
      - `location` (text)
      - `casillero_number` (int)
      - `size` (text: PEQUEÑO/MEDIANO/GRANDE)
      - `access_pin` (text)
      - `expires_at` (timestamptz)
      - `status` (text: activo/recogido/expirado)
      - `created_at` (timestamptz)

  2. Modified Tables
    - `sales` — this app uses in-memory store; schema additions are documented here
      for future DB persistence (product_id, delivery_method, casillero_reservation_id)

  3. Security
    - RLS enabled on all new tables
    - Policies allow authenticated users to manage their own records
    - For demo/single-user app, also allow anon access (no auth implemented yet)
*/

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  stock_current numeric NOT NULL DEFAULT 0,
  stock_initial numeric NOT NULL DEFAULT 0,
  unit text NOT NULL DEFAULT 'unidades',
  price numeric NOT NULL DEFAULT 0,
  low_stock_threshold numeric NOT NULL DEFAULT 5,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can select own products"
  ON products FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can insert own products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can update own products"
  ON products FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can delete own products"
  ON products FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Anon policy for demo (no auth in current app)
CREATE POLICY "Anon can select all products"
  ON products FOR SELECT
  TO anon
  USING (user_id IS NULL);

CREATE POLICY "Anon can insert products without user_id"
  ON products FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);

CREATE POLICY "Anon can update products without user_id"
  ON products FOR UPDATE
  TO anon
  USING (user_id IS NULL)
  WITH CHECK (user_id IS NULL);

CREATE POLICY "Anon can delete products without user_id"
  ON products FOR DELETE
  TO anon
  USING (user_id IS NULL);

-- Stock movements table
CREATE TABLE IF NOT EXISTS stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  quantity_change numeric NOT NULL DEFAULT 0,
  reason text NOT NULL DEFAULT 'ajuste',
  reference_sale_id text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can select own movements"
  ON stock_movements FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can insert own movements"
  ON stock_movements FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anon can select movements"
  ON stock_movements FOR SELECT
  TO anon
  USING (user_id IS NULL);

CREATE POLICY "Anon can insert movements"
  ON stock_movements FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);

-- Casillero reservations table
CREATE TABLE IF NOT EXISTS casillero_reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  location text NOT NULL DEFAULT '',
  casillero_number int NOT NULL DEFAULT 0,
  size text NOT NULL DEFAULT 'MEDIANO',
  access_pin text NOT NULL DEFAULT '',
  expires_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'activo',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE casillero_reservations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can select own reservations"
  ON casillero_reservations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can insert own reservations"
  ON casillero_reservations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can update own reservations"
  ON casillero_reservations FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anon can select reservations"
  ON casillero_reservations FOR SELECT
  TO anon
  USING (user_id IS NULL);

CREATE POLICY "Anon can insert reservations"
  ON casillero_reservations FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);

CREATE POLICY "Anon can update reservations"
  ON casillero_reservations FOR UPDATE
  TO anon
  USING (user_id IS NULL)
  WITH CHECK (user_id IS NULL);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_products_user_id ON products(user_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_product_id ON stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_casillero_reservations_user_id ON casillero_reservations(user_id);
CREATE INDEX IF NOT EXISTS idx_casillero_reservations_status ON casillero_reservations(status);
