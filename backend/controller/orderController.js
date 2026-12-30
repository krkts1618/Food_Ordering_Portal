const Order = require("../models/Order");
const Food = require("../models/Food");

const ALLOWED_TRANSITIONS = {
  Placed: ["Preparing", "Cancelled"],
  Preparing: ["Ready", "Cancelled"],
  Ready: ["Delivered"],
  Delivered: [],
  Cancelled: [],
};

const placeOrder = async (req, res, next) => {
  try {
    const { items, deliveryDetails } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ message: "Order must contain at least one item" });
    }

    if (
      !deliveryDetails ||
      !deliveryDetails.name ||
      !deliveryDetails.phone ||
      !deliveryDetails.address
    ) {
      return res
        .status(400)
        .json({ message: "Complete delivery details are required" });
    }

    for (const item of items) {
      if (!item.foodId || !item.quantity || item.quantity < 1) {
        return res
          .status(400)
          .json({
            message: "Each item must have a valid foodId and quantity >= 1",
          });
      }
    }

    const foodIds = items.map((item) => item.foodId);
    const foods = await Food.find({ _id: { $in: foodIds } });

    const foodMap = new Map(foods.map((food) => [food._id.toString(), food]));

    const restaurantIds = new Set();
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const food = foodMap.get(item.foodId.toString());

      if (!food) {
        return res
          .status(400)
          .json({ message: `Food item not found: ${item.foodId}` });
      }

      if (food.available === false) {
        return res
          .status(400)
          .json({ message: `Item is currently unavailable: ${food.name}` });
      }

      restaurantIds.add(food.restaurantId.toString());

      orderItems.push({
        foodId: food._id,
        name: food.name,
        priceAtPurchase: food.price,
        quantity: item.quantity,
      });

      subtotal += food.price * item.quantity;
    }

    if (restaurantIds.size > 1) {
      return res
        .status(400)
        .json({
          message: "All items in an order must belong to the same restaurant",
        });
    }

    const restaurantId = [...restaurantIds][0];
    const tax = Number((subtotal * 0.05).toFixed(2));
    const deliveryFee = subtotal >= 500 ? 0 : 40;
    const finalTotal = Number((subtotal + tax + deliveryFee).toFixed(2));

    const order = await Order.create({
      restaurantId,
      items: orderItems,
      deliveryDetails,
      subtotal,
      tax,
      deliveryFee,
      finalTotal,
      status: "Placed",
    });

    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const orders = await Order.find(filter)
      .populate("restaurantId", "name")
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (err) {
    next(err);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "restaurantId",
      "name",
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json(order);
  } catch (err) {
    next(err);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const allowedNext = ALLOWED_TRANSITIONS[order.status] || [];

    if (!allowedNext.includes(status)) {
      return res.status(400).json({
        message: `Cannot change status from ${order.status} to ${status}`,
      });
    }

    order.status = status;
    await order.save();
    await order.populate("restaurantId", "name");

    res.status(200).json(order);
  } catch (err) {
    next(err);
  }
};

const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.status !== "Placed") {
      return res.status(400).json({
        message: "Order can only be cancelled before preparation starts",
      });
    }

    order.status = "Cancelled";
    await order.save();
    await order.populate("restaurantId", "name");

    res.status(200).json(order);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  placeOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
};
