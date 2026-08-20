-- Schema Creation

CREATE TABLE users (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	username VARCHAR(50) NOT NULL, 
	email VARCHAR(100) NOT NULL, 
	hashed_password VARCHAR(255) NOT NULL, 
	`role` ENUM('admin','user') NOT NULL, 
	is_active BOOL, 
	PRIMARY KEY (id)
);
CREATE INDEX ix_users_id ON users (id);
CREATE UNIQUE INDEX ix_users_username ON users (username);
CREATE UNIQUE INDEX ix_users_email ON users (email);

CREATE TABLE inventory_items (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	name VARCHAR(100) NOT NULL, 
	quantity INTEGER NOT NULL, 
	low_stock_threshold INTEGER NOT NULL, 
	selling_price FLOAT, 
	cost_price FLOAT, 
	category VARCHAR(50), 
	unit_type VARCHAR(20), 
	created_at DATETIME NOT NULL, 
	updated_at DATETIME NOT NULL, 
	PRIMARY KEY (id)
);
CREATE UNIQUE INDEX ix_inventory_items_name ON inventory_items (name);
CREATE INDEX ix_inventory_items_id ON inventory_items (id);

CREATE TABLE suppliers (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	name VARCHAR(100) NOT NULL, 
	contact_info VARCHAR(255), 
	created_at DATETIME NOT NULL, 
	PRIMARY KEY (id)
);
CREATE INDEX ix_suppliers_name ON suppliers (name);
CREATE INDEX ix_suppliers_id ON suppliers (id);

CREATE TABLE customers (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	name VARCHAR(100) NOT NULL, 
	phone VARCHAR(20), 
	email VARCHAR(100), 
	created_at DATETIME NOT NULL, 
	PRIMARY KEY (id)
);
CREATE INDEX ix_customers_id ON customers (id);
CREATE INDEX ix_customers_name ON customers (name);

CREATE TABLE activity_logs (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	user_id INTEGER NOT NULL, 
	action VARCHAR(100) NOT NULL, 
	resource_type VARCHAR(100), 
	resource_id VARCHAR(100), 
	details TEXT, 
	timestamp DATETIME NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id)
);
CREATE INDEX ix_activity_logs_id ON activity_logs (id);
CREATE INDEX ix_activity_logs_action ON activity_logs (action);
CREATE INDEX ix_activity_logs_timestamp ON activity_logs (timestamp);
CREATE INDEX ix_activity_logs_user_id ON activity_logs (user_id);

CREATE TABLE sales (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	total_amount FLOAT NOT NULL, 
	payment_method VARCHAR(50) NOT NULL, 
	cashier_id INTEGER NOT NULL, 
	customer_id INTEGER, 
	created_at DATETIME NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(cashier_id) REFERENCES users (id), 
	FOREIGN KEY(customer_id) REFERENCES customers (id)
);
CREATE INDEX ix_sales_id ON sales (id);

CREATE TABLE purchase_batches (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	supplier_id INTEGER NOT NULL, 
	inventory_item_id INTEGER NOT NULL, 
	quantity INTEGER NOT NULL, 
	unit_cost FLOAT NOT NULL, 
	reference_number VARCHAR(100), 
	created_at DATETIME NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(supplier_id) REFERENCES suppliers (id), 
	FOREIGN KEY(inventory_item_id) REFERENCES inventory_items (id)
);
CREATE INDEX ix_purchase_batches_id ON purchase_batches (id);

CREATE TABLE sale_items (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	sale_id INTEGER NOT NULL, 
	inventory_item_id INTEGER NOT NULL, 
	quantity INTEGER NOT NULL, 
	unit_price FLOAT NOT NULL, 
	unit_cost FLOAT NOT NULL, 
	subtotal FLOAT NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(sale_id) REFERENCES sales (id), 
	FOREIGN KEY(inventory_item_id) REFERENCES inventory_items (id)
);
CREATE INDEX ix_sale_items_id ON sale_items (id);

-- Initial Data Migration

INSERT INTO users (username, email, hashed_password, `role`, is_active)
VALUES ('admin', 'admin@gmail.com', '$2b$12$oO8g4tTy7b/lYrw0989MO.27fp1r.D/8jaSv6Irha.nlslnIxuOjm', 'admin', 1);

INSERT INTO inventory_items (name, quantity, low_stock_threshold, selling_price, cost_price, category, unit_type, created_at, updated_at)
VALUES 
('500ml Water Bottle', 100, 50, 0.50, 0.20, 'Finished Good', 'Bottle', NOW(), NOW()),
('1.5L Water Bottle', 30, 20, 1.20, 0.45, 'Finished Good', 'Bottle', NOW(), NOW()),
('Dispenser Bottle (19L)', 5, 10, 4.50, 1.50, 'Finished Good', 'Bottle', NOW(), NOW()),
('Empty 19L Bottles', 50, 20, NULL, 4.00, 'Packaging', 'Bottle', NOW(), NOW());
