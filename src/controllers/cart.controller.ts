import { Request, Response } from "express";
import { Cart } from "../models/cart.model";
import { Product } from "../models/product.model";
import {
  addToCartSchema,
  updateCartSchema,
} from "../validators/cart.validator";

export const getCart = async (req: Request, res: Response) => {
  try {
    const cart = await Cart.findOne({ user: req.user?.id }).populate(
      "items.product"
    );

    if (!cart) {
      return res.json({ items: [] });
    }

    res.json(cart);
  } catch {
    res.status(500).json({ message: "Failed to fetch cart" });
  }
};

export const addToCart = async (req: Request, res: Response) => {
  try {
    const validatedData = addToCartSchema.parse(req.body);

    const product = await Product.findById(validatedData.productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    let cart = await Cart.findOne({ user: req.user?.id });

    if (!cart) {
      cart = await Cart.create({
        user: req.user?.id,
        items: [],
      });
    }

    const existingItem = cart.items.find(
      (item) =>
        item.product.toString() === validatedData.productId
    );

    if (existingItem) {
      existingItem.quantity += validatedData.quantity;
    } else {
      cart.items.push({
        product: product._id,
        quantity: validatedData.quantity,
      });
    }

    await cart.save();

    res.json({ message: "Product added to cart", cart });
  } catch (error: any) {
    res.status(400).json({
      message: error.errors ? error.errors : "Add to cart failed",
    });
  }
};

export const updateCartItem = async (
  req: Request,
  res: Response
) => {
  try {
    const validatedData = updateCartSchema.parse(req.body);

    const cart = await Cart.findOne({ user: req.user?.id });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const item = cart.items.find(
      (i) => i.product.toString() === validatedData.productId
    );

    if (!item) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    item.quantity = validatedData.quantity;

    await cart.save();

    res.json({ message: "Cart updated", cart });
  } catch (error: any) {
    res.status(400).json({
      message: error.errors ? error.errors : "Update failed",
    });
  }
};

export const removeFromCart = async (
  req: Request,
  res: Response
) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user?.id });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    await cart.save();

    res.json({ message: "Item removed", cart });
  } catch {
    res.status(500).json({ message: "Remove failed" });
  }
};