// Every status an order can have (the same list as the ENUM in schema.sql)
const ORDER_STATUSES = ['pending', 'accepted', 'rejected', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

module.exports = { ORDER_STATUSES };
