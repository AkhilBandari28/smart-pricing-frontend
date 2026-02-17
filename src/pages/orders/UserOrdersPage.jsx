import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { 
  Package, 
  ChevronRight, 
  Clock, 
  CheckCircle, 
  XCircle,
  Truck,
  AlertCircle,
  Filter,
  Calendar
} from 'lucide-react';
import { ordersAPI } from '../../services/api';
import { formatCurrency, formatDate, formatRelativeTime, getOrderStatusColor } from '../../utils/helpers';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import { Card, CardContent } from '../../components/common/Card';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonCard } from '../../components/common/Loading';

const STATUS_ICONS = {
  PENDING: Clock,
  CREATED: Clock,
  PROCESSING: Package,
  PAID: CheckCircle,
  SHIPPED: Truck,
  DELIVERED: CheckCircle,
  CANCELLED: XCircle,
  REFUNDED: AlertCircle
};

const UserOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 0,
    size: 10,
    totalPages: 0,
    totalElements: 0
  });
  const [statusFilter, setStatusFilter] = useState('');

  const fetchOrders = useCallback(async (page = 0) => {
    try {
      setLoading(true);
      const params = { page, size: pagination.size };
      if (statusFilter) params.status = statusFilter;
      
      const response = await ordersAPI.getMyOrders(params);
      
      // Handle ApiResponse structure { code, message, data }
      const ordersData = response.data?.data || response.data?.content || response.data || [];
      
      // Ensure ordersData is an array
      const ordersList = Array.isArray(ordersData) ? ordersData : [];
      
      setOrders(ordersList);
      setPagination(prev => ({
        ...prev,
        page: response.data?.number || page,
        totalPages: response.data?.totalPages || 1,
        totalElements: response.data?.totalElements || ordersList.length
      }));
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, pagination.size]);

  useEffect(() => {
    fetchOrders(0);
  }, [fetchOrders]);

  const handlePageChange = (newPage) => {
    fetchOrders(newPage);
  };

  const getStatusBadge = (status) => {
    const { variant, label } = getOrderStatusColor(status);
    return <Badge variant={variant}>{label || status}</Badge>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900">
      {/* Header */}
      <div className="bg-surface-900/50 border-b border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-display font-bold text-white">My Orders</h1>
              <p className="text-surface-400 mt-1">
                View and track your order history
              </p>
            </div>
            <Link to="/products">
              <Button variant="secondary">
                <Package className="w-4 h-4 mr-2" />
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <Filter className="w-5 h-5 text-surface-400" />
          <span className="text-surface-400 text-sm">Filter by status:</span>
          <div className="flex flex-wrap gap-2">
            {['', 'PENDING', 'CREATED', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  statusFilter === status
                    ? 'bg-accent-500 text-white'
                    : 'bg-surface-800 text-surface-300 hover:bg-surface-700'
                }`}
              >
                {status || 'All'}
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No orders found"
            description={statusFilter 
              ? `You don't have any ${statusFilter.toLowerCase()} orders`
              : "You haven't placed any orders yet"
            }
            action={
              <Link to="/products">
                <Button>Browse Products</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {orders.map(order => {
              // 🔥 FIX: Use correct field names from backend
              const orderStatus = order.status || order.paymentStatus || 'PENDING';
              const StatusIcon = STATUS_ICONS[orderStatus] || Package;
              const orderId = order.orderId || order.id;
              const orderDate = order.orderedAt || order.createdAt;
              
              return (
                <Link key={orderId} to={`/orders/${orderId}`}>
                  <Card className="hover:border-accent-500/50 transition-all group">
                    <CardContent className="p-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-6">
                        {/* Order Icon */}
                        <div className="w-16 h-16 bg-surface-700/50 rounded-xl flex items-center justify-center flex-shrink-0">
                          <StatusIcon className={`w-8 h-8 ${
                            orderStatus === 'DELIVERED' || orderStatus === 'PAID' ? 'text-emerald-400' :
                            orderStatus === 'CANCELLED' || orderStatus === 'REFUNDED' ? 'text-rose-400' :
                            orderStatus === 'SHIPPED' ? 'text-blue-400' :
                            'text-surface-400'
                          }`} />
                        </div>

                        {/* Order Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="font-display font-semibold text-white">
                              Order #{orderId}
                            </h3>
                            {getStatusBadge(orderStatus)}
                          </div>
                          <p className="text-surface-400 text-sm truncate">
                            {order.productName || 'Product'}
                          </p>
                          <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-surface-500">
                            {orderDate && (
                              <>
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4" />
                                  {formatDate(orderDate)}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  {formatRelativeTime(orderDate)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Price & Arrow */}
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-xl font-display font-bold text-accent-400">
                              {formatCurrency(order.finalPrice || order.totalAmount)}
                            </p>
                            {order.originalPrice && order.originalPrice > (order.finalPrice || order.totalAmount) && (
                              <p className="text-sm text-emerald-400">
                                Saved {formatCurrency(order.originalPrice - (order.finalPrice || order.totalAmount))}
                              </p>
                            )}
                          </div>
                          <ChevronRight className="w-5 h-5 text-surface-400 group-hover:text-accent-400 transition-colors" />
                        </div>
                      </div>

                      {/* Progress Bar for Active Orders */}
                      {['PENDING', 'CREATED', 'PROCESSING', 'SHIPPED'].includes(orderStatus) && (
                        <div className="px-6 pb-6">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-surface-700 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-accent-500 to-accent-400 rounded-full transition-all duration-500"
                                style={{ 
                                  width: orderStatus === 'PENDING' || orderStatus === 'CREATED' ? '25%' : 
                                         orderStatus === 'PROCESSING' ? '50%' : 
                                         orderStatus === 'SHIPPED' ? '75%' : '100%' 
                                }}
                              />
                            </div>
                            <span className="text-xs text-surface-400">
                              {orderStatus === 'PENDING' || orderStatus === 'CREATED' ? 'Awaiting payment' :
                               orderStatus === 'PROCESSING' ? 'Being prepared' :
                               'On the way'}
                            </span>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && orders.length > 0 && pagination.totalPages > 1 && (
          <div className="mt-8">
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.totalElements}
              itemsPerPage={pagination.size}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default UserOrdersPage;