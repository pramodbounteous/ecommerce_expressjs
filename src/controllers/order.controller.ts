import { Request, Response } from "express";
import { Cart } from "../models/cart.model";
import { Product } from "../models/product.model";
import { Order } from "../models/order.model";

export const checkout = async (req: Request, res: Response) => {
  try {
    const cart = await Cart.findOne({ user: req.user?.id }).populate(
      "items.product"
    );

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    let totalAmount = 0;

    const orderItems = [];

    for (const item of cart.items) {
      const product = await Product.findById(item.product);

      if (!product || product.stock < item.quantity) {
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${product?.name}` });
      }

      product.stock -= item.quantity;
      await product.save();

      totalAmount += product.price * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });
    }

    const order = await Order.create({
      user: req.user?.id,
      items: orderItems,
      totalAmount,
    });

    cart.items = [];
    await cart.save();

    res.status(201).json({
      message: "Order placed successfully",
      order,
    });
  } catch {
    res.status(500).json({ message: "Checkout failed" });
  }
};

export const getMyOrders = async (req: Request, res: Response) => {
  try {
    const orders = await Order.find({ user: req.user?.id }).sort({
      createdAt: -1,
    });

    res.json(orders);
  } catch {
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};

export const getSellerOrders = async (
  req: Request,
  res: Response
) => {
  try {
    const products = await Product.find({ seller: req.user?.id });

    const productIds = products.map((p) => p._id);

    const orders = await Order.find({
      "items.product": { $in: productIds },
    }).sort({ createdAt: -1 });

    res.json(orders);
  } catch {
    res.status(500).json({ message: "Failed to fetch seller orders" });
  }
};