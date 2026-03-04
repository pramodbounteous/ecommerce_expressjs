import { Router } from "express";
import {
  createProduct,
  getAllProducts,
  getFeaturedProducts,
} from "../controllers/product.controller";
import { protect, authorize } from "../middleware/auth.middleware";

const router = Router();

router.post("/", protect, authorize("seller"), createProduct);

router.get("/", getAllProducts);

router.get("/featured", getFeaturedProducts);

export default router;