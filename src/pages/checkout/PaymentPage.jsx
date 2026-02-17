import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { CreditCard, CheckCircle, Loader2, ShoppingBag, ArrowLeft, Lock, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { paymentAPI } from '../../services/api';
import { formatCurrency } from '../../utils/helpers';
import Button from '../../components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import { PageLoader } from '../../components/common/Loading';

const PaymentPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get order data from navigation state
  const orderFromState = location.state?.order;
  const finalPriceFromState = location.state?.finalPrice;
  
  const [order, setOrder] = useState(orderFromState || null);
  const [loading, setLoading] = useState(!orderFromState);
  const [processing, setProcessing] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);
  
  // Form state
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  useEffect(() => {
    // If we already have order data from navigation state, don't fetch
    if (orderFromState) {
      console.log('Using order from navigation state:', orderFromState);
      setOrder(orderFromState);
      setLoading(false);
      return;
    }
    
    // If no state data, create a minimal order object
    console.log('No order data in state, using orderId:', orderId);
    setOrder({
      orderId: orderId,
      finalPrice: finalPriceFromState || 0,
      paymentStatus: 'PENDING'
    });
    setLoading(false);
  }, [orderId, orderFromState, finalPriceFromState]);

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : value;
  };

  const formatExpiry = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const handlePayment = async () => {
    // Basic validation
    if (!cardNumber || cardNumber.replace(/\s/g, '').length < 16) {
      toast.error('Please enter a valid card number');
      return;
    }
    if (!cardName) {
      toast.error('Please enter cardholder name');
      return;
    }
    if (!expiry || expiry.length < 5) {
      toast.error('Please enter expiry date');
      return;
    }
    if (!cvv || cvv.length < 3) {
      toast.error('Please enter CVV');
      return;
    }

    try {
      setProcessing(true);
      
      // Create payment
      console.log('Creating payment for order:', orderId);
      const createResponse = await paymentAPI.create(orderId);
      console.log('Payment create response:', createResponse.data);
      
      const paymentData = createResponse.data?.data || createResponse.data;
      const paymentId = paymentData?.paymentId || paymentData?.id;
      
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Verify payment
      if (paymentId) {
        console.log('Verifying payment:', paymentId);
        const verifyResponse = await paymentAPI.verify(paymentId);
        console.log('Payment verify response:', verifyResponse.data);
      }
      
      setPaymentComplete(true);
      toast.success('Payment successful!');
      
      // Redirect to orders after 2 seconds
      setTimeout(() => {
        navigate('/orders');
      }, 2500);
      
    } catch (error) {
      console.error('Payment failed:', error);
      toast.error(error.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <PageLoader message="Loading order details..." />;
  }

  if (paymentComplete) {
    return (
      <div className="min-h-screen bg-surface-50 dark:bg-primary-950 flex items-center justify-center py-12">
        <div className="max-w-md w-full mx-auto px-4">
          <Card className="text-center">
            <CardContent className="py-12">
              <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                <CheckCircle className="w-10 h-10 text-emerald-500" />
              </div>
              <h2 className="text-2xl font-bold text-primary-900 dark:text-surface-100 mb-2">
                Payment Successful!
              </h2>
              <p className="text-surface-500 dark:text-surface-400 mb-4">
                Your order has been placed successfully.
              </p>
              <p className="text-lg font-semibold text-emerald-500 mb-6">
                {formatCurrency(order?.finalPrice || 0)}
              </p>
              <p className="text-sm text-surface-500">
                Redirecting to your orders...
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const finalPrice = order?.finalPrice || 0;

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-primary-950 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-primary-900 dark:text-surface-100 mb-2">
            Complete Your Purchase
          </h1>
          <p className="text-surface-500">Secure payment powered by SmartPrice</p>
        </div>

        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-surface-600 dark:text-surface-400 
                   hover:text-accent-500 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Payment Form */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-accent-500" />
                  Payment Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Card Preview */}
                <div className="bg-gradient-to-br from-primary-800 to-primary-900 rounded-xl p-6 text-white shadow-lg">
                  <div className="flex justify-between items-start mb-8">
                    <div className="w-12 h-8 bg-amber-400 rounded" />
                    <CreditCard className="w-8 h-8 opacity-50" />
                  </div>
                  <div className="font-mono text-xl tracking-widest mb-4">
                    {cardNumber || '•••• •••• •••• ••••'}
                  </div>
                  <div className="flex justify-between text-sm">
                    <div>
                      <div className="text-xs opacity-70">Card Holder</div>
                      <div className="uppercase">{cardName || 'YOUR NAME'}</div>
                    </div>
                    <div>
                      <div className="text-xs opacity-70">Expires</div>
                      <div>{expiry || 'MM/YY'}</div>
                    </div>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-primary-700 dark:text-primary-300 mb-2">
                      Card Number
                    </label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                      className="input-field font-mono"
                      disabled={processing}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-primary-700 dark:text-primary-300 mb-2">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value.toUpperCase())}
                      placeholder="JOHN DOE"
                      className="input-field"
                      disabled={processing}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-primary-700 dark:text-primary-300 mb-2">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        value={expiry}
                        onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                        placeholder="MM/YY"
                        maxLength={5}
                        className="input-field"
                        disabled={processing}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-primary-700 dark:text-primary-300 mb-2">
                        CVV
                      </label>
                      <input
                        type="password"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').substring(0, 4))}
                        placeholder="•••"
                        maxLength={4}
                        className="input-field"
                        disabled={processing}
                      />
                    </div>
                  </div>
                </div>

                {/* Security Note */}
                <div className="flex items-start gap-3 p-4 bg-emerald-500/10 rounded-xl">
                  <Shield className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                      Secure Payment
                    </p>
                    <p className="text-xs text-surface-500">
                      Your payment information is encrypted and secure.
                    </p>
                  </div>
                </div>

                {/* Demo Note */}
                <div className="flex items-start gap-3 p-4 bg-blue-500/10 rounded-xl">
                  <Lock className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                      Demo Mode
                    </p>
                    <p className="text-xs text-surface-500">
                      This is a demo. Use any card number for testing.
                    </p>
                  </div>
                </div>

                {/* Pay Button */}
                <Button
                  onClick={handlePayment}
                  className="w-full py-4 text-lg"
                  disabled={processing}
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5 mr-2" />
                      Pay {formatCurrency(finalPrice)}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-accent-500" />
                  Order Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-surface-200 dark:border-primary-700">
                  <span className="text-surface-600 dark:text-surface-400">Order ID</span>
                  <span className="font-mono font-medium text-primary-900 dark:text-surface-100">
                    #{orderId}
                  </span>
                </div>

                {order?.productId && (
                  <div className="flex justify-between items-center py-3 border-b border-surface-200 dark:border-primary-700">
                    <span className="text-surface-600 dark:text-surface-400">Product ID</span>
                    <span className="text-primary-900 dark:text-surface-100">{order.productId}</span>
                  </div>
                )}

                <div className="flex justify-between items-center py-3 border-b border-surface-200 dark:border-primary-700">
                  <span className="text-surface-600 dark:text-surface-400">Quantity</span>
                  <span className="text-primary-900 dark:text-surface-100">1</span>
                </div>

                <div className="flex justify-between items-center py-3 border-b border-surface-200 dark:border-primary-700">
                  <span className="text-surface-600 dark:text-surface-400">Subtotal</span>
                  <span className="text-primary-900 dark:text-surface-100">
                    {formatCurrency(finalPrice)}
                  </span>
                </div>

                <div className="flex justify-between items-center py-3 border-b border-surface-200 dark:border-primary-700">
                  <span className="text-surface-600 dark:text-surface-400">Shipping</span>
                  <span className="text-emerald-500 font-medium">FREE</span>
                </div>

                <div className="flex justify-between items-center py-3 border-b border-surface-200 dark:border-primary-700">
                  <span className="text-surface-600 dark:text-surface-400">Tax</span>
                  <span className="text-surface-500">Included</span>
                </div>

                <div className="flex justify-between items-center py-4 mt-2">
                  <span className="text-lg font-semibold text-primary-900 dark:text-surface-100">
                    Total
                  </span>
                  <span className="text-2xl font-bold text-accent-500">
                    {formatCurrency(finalPrice)}
                  </span>
                </div>

                <div className="flex justify-between items-center py-3 border-t border-surface-200 dark:border-primary-700">
                  <span className="text-surface-600 dark:text-surface-400">Status</span>
                  <span className="px-3 py-1 bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-full text-sm font-medium">
                    {order?.paymentStatus || 'PENDING'}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Delivery Info */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-base">Delivery Information</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-surface-500 dark:text-surface-400">
                  Digital delivery - You will receive access immediately after payment confirmation.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;