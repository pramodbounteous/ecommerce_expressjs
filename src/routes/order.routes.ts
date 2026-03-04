import { Router } from "express";
import {
  checkout,
  getMyOrders,
  getSellerOrders,
} from "../controllers/order.controller";
import { protect, authorize } from "../middleware/auth.middleware";

const router = Router();

router.post("/checkout", protect, authorize("buyer"), checkout);

router.get("/my-orders", protect, authorize("buyer"), getMyOrders);

router.get("/seller-orders", protect, authorize("seller"), getSellerOrders);

export default router;