import { Request, Response } from "express";
import { Product } from "../models/product.model";
import { createProductSchema } from "../validators/product.validator";

export const createProduct = async (req: Request, res: Response) => {
  try {
    const validatedData = createProductSchema.parse(req.body);

    const product = await Product.create({
      ...validatedData,
      seller: req.user?.id,
    });

    res.status(201).json({
      message: "Product created successfully",
      product,
    });
  } catch (error: any) {
    res.status(400).json({
      message: error.errors ? error.errors : "Product creation failed",
    });
  }
};

export const getAllProducts = async (req: Request, res: Response) => {
  try {
    const { category, minPrice, maxPrice } = req.query;

    const filter: any = {};

    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const products = await Product.find(filter).populate(
      "seller",
      "name email"
    );

    res.json(products);
  } catch {
    res.status(500).json({ message: "Failed to fetch products" });
  }
};

export const getFeaturedProducts = async (
  req: Request,
  res: Response
) => {
  try {
    const products = await Product.find({ isFeatured: true })
      .limit(10)
      .populate("seller", "name");

    res.json(products);
  } catch {
    res.status(500).json({ message: "Failed to fetch featured products" });
  }
};