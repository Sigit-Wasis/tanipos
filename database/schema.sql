
-- ============================================
-- DATABASE: TEMBAKAU POS
-- Sistem Manajemen Transaksi Tembakau
-- ============================================

-- 1. USERS
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL
);

-- 2. SUPPLIERS
CREATE TABLE suppliers (
    supplier_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 3. CUSTOMERS
CREATE TABLE customers (
    customer_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 4. TOBACCOS
CREATE TABLE tobaccos (
    tobacco_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    unit VARCHAR(20) NOT NULL
);

-- 5. PURCHASES
CREATE TABLE purchases (
    purchase_id SERIAL PRIMARY KEY,
    supplier_id INT NOT NULL REFERENCES suppliers(supplier_id),
    user_id INT NOT NULL REFERENCES users(user_id),
    purchase_date DATE NOT NULL DEFAULT CURRENT_DATE,
    total_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'completed',
    cancelled_at TIMESTAMP,
    cancelled_by INT REFERENCES users(user_id),

    CONSTRAINT purchases_total_check
        CHECK (total_amount >= 0),

    CONSTRAINT purchases_status_check
        CHECK (status IN ('completed', 'cancelled')),

    CONSTRAINT purchases_cancellation_check
        CHECK (
            (status = 'completed'
                AND cancelled_at IS NULL
                AND cancelled_by IS NULL)
            OR
            (status = 'cancelled'
                AND cancelled_at IS NOT NULL
                AND cancelled_by IS NOT NULL)
        )
);

-- 6. PURCHASE DETAILS
CREATE TABLE purchase_details (
    detail_id SERIAL PRIMARY KEY,
    purchase_id INT NOT NULL REFERENCES purchases(purchase_id),
    tobacco_id INT NOT NULL REFERENCES tobaccos(tobacco_id),
    quantity DECIMAL(12,2) NOT NULL,
    unit_price DECIMAL(15,2) NOT NULL,

    CONSTRAINT purchase_quantity_check
        CHECK (quantity > 0),

    CONSTRAINT purchase_price_check
        CHECK (unit_price >= 0)
);

-- 7. SALES
CREATE TABLE sales (
    sale_id SERIAL PRIMARY KEY,
    customer_id INT REFERENCES customers(customer_id),
    user_id INT NOT NULL REFERENCES users(user_id),
    sale_date DATE NOT NULL DEFAULT CURRENT_DATE,
    total_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'completed',
    cancelled_at TIMESTAMP,
    cancelled_by INT REFERENCES users(user_id),

    CONSTRAINT sales_total_check
        CHECK (total_amount >= 0),

    CONSTRAINT sales_status_check
        CHECK (status IN ('completed', 'cancelled')),

    CONSTRAINT sales_cancellation_check
        CHECK (
            (status = 'completed'
                AND cancelled_at IS NULL
                AND cancelled_by IS NULL)
            OR
            (status = 'cancelled'
                AND cancelled_at IS NOT NULL
                AND cancelled_by IS NOT NULL)
        )
);

-- 8. SALE DETAILS
CREATE TABLE sale_details (
    detail_id SERIAL PRIMARY KEY,
    sale_id INT NOT NULL REFERENCES sales(sale_id),
    tobacco_id INT NOT NULL REFERENCES tobaccos(tobacco_id),
    quantity DECIMAL(12,2) NOT NULL,
    unit_price DECIMAL(15,2) NOT NULL,

    CONSTRAINT sale_quantity_check
        CHECK (quantity > 0),

    CONSTRAINT sale_price_check
        CHECK (unit_price >= 0)
);

-- 9. STOCKS
CREATE TABLE stocks (
    stock_id SERIAL PRIMARY KEY,
    tobacco_id INT UNIQUE NOT NULL REFERENCES tobaccos(tobacco_id),
    quantity DECIMAL(12,2) NOT NULL DEFAULT 0,

    CONSTRAINT stock_quantity_check
        CHECK (quantity >= 0)
);

-- 10. STOCK MOVEMENTS
CREATE TABLE stock_movements (
    movement_id SERIAL PRIMARY KEY,
    tobacco_id INT NOT NULL REFERENCES tobaccos(tobacco_id),
    movement_type VARCHAR(10) NOT NULL,
    quantity DECIMAL(12,2) NOT NULL,
    purchase_detail_id INT REFERENCES purchase_details(detail_id),
    sale_detail_id INT REFERENCES sale_details(detail_id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT movement_type_check
        CHECK (movement_type IN ('in', 'out')),

    CONSTRAINT movement_quantity_check
        CHECK (quantity > 0),

    CONSTRAINT movement_source_check
        CHECK (
            (purchase_detail_id IS NOT NULL AND sale_detail_id IS NULL)
            OR
            (purchase_detail_id IS NULL AND sale_detail_id IS NOT NULL)
        )
);

-- 11. TOBACCO PRICES
CREATE TABLE tobacco_prices (
    price_id SERIAL PRIMARY KEY,
    tobacco_id INT NOT NULL REFERENCES tobaccos(tobacco_id),
    selling_price DECIMAL(15,2) NOT NULL,
    effective_from TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    effective_to TIMESTAMP,
    set_by_user_id INT NOT NULL REFERENCES users(user_id),

    CONSTRAINT selling_price_check
        CHECK (selling_price >= 0),

    CONSTRAINT price_period_check
        CHECK (
            effective_to IS NULL
            OR effective_to > effective_from
        )
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_purchases_supplier
    ON purchases(supplier_id);

CREATE INDEX idx_purchases_user
    ON purchases(user_id);

CREATE INDEX idx_sales_customer
    ON sales(customer_id);

CREATE INDEX idx_sales_user
    ON sales(user_id);

CREATE INDEX idx_purchase_details_purchase
    ON purchase_details(purchase_id);

CREATE INDEX idx_sale_details_sale
    ON sale_details(sale_id);

CREATE INDEX idx_stock_movements_tobacco
    ON stock_movements(tobacco_id);

CREATE INDEX idx_tobacco_prices_tobacco
    ON tobacco_prices(tobacco_id);
