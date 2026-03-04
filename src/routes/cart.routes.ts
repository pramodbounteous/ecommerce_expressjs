import { Router } from "express";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
} from "../controllers/cart.controller";
import { protect, authorize } from "../middleware/auth.middleware";

const router = Router();

router.get("/", protect, authorize("buyer"), getCart);

router.post("/", protect, authorize("buyer"), addToCart);

router.put("/", protect, authorize("buyer"), updateCartItem);

router.delete("/:productId", protect, authorize("buyer"), removeFromCart);

export default router;