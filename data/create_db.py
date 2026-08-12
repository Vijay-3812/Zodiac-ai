"""
Creates a sample SQLite database for the hackathon: a small sales domain
with products, customers, and orders — enough relational structure to
demo schema discovery, joins, ER diagrams, and time-series charts.
"""
import sqlite3
import random
from datetime import date, timedelta

DB_PATH = "sales.db"

def create_db():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    cur.executescript("""
    DROP TABLE IF EXISTS order_items;
    DROP TABLE IF EXISTS orders;
    DROP TABLE IF EXISTS products;
    DROP TABLE IF EXISTS customers;

    CREATE TABLE customers (
        customer_id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        region TEXT NOT NULL,
        signup_date TEXT NOT NULL
    );

    CREATE TABLE products (
        product_id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        unit_price REAL NOT NULL
    );

    CREATE TABLE orders (
        order_id INTEGER PRIMARY KEY,
        customer_id INTEGER NOT NULL,
        order_date TEXT NOT NULL,
        FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
    );

    CREATE TABLE order_items (
        order_item_id INTEGER PRIMARY KEY,
        order_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(order_id),
        FOREIGN KEY (product_id) REFERENCES products(product_id)
    );
    """)

    regions = ["North", "South", "East", "West"]
    customers = [(i, f"Customer {i}", random.choice(regions),
                  (date(2024,1,1) + timedelta(days=random.randint(0,500))).isoformat())
                 for i in range(1, 31)]
    cur.executemany("INSERT INTO customers VALUES (?,?,?,?)", customers)

    products = [
        (1, "Wireless Mouse", "Electronics", 19.99),
        (2, "Mechanical Keyboard", "Electronics", 79.99),
        (3, "USB-C Hub", "Electronics", 34.99),
        (4, "Standing Desk", "Furniture", 349.99),
        (5, "Office Chair", "Furniture", 199.99),
        (6, "Notebook Set", "Stationery", 12.99),
        (7, "Desk Lamp", "Furniture", 29.99),
        (8, "Webcam HD", "Electronics", 59.99),
        (9, "Monitor 27in", "Electronics", 249.99),
        (10, "Pen Set", "Stationery", 8.99),
    ]
    cur.executemany("INSERT INTO products VALUES (?,?,?,?)", products)

    start = date(2024, 8, 1)
    end = date(2025, 8, 1)
    days = (end - start).days

    order_id = 1
    item_id = 1
    orders_rows = []
    items_rows = []

    for _ in range(400):
        cust = random.randint(1, 30)
        odate = start + timedelta(days=random.randint(0, days))
        orders_rows.append((order_id, cust, odate.isoformat()))

        for _ in range(random.randint(1, 4)):
            prod = random.randint(1, 10)
            qty = random.randint(1, 5)
            items_rows.append((item_id, order_id, prod, qty))
            item_id += 1

        order_id += 1

    cur.executemany("INSERT INTO orders VALUES (?,?,?)", orders_rows)
    cur.executemany("INSERT INTO order_items VALUES (?,?,?,?)", items_rows)

    conn.commit()
    conn.close()
    print(f"Created {DB_PATH} with {len(customers)} customers, {len(products)} products, "
          f"{len(orders_rows)} orders, {len(items_rows)} order items.")

if __name__ == "__main__":
    create_db()
