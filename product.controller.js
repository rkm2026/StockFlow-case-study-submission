import mongoose from "mongoose";
import Product from "../models/Product.js";
import Inventory from "../models/Inventory.js";

export const createProduct = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { name, sku, price, warehouseId, initialQuantity = 0 } = req.body;

    if (!name || !sku || !price || !warehouseId) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // SKU uniqueness check
    const existingSku = await Product.findOne({ sku });
    if (existingSku) {
      return res.status(409).json({ message: "SKU already exists" });
    }

    const product = await Product.create([{
      name,
      sku,
      price,
    }], { session });

    await Inventory.create([{
      productId: product[0]._id,
      warehouseId,
      quantity: initialQuantity
    }], { session });

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      message: "Product created successfully",
      productId: product[0]._id
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ message: "Internal server error" });
  }
};
