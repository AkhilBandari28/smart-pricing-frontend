import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ShoppingBag, 
  CreditCard, 
  MapPin, 
  Phone, 
  Mail,
  ArrowLeft,
  ArrowRight,
  Package,
  Shield,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { checkoutAPI, negotiationAPI } from '../../services/api';
import { formatCurrency } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import { PageLoader } from '../../components/common/Loading';

const CheckoutPage = () => {
  const { negotiationId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [negotiation, setNegotiation] = useState(null);
  const [formData, setFormData] = useState({
    shippingAddress: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    phone: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchNegotiation = async () => {
      try {
        setLoading(true);
        const response = await negotiationAPI.getStatus(negotiationId);
        
        if (response.data.status !== 'ACCEPTED') {
          toast.error('This negotiation has not been accepted');
          navigate('/products');
          return;
        }
        
        setNegotiation(response.data);
      } catch (error) {
        console.error('Failed to fetch negotiation:', error);
        toast.error('Failed to load checkout details');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };

    fetchNegotiation();
  }, [negotiationId, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.shippingAddress.trim()) {
      newErrors.shippingAddress = 'Shipping address is required';
    }
    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }
    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    }
    if (!formData.zipCode.trim()) {
      newErrors.zipCode = 'ZIP code is required';
    }
    if (!formData.country.trim()) {
      newErrors.country = 'Country is required';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setSubmitting(true);
      const response = await checkoutAPI.createCheckout({
        negotiationId,
        ...formData
      });
      
      toast.success('Checkout created! Proceed to payment.');
      navigate(`/payment/${response.data.id}`);
    } catch (error) {
      console.error('Failed to create checkout:', error);
      toast.error(error.response?.data?.message || 'Failed to create checkout');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  const finalPrice = negotiation?.counterPrice || negotiation?.currentPrice;

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900">
      {/* Header */}
      <div className="bg-surface-900/50 border-b border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link 
            to={`/products/${negotiation?.productId}`}
            className="inline-flex items-center gap-2 text-surface-400 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to product
          </Link>
          <h1 className="text-3xl font-display font-bold text-white">Checkout</h1>
          <p className="text-surface-400 mt-1">Complete your purchase</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-accent-400" />
                  Shipping Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    label="Street Address"
                    name="shippingAddress"
                    value={formData.shippingAddress}
                    onChange={handleInputChange}
                    placeholder="123 Main Street, Apt 4B"
                    error={errors.shippingAddress}
                    icon={<MapPin className="w-5 h-5" />}
                  />
                  
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input
                      label="City"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      placeholder="New York"
                      error={errors.city}
                    />
                    <Input
                      label="State / Province"
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      placeholder="NY"
                      error={errors.state}
                    />
                  </div>
                  
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input
                      label="ZIP / Postal Code"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                      placeholder="10001"
                      error={errors.zipCode}
                    />
                    <Input
                      label="Country"
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      placeholder="United States"
                      error={errors.country}
                    />
                  </div>
                  
                  <Input
                    label="Phone Number"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+1 (555) 123-4567"
                    error={errors.phone}
                    icon={<Phone className="w-5 h-5" />}
                  />

                  {/* Contact Info (Read-only) */}
                  <div className="pt-4 border-t border-surface-700">
                    <p className="text-sm text-surface-400 mb-3">Contact Email</p>
                    <div className="flex items-center gap-3 bg-surface-800/50 rounded-lg px-4 py-3">
                      <Mail className="w-5 h-5 text-surface-400" />
                      <span className="text-white">{user?.email}</span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    loading={submitting}
                    size="lg"
                    className="w-full mt-6"
                  >
                    <CreditCard className="w-5 h-5 mr-2" />
                    Continue to Payment
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-accent-400" />
                    Order Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Product */}
                  <div className="flex gap-4 pb-4 border-b border-surface-700">
                    <div className="w-20 h-20 bg-surface-700 rounded-lg flex items-center justify-center">
                      <Package className="w-8 h-8 text-surface-400" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-white">{negotiation?.productName}</h4>
                      <p className="text-sm text-surface-400 mt-1">Qty: 1</p>
                    </div>
                  </div>

                  {/* Pricing */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-surface-400">Original Price</span>
                      <span className="text-surface-300 line-through">
                        {formatCurrency(negotiation?.originalPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-surface-400">Your Negotiated Price</span>
                      <span className="text-emerald-400 font-medium">
                        {formatCurrency(finalPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-surface-400">You Save</span>
                      <span className="text-emerald-400 font-medium">
                        {formatCurrency(negotiation?.originalPrice - finalPrice)}
                        <span className="text-xs ml-1">
                          ({((negotiation?.originalPrice - finalPrice) / negotiation?.originalPrice * 100).toFixed(1)}%)
                        </span>
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-surface-400">Shipping</span>
                      <span className="text-emerald-400">FREE</span>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="pt-4 border-t border-surface-700">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-medium text-white">Total</span>
                      <span className="text-2xl font-display font-bold text-accent-400">
                        {formatCurrency(finalPrice)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-surface-800/50 rounded-lg p-3 border border-surface-700/50 text-center">
                  <Shield className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
                  <p className="text-xs text-surface-300">Secure Payment</p>
                </div>
                <div className="bg-surface-800/50 rounded-lg p-3 border border-surface-700/50 text-center">
                  <Clock className="w-6 h-6 text-accent-400 mx-auto mb-2" />
                  <p className="text-xs text-surface-300">Fast Delivery</p>
                </div>
              </div>

              {/* Price Lock Warning */}
              {negotiation?.priceLockExpiry && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-amber-300">Price Lock Active</p>
                      <p className="text-xs text-surface-400 mt-1">
                        Complete your purchase before the lock expires to secure this price.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
