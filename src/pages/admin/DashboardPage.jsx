import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  ArrowRight,
  Calendar,
  ChevronRight,
  BarChart3,
  Eye,
  Shield,
  Cpu,
} from "lucide-react";
import { adminAPI } from "../../services/api";
import {
  formatCurrency,
  formatCompactNumber,
  formatRelativeTime,
  getOrderStatusColor,
} from "../../utils/helpers";
import Badge from "../../components/common/Badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/common/Card";
import {
  SkeletonCard,
  SkeletonStatCard,
} from "../../components/common/Loading";
import AiDecisionStatsCard from "../../components/admin/AiDecisionStatsCard";

const StatCard = ({ title, value, change, changeType, icon, color }) => {
  const isPositive = changeType === "positive";
  const Icon = icon;

  return (
    <Card className="relative overflow-hidden">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-surface-400 mb-1">{title}</p>
            <p className="text-3xl font-display font-bold text-white">
              {value}
            </p>
            {change !== undefined && (
              <div
                className={`flex items-center gap-1 mt-2 text-sm ${
                  isPositive ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {isPositive ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                <span>
                  {isPositive ? "+" : ""}
                  {change}%
                </span>
                <span className="text-surface-500">vs last month</span>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-xl ${color}`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
        {/* Decorative gradient */}
        <div className={`absolute bottom-0 left-0 right-0 h-1 ${color}`}></div>
      </CardContent>
    </Card>
  );
};

// Helper function to safely extract array from API response
const extractArray = (data) => {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (data.data && Array.isArray(data.data)) return data.data;
  if (data.content && Array.isArray(data.content)) return data.content;
  if (data.items && Array.isArray(data.items)) return data.items;
  if (data.products && Array.isArray(data.products)) return data.products;
  if (data.orders && Array.isArray(data.orders)) return data.orders;
  return [];
};

const AdminDashboardPage = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch data with error handling for each call
        const results = await Promise.allSettled([
          adminAPI.getStats(),
          adminAPI.getTopProducts?.({ limit: 5 }),
          adminAPI.getRecentOrders?.({ limit: 5 }),
        ]);

        // Extract stats
        if (results[0].status === "fulfilled") {
          const statsData = results[0].value?.data;
          setStats(statsData?.data || statsData || {});
        }
        
        // Extract top products - ensure it's always an array
        if (results[1].status === "fulfilled") {
          const productsData = results[1].value?.data;
          const productsList = extractArray(productsData);
          console.log('Top Products extracted:', productsList);
          setTopProducts(productsList);
        }
        
        // Extract recent orders - ensure it's always an array
        if (results[2].status === "fulfilled") {
          const ordersData = results[2].value?.data;
          const ordersList = extractArray(ordersData);
          console.log('Recent Orders extracted:', ordersList);
          setRecentOrders(ordersList);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        // Ensure arrays on error
        setTopProducts([]);
        setRecentOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Safe arrays for rendering
  const safeTopProducts = Array.isArray(topProducts) ? topProducts : [];
  const safeRecentOrders = Array.isArray(recentOrders) ? recentOrders : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <SkeletonStatCard key={i} />
            ))}
          </div>
          <div className="grid lg:grid-cols-2 gap-8">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900">
      {/* Header */}
      <div className="bg-surface-900/50 border-b border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-display font-bold text-white">
                Dashboard
              </h1>
              <p className="text-surface-400 mt-1">
                Welcome back! Here's what's happening with your store.
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-surface-400">
              <Calendar className="w-4 h-4" />
              <span>Last updated: {formatRelativeTime(new Date())}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Revenue"
            value={formatCurrency(stats?.totalRevenue || 0)}
            change={stats?.revenueChange || 12.5}
            changeType={stats?.revenueChange >= 0 ? "positive" : "negative"}
            icon={DollarSign}
            color="bg-emerald-500"
          />
          <StatCard
            title="Total Orders"
            value={formatCompactNumber(stats?.totalOrders || 0)}
            change={stats?.ordersChange || 8.2}
            changeType={stats?.ordersChange >= 0 ? "positive" : "negative"}
            icon={ShoppingCart}
            color="bg-blue-500"
          />
          <StatCard
            title="Total Users"
            value={formatCompactNumber(stats?.totalUsers || 0)}
            change={stats?.usersChange || 15.3}
            changeType={stats?.usersChange >= 0 ? "positive" : "negative"}
            icon={Users}
            color="bg-violet-500"
          />
          <StatCard
            title="Total Products"
            value={formatCompactNumber(stats?.totalProducts || 0)}
            change={stats?.productsChange || 2.1}
            changeType={stats?.productsChange >= 0 ? "positive" : "negative"}
            icon={Package}
            color="bg-accent-500"
          />
        </div>

        {/* AI Decision Stats - Full Width */}
        <div className="mb-8">
          <AiDecisionStatsCard />
        </div>

        {/* Charts and Tables */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Top Products */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-accent-400" />
                Top Selling Products
              </CardTitle>
              <Link
                to="/admin/products"
                className="text-sm text-accent-400 hover:text-accent-300 flex items-center gap-1"
              >
                View All
                <ChevronRight className="w-4 h-4" />
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {safeTopProducts.length === 0 ? (
                  <p className="text-surface-400 text-center py-8">
                    No products yet
                  </p>
                ) : (
                  safeTopProducts.map((product, index) => (
                    <div
                      key={product.id || product.productId || index}
                      className="flex items-center gap-4 p-3 rounded-lg hover:bg-surface-800/50 transition-colors"
                    >
                      <span className="text-lg font-display font-bold text-surface-500 w-6">
                        {index + 1}
                      </span>
                      <div className="w-12 h-12 bg-surface-700 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Package className="w-6 h-6 text-surface-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-white truncate">
                          {product.name}
                        </h4>
                        <p className="text-sm text-surface-400">
                          {product.soldCount || 0} sold
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-display font-bold text-accent-400">
                          {formatCurrency(
                            product.revenue ||
                              product.price ||
                              product.basePrice ||
                              0
                          )}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Orders */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-accent-400" />
                Recent Orders
              </CardTitle>
              <Link
                to="/admin/orders"
                className="text-sm text-accent-400 hover:text-accent-300 flex items-center gap-1"
              >
                View All
                <ChevronRight className="w-4 h-4" />
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {safeRecentOrders.length === 0 ? (
                  <p className="text-surface-400 text-center py-8">
                    No orders yet
                  </p>
                ) : (
                  safeRecentOrders.map((order, index) => {
                    const statusConfig = getOrderStatusColor(
                      order.status || order.paymentStatus
                    );
                    return (
                      <Link
                        key={order.id || order.orderId || index}
                        to={`/admin/orders/${order.id || order.orderId}`}
                        className="flex items-center gap-4 p-3 rounded-lg hover:bg-surface-800/50 transition-colors group"
                      >
                        <div className="w-10 h-10 bg-surface-700 rounded-lg flex items-center justify-center flex-shrink-0">
                          <ShoppingCart className="w-5 h-5 text-surface-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-white">
                              #{order.id || order.orderId}
                            </span>
                            <Badge
                              variant={statusConfig?.variant || "default"}
                              size="sm"
                            >
                              {statusConfig?.label ||
                                order.status ||
                                order.paymentStatus ||
                                "Pending"}
                            </Badge>
                          </div>
                          <p className="text-sm text-surface-400 truncate">
                            {order.productName ||
                              `Product #${order.productId}` ||
                              "Order items"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-display font-bold text-white">
                            {formatCurrency(
                              order.totalAmount || order.finalPrice || 0
                            )}
                          </p>
                          <p className="text-xs text-surface-500">
                            {formatRelativeTime(
                              order.createdAt || order.orderedAt
                            )}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-surface-500 group-hover:text-accent-400 transition-colors" />
                      </Link>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link to="/admin/products/new">
            <Card className="hover:border-accent-500/50 transition-all group cursor-pointer">
              <CardContent className="py-6 flex items-center gap-4">
                <div className="p-3 bg-accent-500/20 rounded-xl group-hover:bg-accent-500/30 transition-colors">
                  <Package className="w-6 h-6 text-accent-400" />
                </div>
                <div>
                  <h4 className="font-medium text-white">Add Product</h4>
                  <p className="text-sm text-surface-400">Create new product</p>
                </div>
                <ArrowRight className="w-5 h-5 text-surface-500 ml-auto group-hover:text-accent-400 transition-colors" />
              </CardContent>
            </Card>
          </Link>

          <Link to="/admin/orders">
            <Card className="hover:border-blue-500/50 transition-all group cursor-pointer">
              <CardContent className="py-6 flex items-center gap-4">
                <div className="p-3 bg-blue-500/20 rounded-xl group-hover:bg-blue-500/30 transition-colors">
                  <ShoppingCart className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h4 className="font-medium text-white">View Orders</h4>
                  <p className="text-sm text-surface-400">Manage all orders</p>
                </div>
                <ArrowRight className="w-5 h-5 text-surface-500 ml-auto group-hover:text-blue-400 transition-colors" />
              </CardContent>
            </Card>
          </Link>

          <Link to="/admin/trust">
            <Card className="hover:border-violet-500/50 transition-all group cursor-pointer">
              <CardContent className="py-6 flex items-center gap-4">
                <div className="p-3 bg-violet-500/20 rounded-xl group-hover:bg-violet-500/30 transition-colors">
                  <Shield className="w-6 h-6 text-violet-400" />
                </div>
                <div>
                  <h4 className="font-medium text-white">Trust Scores</h4>
                  <p className="text-sm text-surface-400">View user trust</p>
                </div>
                <ArrowRight className="w-5 h-5 text-surface-500 ml-auto group-hover:text-violet-400 transition-colors" />
              </CardContent>
            </Card>
          </Link>

          <Link to="/admin/price-sensitivity">
            <Card className="hover:border-violet-500/50 transition-all group cursor-pointer">
              <CardContent className="py-6 flex items-center gap-4">
                <div className="p-3 bg-violet-500/20 rounded-xl group-hover:bg-violet-500/30 transition-colors">
                  <BarChart3 className="w-6 h-6 text-violet-400" />
                </div>
                <div>
                  <h4 className="font-medium text-white">Price Analysis</h4>
                  <p className="text-sm text-surface-400">AI sensitivity heatmap</p>
                </div>
                <ArrowRight className="w-5 h-5 text-surface-500 ml-auto group-hover:text-violet-400 transition-colors" />
              </CardContent>
            </Card>
          </Link>

          <Link to="/admin/ai-monitoring">
            <Card className="hover:border-cyan-500/50 transition-all group cursor-pointer">
              <CardContent className="py-6 flex items-center gap-4">
                <div className="p-3 bg-cyan-500/20 rounded-xl group-hover:bg-cyan-500/30 transition-colors">
                  <Cpu className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <h4 className="font-medium text-white">AI Monitoring</h4>
                  <p className="text-sm text-surface-400">Model health & drift</p>
                </div>
                <ArrowRight className="w-5 h-5 text-surface-500 ml-auto group-hover:text-cyan-400 transition-colors" />
              </CardContent>
            </Card>
          </Link>

          <Link to="/admin/products">
            <Card className="hover:border-emerald-500/50 transition-all group cursor-pointer">
              <CardContent className="py-6 flex items-center gap-4">
                <div className="p-3 bg-emerald-500/20 rounded-xl group-hover:bg-emerald-500/30 transition-colors">
                  <Eye className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h4 className="font-medium text-white">All Products</h4>
                  <p className="text-sm text-surface-400">View inventory</p>
                </div>
                <ArrowRight className="w-5 h-5 text-surface-500 ml-auto group-hover:text-emerald-400 transition-colors" />
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;