import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { 
  Package, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  RefreshCw,
  AlertCircle,
  Filter
} from 'lucide-react';
import toast from 'react-hot-toast';
import { productsAPI } from '../../services/api';
import { formatCurrency } from '../../utils/helpers';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { Card, CardContent } from '../../components/common/Card';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonTable } from '../../components/common/Loading';

const AdminProductsPage = () => {
  // FIX: Always initialize as empty array
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 0,
    size: 10,
    totalPages: 0,
    totalElements: 0
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModal, setDeleteModal] = useState({ open: false, product: null });
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = useCallback(async (page = 0) => {
    try {
      setLoading(true);
      const params = { 
        page, 
        size: pagination.size,
        search: searchQuery 
      };
      
      const response = await productsAPI.getAll(params);
      console.log('Products API response:', response.data);
      
      // FIX: Handle various response structures from backend
      let productsList = [];
      let totalPages = 1;
      let totalElements = 0;
      let currentPage = page;
      
      if (Array.isArray(response.data)) {
        // Direct array response: [...]
        productsList = response.data;
        totalElements = response.data.length;
      } else if (response.data?.content && Array.isArray(response.data.content)) {
        // Spring Page response: { content: [], totalPages, totalElements, number }
        productsList = response.data.content;
        totalPages = response.data.totalPages || 1;
        totalElements = response.data.totalElements || productsList.length;
        currentPage = response.data.number || page;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        // Wrapped response: { data: [] }
        productsList = response.data.data;
        totalElements = productsList.length;
        totalPages = response.data.totalPages || 1;
      } else if (typeof response.data === 'object' && response.data !== null) {
        // Try to find array in response object
        const possibleArrays = ['products', 'items', 'results', 'list'];
        for (const key of possibleArrays) {
          if (Array.isArray(response.data[key])) {
            productsList = response.data[key];
            totalElements = productsList.length;
            break;
          }
        }
      }
      
      // FIX: Ensure productsList is always an array
      if (!Array.isArray(productsList)) {
        console.warn('Products response is not an array, defaulting to empty array');
        productsList = [];
      }
      
      setProducts(productsList);
      setPagination(prev => ({
        ...prev,
        page: currentPage,
        totalPages: totalPages,
        totalElements: totalElements
      }));
    } catch (error) {
      console.error('Failed to fetch products:', error);
      toast.error('Failed to load products');
      // FIX: Ensure products is always an array on error
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, pagination.size]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchProducts(0);
    }, 300);
    return () => clearTimeout(debounce);
  }, [fetchProducts]);

  const handlePageChange = (newPage) => {
    fetchProducts(newPage);
  };

  const handleDelete = async () => {
    if (!deleteModal.product) return;

    try {
      setDeleting(true);
      await productsAPI.delete(deleteModal.product.id || deleteModal.product.productId);
      toast.success('Product deleted successfully');
      setDeleteModal({ open: false, product: null });
      fetchProducts(pagination.page);
    } catch (error) {
      console.error('Failed to delete product:', error);
      toast.error(error.response?.data?.message || 'Failed to delete product');
    } finally {
      setDeleting(false);
    }
  };

  const getStockStatus = (stock) => {
    if (stock === 0 || stock === undefined || stock === null) {
      return { variant: 'danger', label: 'Out of Stock' };
    }
    if (stock < 10) return { variant: 'warning', label: 'Low Stock' };
    return { variant: 'success', label: 'In Stock' };
  };

  // FIX: Safe products array for rendering
  const safeProducts = Array.isArray(products) ? products : [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900">
      {/* Header */}
      <div className="bg-surface-900/50 border-b border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-display font-bold text-white">Products</h1>
              <p className="text-surface-400 mt-1">
                Manage your product catalog ({safeProducts.length} products)
              </p>
            </div>
            <div className="flex gap-3">
              <Button 
                variant="secondary"
                onClick={() => fetchProducts(pagination.page)}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              <Link to="/admin/products/new">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search */}
        <Card className="mb-6">
          <CardContent className="py-4">
            <Input
              placeholder="Search products by name or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={<Search className="w-5 h-5" />}
            />
          </CardContent>
        </Card>

        {/* Products Table */}
        <Card>
          <CardContent className="p-0">
            {loading ? (
              <SkeletonTable rows={5} cols={6} />
            ) : safeProducts.length === 0 ? (
              <EmptyState
                icon={Package}
                title="No products found"
                description={searchQuery 
                  ? "No products match your search"
                  : "Start by adding your first product"
                }
                action={
                  <Link to="/admin/products/new">
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Product
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-surface-700">
                      <th className="text-left py-4 px-6 text-sm font-medium text-surface-400">Product</th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-surface-400">Category</th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-surface-400">Price</th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-surface-400">Min Price</th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-surface-400">Stock</th>
                      <th className="text-left py-4 px-6 text-sm font-medium text-surface-400">Status</th>
                      <th className="text-right py-4 px-6 text-sm font-medium text-surface-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {safeProducts.map(product => {
                      const stockStatus = getStockStatus(product.stock);
                      const productId = product.id || product.productId;
                      
                      return (
                        <tr 
                          key={productId} 
                          className="border-b border-surface-800 hover:bg-surface-800/30 transition-colors"
                        >
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-surface-700 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Package className="w-6 h-6 text-surface-400" />
                              </div>
                              <div>
                                <p className="font-medium text-white">{product.name}</p>
                                <p className="text-sm text-surface-400 truncate max-w-[200px]">
                                  {product.description || 'No description'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <Badge variant="default">{product.category || 'Uncategorized'}</Badge>
                          </td>
                          <td className="py-4 px-6">
                            <span className="font-display font-bold text-white">
                              {formatCurrency(product.price || product.basePrice || 0)}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className="text-surface-300">
                              {formatCurrency(product.minPrice || product.price * 0.7 || 0)}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <span className="font-mono text-surface-200">{product.stock ?? 'N/A'}</span>
                          </td>
                          <td className="py-4 px-6">
                            <Badge variant={stockStatus.variant}>
                              {stockStatus.label}
                            </Badge>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center justify-end gap-2">
                              <Link to={`/products/${productId}`}>
                                <Button variant="ghost" size="sm" title="View">
                                  <Eye className="w-4 h-4" />
                                </Button>
                              </Link>
                              <Link to={`/admin/products/${productId}/edit`}>
                                <Button variant="ghost" size="sm" title="Edit">
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </Link>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                title="Delete"
                                onClick={() => setDeleteModal({ open: true, product })}
                              >
                                <Trash2 className="w-4 h-4 text-rose-400" />
                              </Button>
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
        {!loading && safeProducts.length > 0 && pagination.totalPages > 1 && (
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

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, product: null })}
        title="Delete Product"
        size="sm"
      >
        <div className="space-y-4">
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-rose-300 font-medium">Are you sure?</p>
                <p className="text-sm text-surface-400 mt-1">
                  This will permanently delete "{deleteModal.product?.name}". This action cannot be undone.
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex gap-3">
            <Button
              variant="ghost"
              onClick={() => setDeleteModal({ open: false, product: null })}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              loading={deleting}
              className="flex-1"
            >
              Delete Product
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminProductsPage;