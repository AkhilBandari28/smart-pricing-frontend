import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShoppingCart, 
  ChevronRight, 
  Clock, 
  CheckCircle, 
  XCircle,
  Truck,
  Package,
  Filter,
  Search,
  RefreshCw,
  Eye,
  MoreVertical
} from 'lucide-react';
import toast from 'react-hot-toast';
import { ordersAPI } from '../../services/api';
import { formatCurrency, formatDateTime, formatRelativeTime, getOrderStatusColor } from '../../utils/helpers';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader, SkeletonTable } from '../../components/common/Loading';

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'REFUNDED', label: 'Refunded' }
];

// Helper function to safely extract array from API response
const extractArray = (data) => {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (data.content && Array.isArray(data.content)) return data.content;
  if (data.data && Array.isArray(data.data)) return data.data;
  if (data.orders && Array.isArray(data.orders)) return data.orders;
  if (data.items && Array.isArray(data.items)) return data.items;
  return [];
};

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 0,
    size: 10,
    totalPages: 0,
    totalElements: 0
  });
  const [filters, setFilters] = useState({
    status: '',
    search: ''
  });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState('');

  const fetchOrders = useCallback(async (page = 0) => {
    try {
      setLoading(true);
      const params = { 
        page, 
        size: pagination.size,
        ...filters
      };
      
      const response = await ordersAPI.getAllOrders(params);
      console.log('Orders API response:', response.data);
      
      // Safely extract orders array
      const ordersList = extractArray(response.data);
      setOrders(ordersList);
      
      // Extract pagination info
      const responseData = response.data || {};
      setPagination(prev => ({
        ...prev,
        page: responseData.number ?? responseData.page ?? page,
        totalPages: responseData.totalPages ?? 1,
        totalElements: responseData.totalElements ?? ordersList.length
      }));
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      toast.error('Failed to load orders');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.size]);

  useEffect(() => {
    fetchOrders(0);
  }, [fetchOrders]);

  const handlePageChange = (newPage) => {
    fetchOrders(newPage);
  };

  const handleStatusChange = async () => {
    if (!selectedOrder || !newStatus) return;

    const orderId = selectedOrder.id || selectedOrder.orderId;

    try {
      setUpdating(true);
      await ordersAPI.updateOrderStatus(orderId, newStatus);
      toast.success('Order status updated');
      setStatusModalOpen(false);
      setSelectedOrder(null);
      setNewStatus('');
      fetchOrders(pagination.page);
    } catch (error) {
      console.error('Failed to update order status:', error);
      toast.error(error.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleProcessRefund = async (orderId) => {
    if (!window.confirm('Are you sure you want to process a refund for this order?')) return;

    try {
      await ordersAPI.processRefund(orderId);
      toast.success('Refund processed successfully');
      fetchOrders(pagination.page);
    } catch (error) {
      console.error('Failed to process refund:', error);
      toast.error(error.response?.data?.message || 'Failed to process refund');
    }
  };

  const openStatusModal = (order) => {
    setSelectedOrder(order);
    setNewStatus(order.status || 'PENDING');
    setStatusModalOpen(true);
  };

  // Safe orders array for rendering
  const safeOrders = Array.isArray(orders) ? orders : [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900">
      {/* Header */}
      <div className="bg-surface-900/50 border-b border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-display font-bold text-white">All Orders</h1>
              <p className="text-surface-400 mt-1">
                Manage and track customer orders
              </p>
            </div>
            <Button 
              variant="secondary"
              onClick={() => fetchOrders(pagination.page)}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="py-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search by order ID or customer..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  icon={<Search className="w-5 h-5" />}
                />
              </div>
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="px-4 py-2.5 bg-surface-800 border border-surface-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-accent-500"
              >
                {STATUS_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Orders Table */}
        <Card>
          <CardContent className="p-0">
            {loading ? (
              <SkeletonTable rows={5} cols={6} />
            ) : safeOrders.length === 0 ? (
              <EmptyState
                icon={ShoppingCart}
                title="No orders found"
                description={filters.status || filters.search 
                  ? "No orders match your current filters"
                  : "Orders will appear here once customers make purchases"
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-surface-700">
                      <th className="text-left py-4 px-6 text-sm font-medium text-surface-400">Order ID</th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-surface-400">Customer</th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-surface-400">Product</th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-surface-400">Amount</th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-surface-400">Status</th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-surface-400">Date</th>
                      <th className="text-right py-4 px-6 text-sm font-medium text-surface-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {safeOrders.map((order, index) => {
                      const orderId = order.id || order.orderId || index;
                      const statusConfig = getOrderStatusColor(order.status) || { variant: 'default', label: order.status };
                      
                      return (
                        <tr 
                          key={orderId} 
                          className="border-b border-surface-800 hover:bg-surface-800/30 transition-colors"
                        >
                          <td className="py-4 px-6">
                            <span className="font-mono text-white">#{orderId}</span>
                          </td>
                          <td className="py-4 px-6">
                            <div>
                              <p className="text-white">{order.customerName || order.userName || order.email || 'N/A'}</p>
                              <p className="text-sm text-surface-400">{order.email || order.userEmail || ''}</p>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <p className="text-surface-200 truncate max-w-[200px]">
                              {order.productName || order.product?.name || `Product #${order.productId}` || 'N/A'}
                            </p>
                          </td>
                          <td className="py-4 px-6">
                            <span className="font-display font-bold text-accent-400">
                              {formatCurrency(order.totalAmount || order.finalPrice || 0)}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <Badge variant={statusConfig.variant}>
                              {statusConfig.label || order.status || 'Pending'}
                            </Badge>
                          </td>
                          <td className="py-4 px-6">
                            <div>
                              <p className="text-surface-200">{formatDateTime(order.createdAt || order.orderedAt)}</p>
                              <p className="text-xs text-surface-500">{formatRelativeTime(order.createdAt || order.orderedAt)}</p>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center justify-end gap-2">
                              <Link to={`/admin/orders/${orderId}`}>
                                <Button variant="ghost" size="sm">
                                  <Eye className="w-4 h-4" />
                                </Button>
                              </Link>
                              <div className="relative group">
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                                <div className="absolute right-0 top-full mt-1 w-48 bg-surface-800 border border-surface-700 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                                  <button
                                    onClick={() => openStatusModal(order)}
                                    className="w-full text-left px-4 py-2 text-sm text-surface-200 hover:bg-surface-700 rounded-t-lg"
                                  >
                                    Update Status
                                  </button>
                                  {order.status !== 'REFUNDED' && order.status !== 'CANCELLED' && (
                                    <button
                                      onClick={() => handleProcessRefund(orderId)}
                                      className="w-full text-left px-4 py-2 text-sm text-rose-400 hover:bg-surface-700 rounded-b-lg"
                                    >
                                      Process Refund
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pagination */}
        {!loading && safeOrders.length > 0 && pagination.totalPages > 1 && (
          <div className="mt-6">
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

      {/* Status Update Modal */}
      <Modal
        isOpen={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        title="Update Order Status"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <p className="text-sm text-surface-400 mb-2">
              Order #{selectedOrder?.id || selectedOrder?.orderId}
            </p>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full px-4 py-3 bg-surface-800 border border-surface-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-accent-500"
            >
              {STATUS_OPTIONS.filter(o => o.value).map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex gap-3">
            <Button
              variant="ghost"
              onClick={() => setStatusModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleStatusChange}
              loading={updating}
              className="flex-1"
            >
              Update Status
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminOrdersPage;