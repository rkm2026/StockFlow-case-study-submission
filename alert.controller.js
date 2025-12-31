import Inventory from "../models/Inventory.js";
import Product from "../models/Product.js";
import Warehouse from "../models/Warehouse.js";
import Supplier from "../models/Supplier.js";

export const getLowStockAlerts = async (req, res) => {
  try {
    const { companyId } = req.params;
    const alerts = [];

    const inventories = await Inventory.find()
      .populate("productId")
      .populate("warehouseId");

    for (const inv of inventories) {
      if (inv.warehouseId.companyId.toString() !== companyId) continue;

      const threshold = getThreshold(inv.productId.productType);
      const avgDailySales = getAvgDailySales(inv.productId._id);

      if (avgDailySales === 0) continue;
      if (inv.quantity >= threshold) continue;

      const supplier = await Supplier.findOne({ productId: inv.productId._id });

      alerts.push({
        product_id: inv.productId._id,
        product_name: inv.productId.name,
        sku: inv.productId.sku,
        warehouse_id: inv.warehouseId._id,
        warehouse_name: inv.warehouseId.name,
        current_stock: inv.quantity,
        threshold,
        days_until_stockout: Math.floor(inv.quantity / avgDailySales),
        supplier: supplier ? {
          id: supplier._id,
          name: supplier.name,
          contact_email: supplier.contactEmail
        } : null
      });
    }

    res.json({
      alerts,
      total_alerts: alerts.length
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
