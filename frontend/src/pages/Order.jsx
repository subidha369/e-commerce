import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const paymentStatusStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  failed: "bg-red-50 text-red-700 border-red-200"
};

const orderStatusStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-gray-100 text-gray-500 border-gray-200"
};

function StatusBadge({ label, styleMap, value }) {
  const classes = styleMap[value] || "bg-gray-50 text-gray-600 border-gray-200";
  return (
    <span className={`text-xs font-semibold px-3 py-1 rounded-full border capitalize ${classes}`}>
      {label}: {value}
    </span>
  );
}

export default function Order() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await axios.get("/orders/my-orders", {
          withCredentials: true
        });
        setOrders(response.data.orders || []);
      } catch (err) {
        console.error("Fetch orders error:", err);
        setError(err.response?.data?.message || "Failed to load orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-14 w-14 border-4 border-red-200 border-t-red-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <p className="text-red-600 font-medium">{error}</p>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-8xl mb-6">📦</div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">No Orders Yet</h2>
          <p className="text-gray-500 mb-8 text-lg">
            You haven't placed any orders yet.
          </p>
          <Link
            to="/products"
            className="inline-block px-8 py-4 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition shadow-lg shadow-primary-600/20"
          >
            Start Shopping →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Your Orders</h1>

        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
            >
              {/* Order header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-6 border-b border-gray-100">
                <div>
                  <p className="text-sm text-gray-500">
                    Order placed {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "long",
                      day: "numeric"
                    })}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Order ID: {order.purchaseOrderId || order._id}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge label="Payment" styleMap={paymentStatusStyles} value={order.status} />
                  <StatusBadge label="Delivery" styleMap={orderStatusStyles} value={order.orderStatus} />
                </div>
              </div>

              {/* Order items */}
              <div className="divide-y divide-gray-50">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-6">
                    <img
                      src={item.image || "https://placehold.co/80x80/fafafa/cccccc?text=No+Image"}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{item.name}</p>
                      <p className="text-sm text-gray-500">
                        Qty: {item.quantity} × रू {item.price?.toLocaleString("en-IN")}
                      </p>
                    </div>
                    <p className="font-semibold text-gray-900">
                      रू {item.totalPrice?.toLocaleString("en-IN")}
                    </p>
                  </div>
                ))}
              </div>

              {/* Order total */}
              <div className="flex justify-between items-center p-6 bg-gray-50/50">
                <span className="text-gray-600 font-medium">Total</span>
                <span className="text-xl font-bold text-primary-600">
                  रू {order.totalAmount?.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

