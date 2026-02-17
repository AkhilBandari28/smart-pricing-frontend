import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Package, 
  ArrowLeft, 
  CheckCircle, 
  Clock, 
  Truck,
  XCircle,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  AlertCircle,
  RefreshCw,
  Download
} from 'lucide-react';
import toast from 'react-hot-toast';
import { ordersAPI } from '../../services/api';
import { formatCurrency, formatDateTime, getOrderStatusColor, getPaymentStatusColor } from '../../utils/helpers';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import { PageLoader } from '../../components/common/Loading';

const ORDER_STEPS = [
  { key: 'PENDING', label: 'Order Placed', icon: Clock },
  { key: 'PROCESSING', label: 'Processing', icon: Package },
  { key: 'SHIPPED', label: 'Shipped', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered', icon: CheckCircle }
];
  
const OrderDetailPage = () => {
  // FIX: Route is /orders/:id so we need to extract 'id' and rename it to orderId
  const { id: orderId } = useParams();
  const navigate = useNavigate();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      // FIX: Check for valid orderId before making API call
      if (!orderId) {
        toast.error('Invalid order ID');
        navigate('/orders');
        return;
      }

      try {
        setLoading(true);
        const response = await ordersAPI.getOrderById(orderId);
        // FIX: Handle both response.data and response.data.data structures
        const orderData = response.data?.data || response.data;
        console.log('Order data received:', orderData);
        setOrder(orderData);
      } catch (error) {
        console.error('Failed to fetch order:', error);
        toast.error('Failed to load order details');
        navigate('/orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId, navigate]);

  const handleCancelOrder = async () => {
    try {
      setCancelling(true);
      await ordersAPI.cancelOrder(orderId);
      toast.success('Order cancelled successfully');
      
      // Refresh order data
      const response = await ordersAPI.getOrderById(orderId);
      // FIX: Handle both response structures
      const orderData = response.data?.data || response.data;
      setOrder(orderData);
      setCancelModalOpen(false);
    } catch (error) {
      console.error('Failed to cancel order:', error);
      toast.error(error.response?.data?.message || 'Failed to cancel order');
    } finally {
      setCancelling(false);
    }
  };

  const getCurrentStep = () => {
    if (order?.status === 'CANCELLED' || order?.status === 'REFUNDED') return -1;
    return ORDER_STEPS.findIndex(step => step.key === order?.status);
  };

  // Helper function to safely get prices
  const getOriginalPrice = () => order?.originalPrice || order?.basePrice || 0;
  const getFinalPrice = () => order?.finalPrice || order?.totalAmount || getOriginalPrice();
  const getSavings = () => Math.max(0, getOriginalPrice() - getFinalPrice());
  const getDiscountPercent = () => {
    const original = getOriginalPrice();
    const final = getFinalPrice();
    if (original <= 0 || final >= original) return 0;
    return Math.round(((original - final) / original) * 100);
  };

  if (loading) {
    return <PageLoader />;
  }

  const currentStep = getCurrentStep();
  const canCancel = ['PENDING', 'PROCESSING'].includes(order?.status);
  const statusConfig = getOrderStatusColor(order?.status) || { variant: 'default', label: order?.status };
  const paymentConfig = getPaymentStatusColor(order?.paymentStatus) || { variant: 'default', label: order?.paymentStatus };

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900">
      {/* Header */}
      <div className="bg-surface-900/50 border-b border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link 
            to="/orders"
            className="inline-flex items-center gap-2 text-surface-400 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to orders
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-3xl font-display font-bold text-white">
                  Order #{order?.orderId || order?.id || orderId}
                </h1>
                <Badge variant={statusConfig.variant}>{statusConfig.label || order?.status}</Badge>
              </div>
              <p className="text-surface-400">
                Placed on {formatDateTime(order?.createdAt)}
              </p>
            </div>
            <div className="flex gap-3">
              {canCancel && (
                <Button 
                  variant="danger" 
                  onClick={() => setCancelModalOpen(true)}
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Cancel Order
                </Button>
              )}
              <Button variant="secondary">
                <Download className="w-4 h-4 mr-2" />
                Invoice
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Order Progress */}
        {currentStep >= 0 && (
          <Card className="mb-8">
            <CardContent className="py-8">
              <div className="relative">
                {/* Progress Line */}
                <div className="absolute top-5 left-0 right-0 h-0.5 bg-surface-700">
                  <div 
                    className="h-full bg-gradient-to-r from-accent-500 to-accent-400 transition-all duration-500"
                    style={{ width: `${(currentStep / (ORDER_STEPS.length - 1)) * 100}%` }}
                  />
                </div>

                {/* Steps */}
                <div className="relative flex justify-between">
                  {ORDER_STEPS.map((step, index) => {
                    const isCompleted = index <= currentStep;
                    const isCurrent = index === currentStep;
                    const StepIcon = step.icon;
                    
                    return (
                      <div key={step.key} className="flex flex-col items-center">
                        <div className={`
                          w-10 h-10 rounded-full flex items-center justify-center transition-all
                          ${isCompleted 
                            ? 'bg-accent-500 text-white' 
                            : 'bg-surface-700 text-surface-400'
                          }
                          ${isCurrent ? 'ring-4 ring-accent-500/30' : ''}
                        `}>
                          <StepIcon className="w-5 h-5" />
                        </div>
                        <span className={`
                          mt-3 text-sm font-medium text-center
                          ${isCompleted ? 'text-white' : 'text-surface-400'}
                        `}>
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Cancelled/Refunded Notice */}
        {(order?.status === 'CANCELLED' || order?.status === 'REFUNDED') && (
          <div className={`mb-8 p-6 rounded-2xl border ${
            order?.status === 'REFUNDED' 
              ? 'bg-amber-500/10 border-amber-500/30'
              : 'bg-rose-500/10 border-rose-500/30'
          }`}>
            <div className="flex items-start gap-4">
              {order?.status === 'REFUNDED' ? (
                <RefreshCw className="w-6 h-6 text-amber-400 flex-shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 text-rose-400 flex-shrink-0" />
              )}
              <div>
                <h3 className={`font-semibold ${
                  order?.status === 'REFUNDED' ? 'text-amber-300' : 'text-rose-300'
                }`}>
                  {order?.status === 'REFUNDED' ? 'Order Refunded' : 'Order Cancelled'}
                </h3>
                <p className="text-surface-400 mt-1">
                  {order?.status === 'REFUNDED' 
                    ? 'This order has been refunded. The amount will be credited back to your payment method.'
                    : 'This order has been cancelled and will not be processed.'}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Product Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-accent-400" />
                  Order Items
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 p-4 bg-surface-800/50 rounded-xl">
                  <div className="w-24 h-24 bg-surface-700 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Package className="w-10 h-10 text-surface-400" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-white">
                      {order?.productName || order?.product?.name || `Product #${order?.productId}`}
                    </h4>
                    <p className="text-sm text-surface-400 mt-1">Quantity: {order?.quantity || 1}</p>
                    <div className="flex items-center gap-4 mt-3">
                      {getOriginalPrice() > 0 && (
                        <span className="text-surface-400 line-through text-sm">
                          {formatCurrency(getOriginalPrice())}
                        </span>
                      )}
                      <span className="text-lg font-display font-bold text-accent-400">
                        {formatCurrency(getFinalPrice())}
                      </span>
                      {getDiscountPercent() > 0 && (
                        <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded">
                          {getDiscountPercent()}% off
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Shipping Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-accent-400" />
                  Shipping Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-surface-400 mb-1">Delivery Address</p>
                    <p className="text-white">{order?.shippingAddress || 'Not provided'}</p>
                    <p className="text-surface-300">
                      {[order?.city, order?.state, order?.zipCode].filter(Boolean).join(', ') || 'N/A'}
                    </p>
                    <p className="text-surface-300">{order?.country || ''}</p>
                  </div>
                  <div>
                    <p className="text-sm text-surface-400 mb-1">Contact</p>
                    <p className="text-white flex items-center gap-2">
                      <Phone className="w-4 h-4 text-surface-400" />
                      {order?.phone || 'Not provided'}
                    </p>
                    <p className="text-white flex items-center gap-2 mt-2">
                      <Mail className="w-4 h-4 text-surface-400" />
                      {order?.email || order?.userEmail || 'Not provided'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Timeline */}
            {order?.timeline && order.timeline.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-accent-400" />
                    Order Timeline
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {order.timeline.map((event, index) => (
                      <div key={index} className="flex gap-4">
                        <div className="relative">
                          <div className="w-3 h-3 bg-accent-500 rounded-full mt-1.5"></div>
                          {index < order.timeline.length - 1 && (
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-0.5 h-full bg-surface-700"></div>
                          )}
                        </div>
                        <div className="pb-4">
                          <p className="font-medium text-white">{event.status}</p>
                          <p className="text-sm text-surface-400">{event.description}</p>
                          <p className="text-xs text-surface-500 mt-1">{formatDateTime(event.timestamp)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Payment Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-accent-400" />
                    Payment Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-surface-400">Payment Status</span>
                    <Badge variant={paymentConfig.variant}>
                      {paymentConfig.label || order?.paymentStatus || 'Pending'}
                    </Badge>
                  </div>
                  
                  <div className="pt-4 border-t border-surface-700 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-surface-400">Original Price</span>
                      <span className="text-surface-300 line-through">
                        {formatCurrency(getOriginalPrice())}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-surface-400">Negotiated Price</span>
                      <span className="text-emerald-400">
                        {formatCurrency(getFinalPrice())}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-surface-400">You Saved</span>
                      <span className="text-emerald-400">
                        {formatCurrency(getSavings())}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-surface-400">Shipping</span>
                      <span className="text-emerald-400">FREE</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-surface-700">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-white">Total Paid</span>
                      <span className="text-2xl font-display font-bold text-accent-400">
                        {formatCurrency(getFinalPrice())}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Help Card */}
              <Card className="bg-gradient-to-br from-primary-800/50 to-primary-900/50">
                <CardContent className="pt-6">
                  <AlertCircle className="w-8 h-8 text-accent-400 mb-3" />
                  <h4 className="font-medium text-white mb-2">Need Help?</h4>
                  <p className="text-sm text-surface-400 mb-4">
                    If you have any questions about your order, our support team is here to help.
                  </p>
                  <Button variant="secondary" size="sm" className="w-full">
                    Contact Support
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Order"
        size="sm"
      >
        <div className="space-y-4">
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-rose-300 font-medium">Are you sure?</p>
                <p className="text-sm text-surface-400 mt-1">
                  This action cannot be undone. If you've already paid, a refund will be processed.
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex gap-3">
            <Button
              variant="ghost"
              onClick={() => setCancelModalOpen(false)}
              className="flex-1"
            >
              Keep Order
            </Button>
            <Button
              variant="danger"
              onClick={handleCancelOrder}
              loading={cancelling}
              className="flex-1"
            >
              Cancel Order
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default OrderDetailPage;