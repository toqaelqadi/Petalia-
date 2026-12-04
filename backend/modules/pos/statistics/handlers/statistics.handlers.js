import { Orders } from "../../orders/orders.model.js";
import { Products } from "../../products/products.model.js";
import { Clients } from "../../clients/clients.model.js";
import { sendResponse } from "../../../../utils/helper.js";

export async function getDashboardOverview(req, res) {
  const [orderStatsList, productStatsList, totalClients] = await Promise.all([
    Orders.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: {
            $sum: {
              $cond: [
                { $eq: ["$status", "delivered"] },
                { $ifNull: ["$total", 0] },
                0,
              ],
            },
          },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
          },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ["$status", "delivered"] }, 1, 0] },
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] },
          },
        },
      },
    ]),
    Products.aggregate([
      { $match: { isDeleted: { $ne: true } } },
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          lowStockProducts: {
            $sum: {
              $cond: [
                { $and: [{ $gt: ["$stock", 0] }, { $lte: ["$stock", 5] }] },
                1,
                0,
              ],
            },
          },
          outOfStockProducts: {
            $sum: { $cond: [{ $eq: ["$stock", 0] }, 1, 0] },
          },
        },
      },
    ]),
    Clients.countDocuments(),
  ]);

  const orderStats = orderStatsList[0];
  const productStats = productStatsList[0];

  sendResponse(res, 200, true, "", {
    totalOrders: orderStats ? orderStats.totalOrders : 0,
    totalProducts: productStats ? productStats.totalProducts : 0,
    totalClients,
    totalRevenue: orderStats ? orderStats.totalRevenue : 0,
    pendingOrders: orderStats ? orderStats.pendingOrders : 0,
    deliveredOrders: orderStats ? orderStats.deliveredOrders : 0,
    cancelledOrders: orderStats ? orderStats.cancelledOrders : 0,
    lowStockProducts: productStats ? productStats.lowStockProducts : 0,
    outOfStockProducts: productStats ? productStats.outOfStockProducts : 0,
  });
}
