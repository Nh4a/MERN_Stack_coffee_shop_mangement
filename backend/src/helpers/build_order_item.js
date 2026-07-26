const Product = require("../models/Product");

const build_order_items = async (data) => {
  const req_product_ids = data.order_items.map((item) => item.product_id);

  const db_products = await Product.find({
    // Get db_products from database _id : {$in : []} ;
    // $in is a shot hand of or operator
    _id: { $in: req_product_ids },
  });

  // Check missing db_products
  const existingIds = db_products.map((p) => p._id.toString());

  const missingId = req_product_ids.find(
    (id) => !existingIds.includes(id.toString()),
  );

  if (missingId) {
    throw {
      status: 404,
      message: `Product ${missingId} not found ${db_products || "fds"}-`,
    };
  }

  // Build order items
  const order_items = [];
  //transform the request data into valid order data before saving it.
  // data_item from req.body
  for (const item of data.order_items) {
    const product = db_products.find(
      (p) => p._id.toString() === item.product_id,
    );

    // Validate qty
    if (!item.qty || item.qty < 1) {
      throw { status: 400, message: `Invalid quantity for ${product.name}` };
    }

    // Find selected size
    const variant = product.variants.find((v) => v.size === item.size);

    if (!variant) {
      throw {
        status: 400,
        message: `Size '${item.size}' not found for product '${product.name}`,
      };
    }

    const unitPrice = variant.price;
    const lineTotal = unitPrice * item.qty;

    order_items.push({
      product_id: product._id,
      product_name: product.name,
      qty: item.qty,
      size: variant.size,
      unit_price: unitPrice,
      line_total: lineTotal,
    });
  }
  return order_items || [];
};

module.exports = build_order_items;
