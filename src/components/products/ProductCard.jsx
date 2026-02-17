import { Link } from 'react-router-dom';
import { Package, ShoppingBag } from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';
import Badge from '../common/Badge';

const ProductCard = ({ product, viewMode = 'grid' }) => {
  // Get product ID - backend uses productId
  const productId = product.productId || product.id || product._id;
  
  // Get price - backend uses basePrice
  const productPrice = product.basePrice || product.price || product.originalPrice || 0;
  
  const isOutOfStock = product.stock === 0 || product.quantity === 0;
  
  // Don't render if no valid ID
  if (!productId) {
    console.warn('Product missing ID:', product);
    return null;
  }
  
  if (viewMode === 'list') {
    return (
      <Link 
        to={`/products/${productId}`}
        className="card group flex flex-col sm:flex-row gap-4 p-4 hover:shadow-lg transition-all duration-300"
      >
        {/* Image */}
        <div className="relative w-full sm:w-48 h-48 sm:h-32 bg-surface-100 dark:bg-primary-800 rounded-xl overflow-hidden flex-shrink-0">
          {product.imageUrl || product.image ? (
            <img 
              src={product.imageUrl || product.image} 
              alt={product.name || 'Product'}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="w-12 h-12 text-surface-300 dark:text-primary-600" />
            </div>
          )}
          
          {/* Stock badge */}
          <div className="absolute top-2 right-2">
            <Badge variant={isOutOfStock ? 'danger' : 'success'} size="sm">
              {isOutOfStock ? 'Out of stock' : 'In stock'}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <p className="text-xs text-accent-500 font-medium mb-1">
              {product.category || 'Uncategorized'}
            </p>
            <h3 className="font-semibold text-primary-900 dark:text-surface-100 group-hover:text-accent-500 transition-colors line-clamp-1">
              {product.name || 'Unnamed Product'}
            </h3>
            <p className="text-sm text-surface-500 dark:text-surface-400 mt-1 line-clamp-2">
              {product.description || 'No description available'}
            </p>
          </div>
          
          <div className="flex items-center justify-between mt-3">
            <div>
              <p className="text-xl font-bold text-primary-900 dark:text-surface-100">
                {formatCurrency(productPrice)}
              </p>
              {product.minPrice && (
                <p className="text-xs text-surface-500">
                  Min: {formatCurrency(product.minPrice)}
                </p>
              )}
            </div>
            
            <span className="btn-primary text-sm px-4 py-2 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              Negotiate
            </span>
          </div>
        </div>
      </Link>
    );
  }

  // Grid view (default)
  return (
    <Link 
      to={`/products/${productId}`}
      className="card group overflow-hidden hover:shadow-lg transition-all duration-300"
    >
      {/* Image */}
      <div className="relative h-48 bg-surface-100 dark:bg-primary-800 overflow-hidden">
        {product.imageUrl || product.image ? (
          <img 
            src={product.imageUrl || product.image} 
            alt={product.name || 'Product'}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-16 h-16 text-surface-300 dark:text-primary-600" />
          </div>
        )}
        
        {/* Stock badge */}
        <div className="absolute top-3 right-3">
          <Badge variant={isOutOfStock ? 'danger' : 'success'} size="sm">
            {isOutOfStock ? 'Out of stock' : 'In stock'}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="text-xs text-accent-500 font-medium mb-1">
          {product.category || 'Uncategorized'}
        </p>
        <h3 className="font-semibold text-primary-900 dark:text-surface-100 group-hover:text-accent-500 transition-colors line-clamp-2 min-h-[2.5rem]">
          {product.name || 'Unnamed Product'}
        </h3>
        
        <div className="mt-3 flex items-end justify-between">
          <div>
            <p className="text-xl font-bold text-primary-900 dark:text-surface-100">
              {formatCurrency(productPrice)}
            </p>
            {product.minPrice && (
              <p className="text-xs text-surface-500">
                Min: {formatCurrency(product.minPrice)}
              </p>
            )}
          </div>
          
          <span className="text-sm font-medium text-accent-500 group-hover:text-accent-600 transition-colors flex items-center gap-1">
            <ShoppingBag className="w-4 h-4" />
            Negotiate
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;