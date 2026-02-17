import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Package, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { productsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/helpers';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import { Card, CardContent } from '../../components/common/Card';
import { PageLoader } from '../../components/common/Loading';
import NegotiationInterface from '../../components/negotiation/NegotiationInterface';

const ProductDetailPage = () => {
  const { id: urlId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProduct = useCallback(async () => {
    if (!urlId || urlId === 'undefined') {
      toast.error('Invalid product ID');
      navigate('/products');
      return;
    }
    
    try {
      setLoading(true);
      const response = await productsAPI.getById(urlId);
      console.log('Product API response:', response.data);
      
      // Handle nested data structure: response.data.data or response.data
      const productData = response.data?.data || response.data;
      console.log('Product data extracted:', productData);
      
      setProduct(productData);
    } catch (error) {
      console.error('Failed to load product:', error);
      toast.error('Failed to load product');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  }, [urlId, navigate]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  if (loading) {
    return <PageLoader />;
  }

  if (!product) {
    return null;
  }

  // Get price - backend uses basePrice
  const productPrice = product.basePrice || product.price || product.originalPrice || product.listPrice || 0;
  
  // Get ID - backend uses productId
  const productId = product.productId || product.id || product._id || urlId;
  
  const isOutOfStock = (product.stock === 0 || product.quantity === 0);

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-primary-950 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back button */}
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-surface-600 dark:text-surface-400 
                   hover:text-accent-500 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Product Image */}
          <div className="relative">
            <div className="aspect-square bg-surface-100 dark:bg-primary-900 rounded-2xl overflow-hidden">
              {product.imageUrl || product.image ? (
                <img 
                  src={product.imageUrl || product.image} 
                  alt={product.name || 'Product'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="w-32 h-32 text-surface-300 dark:text-primary-600" />
                </div>
              )}
            </div>
            
            {/* Stock badge */}
            <div className="absolute top-4 right-4">
              <Badge variant={isOutOfStock ? 'danger' : 'success'}>
                {isOutOfStock ? 'Out of stock' : 'in stock'}
              </Badge>
            </div>
          </div>

          {/* Product Info */}
          <div>
            {/* Category */}
            <p className="text-accent-500 font-medium mb-2">
              {product.category || 'Uncategorized'}
            </p>
            
            {/* Title */}
            <h1 className="text-3xl font-display font-bold text-primary-900 dark:text-surface-100 mb-4">
              {product.name || 'Unnamed Product'}
            </h1>

            {/* Price */}
            <div className="mb-6">
              <p className="text-sm text-surface-500 mb-1">List Price</p>
              <p className="text-4xl font-bold text-primary-900 dark:text-surface-100">
                {formatCurrency(productPrice)}
              </p>
              {product.minPrice && (
                <p className="text-sm text-surface-500 mt-1">
                  Minimum negotiable: {formatCurrency(product.minPrice)}
                </p>
              )}
            </div>

            {/* Negotiation Section */}
            {isAuthenticated ? (
              <NegotiationInterface
                productId={productId}
                originalPrice={productPrice}
                onNegotiationUpdate={(neg) => console.log('Negotiation updated:', neg)}
              />
            ) : (
              <Card className="mb-6">
                <CardContent className="py-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-accent-500/10 flex items-center justify-center flex-shrink-0">
                      <ShoppingBag className="w-6 h-6 text-accent-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-primary-900 dark:text-surface-100 mb-1">
                        Ready to negotiate?
                      </h3>
                      <p className="text-sm text-surface-500 dark:text-surface-400 mb-4">
                        Sign in to start negotiating for the best price on this product.
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <Button onClick={() => navigate('/auth/login')}>
                          Sign In
                        </Button>
                        <Button variant="secondary" onClick={() => navigate('/auth/register')}>
                          Create Account
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Product Details */}
            <div className="border-t border-surface-200 dark:border-primary-800 pt-6">
              <h2 className="font-semibold text-primary-900 dark:text-surface-100 mb-4 uppercase tracking-wider text-sm">
                Product Details
              </h2>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-surface-500 mb-1">Category</p>
                  <p className="font-medium text-primary-900 dark:text-surface-100">
                    {product.category || 'Uncategorized'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-surface-500 mb-1">Availability</p>
                  <p className="font-medium text-primary-900 dark:text-surface-100">
                    {product.stock ?? product.quantity ?? 0} units
                  </p>
                </div>
                <div>
                  <p className="text-sm text-surface-500 mb-1">Listed</p>
                  <p className="font-medium text-primary-900 dark:text-surface-100">
                    {product.createdAt ? new Date(product.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-surface-500 mb-1">Product ID</p>
                  <p className="font-medium text-primary-900 dark:text-surface-100 font-mono text-sm">
                    {productId}
                  </p>
                </div>
              </div>
            </div>

            {/* Description */}
            {product.description && (
              <div className="border-t border-surface-200 dark:border-primary-800 pt-6 mt-6">
                <h2 className="font-semibold text-primary-900 dark:text-surface-100 mb-4 uppercase tracking-wider text-sm">
                  Description
                </h2>
                <p className="text-surface-600 dark:text-surface-400 leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;