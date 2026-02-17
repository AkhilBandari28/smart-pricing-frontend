import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Package, 
  ArrowRight,
  Download,
  Share2,
  Mail,
  Loader2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { paymentAPI } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/helpers';
import Button from '../../components/common/Button';
import { Card, CardContent } from '../../components/common/Card';
import { PageLoader } from '../../components/common/Loading';

const PaymentVerificationPage = () => {
  const { paymentId } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [payment, setPayment] = useState(null);

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        setLoading(true);
        const response = await paymentAPI.verifyPayment(paymentId);
        setPayment(response.data);
        
        // Trigger confetti on success
        if (response.data.status === 'SUCCESS') {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
        }
      } catch (error) {
        console.error('Failed to verify payment:', error);
        setPayment({ status: 'FAILED', error: 'Failed to verify payment status' });
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [paymentId]);

  if (loading) {
    return <PageLoader />;
  }

  const isSuccess = payment?.status === 'SUCCESS';
  const isPending = payment?.status === 'PENDING';

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Status Card */}
        <Card className="text-center">
          <CardContent className="py-12">
            {isSuccess ? (
              <>
                <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-emerald-400" />
                </div>
                <h1 className="text-3xl font-display font-bold text-white mb-2">
                  Payment Successful!
                </h1>
                <p className="text-surface-400 mb-8">
                  Thank you for your purchase. Your order has been confirmed.
                </p>
              </>
            ) : isPending ? (
              <>
                <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Loader2 className="w-10 h-10 text-amber-400 animate-spin" />
                </div>
                <h1 className="text-3xl font-display font-bold text-white mb-2">
                  Payment Processing
                </h1>
                <p className="text-surface-400 mb-8">
                  Your payment is being processed. This may take a few moments.
                </p>
              </>
            ) : (
              <>
                <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <XCircle className="w-10 h-10 text-rose-400" />
                </div>
                <h1 className="text-3xl font-display font-bold text-white mb-2">
                  Payment Failed
                </h1>
                <p className="text-surface-400 mb-8">
                  We couldn't process your payment. Please try again.
                </p>
              </>
            )}

            {/* Order Details */}
            {isSuccess && (
              <div className="bg-surface-800/50 rounded-xl p-6 mb-8 text-left">
                <h3 className="text-sm font-medium text-surface-400 mb-4 uppercase tracking-wider">
                  Order Details
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-surface-400">Order ID</span>
                    <span className="text-white font-mono">#{payment?.orderId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-surface-400">Transaction ID</span>
                    <span className="text-white font-mono text-sm">{payment?.transactionId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-surface-400">Date</span>
                    <span className="text-white">{formatDateTime(payment?.createdAt)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-surface-400">Product</span>
                    <span className="text-white">{payment?.productName}</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-surface-700">
                    <span className="text-surface-400">Amount Paid</span>
                    <span className="text-xl font-display font-bold text-accent-400">
                      {formatCurrency(payment?.amount)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-3">
              {isSuccess ? (
                <>
                  <Button
                    onClick={() => navigate(`/orders/${payment?.orderId}`)}
                    size="lg"
                    className="w-full"
                  >
                    <Package className="w-5 h-5 mr-2" />
                    View Order
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <div className="flex gap-3">
                    <Button
                      variant="secondary"
                      onClick={() => navigate('/products')}
                      className="flex-1"
                    >
                      Continue Shopping
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => navigate('/orders')}
                      className="flex-1"
                    >
                      Order History
                    </Button>
                  </div>
                </>
              ) : isPending ? (
                <Button
                  onClick={() => window.location.reload()}
                  size="lg"
                  className="w-full"
                >
                  <Clock className="w-5 h-5 mr-2" />
                  Check Status
                </Button>
              ) : (
                <>
                  <Button
                    onClick={() => navigate(-1)}
                    size="lg"
                    className="w-full"
                  >
                    Try Again
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => navigate('/products')}
                    className="w-full"
                  >
                    Return to Products
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Next Steps */}
        {isSuccess && (
          <div className="mt-8 grid sm:grid-cols-3 gap-4">
            <Card className="text-center p-4">
              <Mail className="w-8 h-8 text-accent-400 mx-auto mb-3" />
              <h4 className="font-medium text-white text-sm mb-1">Confirmation Email</h4>
              <p className="text-xs text-surface-400">
                A confirmation email has been sent to your inbox
              </p>
            </Card>
            <Card className="text-center p-4">
              <Package className="w-8 h-8 text-accent-400 mx-auto mb-3" />
              <h4 className="font-medium text-white text-sm mb-1">Order Processing</h4>
              <p className="text-xs text-surface-400">
                We're preparing your order for shipment
              </p>
            </Card>
            <Card className="text-center p-4">
              <Share2 className="w-8 h-8 text-accent-400 mx-auto mb-3" />
              <h4 className="font-medium text-white text-sm mb-1">Track Order</h4>
              <p className="text-xs text-surface-400">
                You'll receive tracking info via email
              </p>
            </Card>
          </div>
        )}

        {/* Support Link */}
        <div className="mt-8 text-center">
          <p className="text-sm text-surface-400">
            Need help?{' '}
            <Link to="/support" className="text-accent-400 hover:text-accent-300 transition-colors">
              Contact Support
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

// Add confetti as inline function since we don't have the library
// In production, you'd use the canvas-confetti package
if (typeof window !== 'undefined' && !window.confetti) {
  window.confetti = () => {};
}

export default PaymentVerificationPage;
