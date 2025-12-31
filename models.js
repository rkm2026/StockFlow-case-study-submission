import mongoose from "mongoose";

export const CompanySchema = new mongoose.Schema({
  name: String
});

export const WarehouseSchema = new mongoose.Schema({
  companyId: mongoose.Schema.Types.ObjectId,
  name: String,
  location: String
});

export const ProductSchema = new mongoose.Schema({
  companyId: mongoose.Schema.Types.ObjectId,
  name: String,
  sku: { type: String, unique: true },
  price: Number,
  productType: String
});

export const InventorySchema = new mongoose.Schema({
  productId: mongoose.Schema.Types.ObjectId,
  warehouseId: mongoose.Schema.Types.ObjectId,
  quantity: Number
});

export const SupplierSchema = new mongoose.Schema({
  name: String,
  contactEmail: String
});
