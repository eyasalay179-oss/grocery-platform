USE grocery_platform;

-- Starting categories, shared by all shops.
-- INSERT IGNORE skips names that already exist, so this file is safe to run twice.
INSERT IGNORE INTO categories (name) VALUES
  ('Dairy'),
  ('Bakery'),
  ('Fruits & vegetables'),
  ('Meat & chicken'),
  ('Drinks'),
  ('Snacks'),
  ('Cleaning'),
  ('Baby care');
