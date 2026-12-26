import { Order } from '../models/order.model.js';
import { Product } from "../models/product.model.js";
import { User } from "../models/user.model.js";
import { sendOrderStatusEmail } from "../utils/sendEmail.js";

// GET /api/orders/my-orders — logged-in user's own orders
export const getMyOrders = async (req, res) => {
    try {
        const userId = req.user._id;
        const orders = await Order.find({ userId }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            orders
        });
    } catch (error) {
        console.error('Get my orders error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching orders',
            error: error.message
        });
    }
};

// GET /api/orders/:id — single order (owner or admin only)
export const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const isOwner = order.userId.toString() === req.user._id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this order'
            });
        }

        return res.status(200).json({
            success: true,
            order
        });
    } catch (error) {
        console.error('Get order by id error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching order',
            error: error.message
        });
    }
};

// GET /api/orders — admin: all orders across all users
export const adminGetAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('userId', 'name email') // adjust fields to match your User model
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            orders
        });
    } catch (error) {
        console.error('Admin get all orders error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching orders',
            error: error.message
        });
    }
};

// PATCH /api/orders/:id/status — admin: update order fulfillment status.
// This is fully independent of payment status (order.status), which is
// only ever set automatically by the Khalti payment controller.


export const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const allowed = [
      "pending",
      "processing",
      "delivered",
      "cancelled",
    ];

    if (!orderStatus || !allowed.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `orderStatus must be one of: ${allowed.join(", ")}`,
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const previousStatus = order.orderStatus || "pending";

    // Prevent duplicate updates and emails.
    if (previousStatus === orderStatus) {
      return res.status(200).json({
        success: true,
        message: "Order already has this status.",
        order,
        notificationSent: null,
      });
    }

    // Define allowed status transitions.
    const allowedTransitions = {
      pending: ["processing", "cancelled"],
      processing: ["delivered", "cancelled"],
      delivered: [],
      cancelled: [],
    };

    if (!allowedTransitions[previousStatus]?.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change order status from ${previousStatus} to ${orderStatus}.`,
      });
    }

    // Record the actual status change.
    order.orderStatus = orderStatus;

    order.orderStatusHistory.push({
      status: orderStatus,
      changedAt: new Date(),
    });

    // Save status first. Payment status remains unchanged.
    await order.save();

    let notificationSent = false;
    let notificationMessage = "Order updated, but email notification failed.";

    try {
      const customer = await User.findById(order.userId).select(
        "name email"
      );

      if (!customer?.email) {
        throw new Error("Customer email not found.");
      }

      await sendOrderStatusEmail(
        customer.email,
        customer.name,
        order.purchaseOrderId || order._id.toString(),
        orderStatus
      );

      notificationSent = true;
      notificationMessage = "Customer email notification sent.";
    } catch (emailError) {
      console.error("Order notification failed:", emailError);
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order,
      notificationSent,
      notificationMessage,
    });
  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Error updating order status",
      error: error.message,
    });
  }
};


// ADMIN ANALYTICS
export const getAdminAnalytics = async (req, res) => {
  try {
    const requestedPeriod = Number(req.query.period) || 30;
    const allowedPeriods = [7, 30, 90, 365];

    const period = allowedPeriods.includes(requestedPeriod)
      ? requestedPeriod
      : 30;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - period);
    startDate.setHours(0, 0, 0, 0);

    const dateFilter = {
      createdAt: { $gte: startDate },
    };

    const paidFilter = {
      ...dateFilter,
      status: "completed",
    };

    const [
      totalOrders,
      paidOrders,
      cancelledOrders,
      paidRevenueResult,
      salesTrend,
      topProducts,
      categorySales,
      paymentBreakdown,
      fulfillmentBreakdown,
      newCustomers,
      topCustomers,
    ] = await Promise.all([
      Order.countDocuments(dateFilter),

      Order.countDocuments(paidFilter),

      Order.countDocuments({
        ...dateFilter,
        orderStatus: "cancelled",
      }),

      Order.aggregate([
        { $match: paidFilter },
        {
          $group: {
            _id: null,
            revenue: { $sum: "$totalAmount" },
          },
        },
      ]),

      Order.aggregate([
        { $match: paidFilter },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: "Asia/Kathmandu",
              },
            },
            revenue: { $sum: "$totalAmount" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      Order.aggregate([
        { $match: paidFilter },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.productId",
            name: { $first: "$items.name" },
            image: { $first: "$items.image" },
            unitsSold: { $sum: "$items.quantity" },
            revenue: {
              $sum: {
                $ifNull: [
                  "$items.totalPrice",
                  {
                    $multiply: [
                      "$items.price",
                      "$items.quantity",
                    ],
                  },
                ],
              },
            },
          },
        },
        { $sort: { revenue: -1 } },
        { $limit: 5 },
      ]),

      Order.aggregate([
        { $match: paidFilter },
        { $unwind: "$items" },
        {
          $lookup: {
            from: Product.collection.name,
            localField: "items.productId",
            foreignField: "_id",
            as: "product",
          },
        },
        {
          $unwind: {
            path: "$product",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $group: {
            _id: {
              $ifNull: [
                "$product.category",
                "Uncategorized",
              ],
            },
            revenue: {
              $sum: {
                $ifNull: [
                  "$items.totalPrice",
                  {
                    $multiply: [
                      "$items.price",
                      "$items.quantity",
                    ],
                  },
                ],
              },
            },
            unitsSold: { $sum: "$items.quantity" },
          },
        },
        { $sort: { revenue: -1 } },
      ]),

      Order.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Order.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: "$orderStatus",
            count: { $sum: 1 },
          },
        },
      ]),

      User.countDocuments({
        createdAt: { $gte: startDate },
        role: "user",
      }),

      Order.aggregate([
        { $match: paidFilter },
        {
          $group: {
            _id: "$userId",
            totalSpent: { $sum: "$totalAmount" },
            orderCount: { $sum: 1 },
          },
        },
        { $sort: { totalSpent: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: User.collection.name,
            localField: "_id",
            foreignField: "_id",
            as: "customer",
          },
        },
        {
          $unwind: {
            path: "$customer",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 1,
            name: "$customer.name",
            email: "$customer.email",
            totalSpent: 1,
            orderCount: 1,
          },
        },
      ]),
    ]);

    const paidRevenue = paidRevenueResult[0]?.revenue || 0;

    const averageOrderValue =
      paidOrders > 0 ? paidRevenue / paidOrders : 0;

    return res.status(200).json({
      success: true,
      period,

      summary: {
        totalOrders,
        paidOrders,
        cancelledOrders,
        paidRevenue,
        averageOrderValue,
        newCustomers,
      },

      salesTrend,
      topProducts,
      categorySales,
      paymentBreakdown,
      fulfillmentBreakdown,
      topCustomers,
    });
  } catch (error) {
    console.error("Admin analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch analytics",
      error: error.message,
    });
  }
};
