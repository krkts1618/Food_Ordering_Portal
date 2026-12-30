const express = require("express");
const router = express.Router();
const orderController = require("../controller/orderController");

router.post("/", orderController.placeOrder);
router.get("/", orderController.getAllOrders);
router.get("/:id", orderController.getOrderById);
router.patch("/:id/status", orderController.updateOrderStatus);
router.patch("/:id/cancel", orderController.cancelOrder);
router.put("/:id/status", orderController.updateOrderStatus);
router.delete("/:id", orderController.cancelOrder);

module.exports = router;
