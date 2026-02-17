import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Package, 
  ArrowLeft, 
  Save,
  DollarSign,
  Layers,
  FileText,
  Image as ImageIcon
} from 'lucide-react';
import toast from 'react-hot-toast';
import { productsAPI } from '../../services/api';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import { PageLoader } from '../../components/common/Loading';

const CATEGORIES = [
  'Electronics',
  'Clothing',
  'Home & Garden',
  'Sports',
  'Books',
  'Toys',
  'Health',
  'Automotive',
  'Other'
];

const ProductFormPage = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(productId);
  
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    minPrice: '',
    stock: '',
    category: '',
    imageUrl: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditing) {
      const fetchProduct = async () => {
        try {
          setLoading(true);
          const response = await productsAPI.getById(productId);
          const product = response.data;
          setFormData({
            name: product.name || '',
            description: product.description || '',
            price: product.price?.toString() || '',
            minPrice: product.minPrice?.toString() || '',
            stock: product.stock?.toString() || '',
            category: product.category || '',
            imageUrl: product.imageUrl || ''
          });
        } catch (error) {
          console.error('Failed to fetch product:', error);
          toast.error('Failed to load product');
          navigate('/admin/products');
        } finally {
          setLoading(false);
        }
      };
      fetchProduct();
    }
  }, [productId, isEditing, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Product name is required';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      newErrors.price = 'Please enter a valid price';
    }
    if (!formData.minPrice || parseFloat(formData.minPrice) <= 0) {
      newErrors.minPrice = 'Please enter a valid minimum price';
    }
    if (parseFloat(formData.minPrice) > parseFloat(formData.price)) {
      newErrors.minPrice = 'Minimum price cannot exceed the regular price';
    }
    if (!formData.stock || parseInt(formData.stock) < 0) {
      newErrors.stock = 'Please enter a valid stock quantity';
    }
    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please correct the errors in the form');
      return;
    }

    try {
      setSubmitting(true);
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        minPrice: parseFloat(formData.minPrice),
        stock: parseInt(formData.stock)
      };

      if (isEditing) {
        await productsAPI.update(productId, productData);
        toast.success('Product updated successfully');
      } else {
        await productsAPI.create(productData);
        toast.success('Product created successfully');
      }
      
      navigate('/admin/products');
    } catch (error) {
      console.error('Failed to save product:', error);
      toast.error(error.response?.data?.message || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900">
      {/* Header */}
      <div className="bg-surface-900/50 border-b border-surface-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link 
            to="/admin/products"
            className="inline-flex items-center gap-2 text-surface-400 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to products
          </Link>
          <h1 className="text-3xl font-display font-bold text-white">
            {isEditing ? 'Edit Product' : 'Add New Product'}
          </h1>
          <p className="text-surface-400 mt-1">
            {isEditing ? 'Update product information' : 'Fill in the details to create a new product'}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="w-5 h-5 text-accent-400" />
                    Basic Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    label="Product Name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter product name"
                    error={errors.name}
                    icon={<Package className="w-5 h-5" />}
                  />
                  
                  <div>
                    <label className="block text-sm font-medium text-surface-200 mb-2">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows={4}
                      placeholder="Describe your product..."
                      className={`w-full px-4 py-3 bg-surface-800 border rounded-lg text-white placeholder-surface-500 focus:outline-none focus:ring-2 transition-all resize-none ${
                        errors.description 
                          ? 'border-rose-500 focus:ring-rose-500' 
                          : 'border-surface-700 focus:ring-accent-500 focus:border-accent-500'
                      }`}
                    />
                    {errors.description && (
                      <p className="mt-1 text-sm text-rose-400">{errors.description}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-surface-200 mb-2">
                      Category
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 bg-surface-800 border rounded-lg text-white focus:outline-none focus:ring-2 transition-all ${
                        errors.category 
                          ? 'border-rose-500 focus:ring-rose-500' 
                          : 'border-surface-700 focus:ring-accent-500 focus:border-accent-500'
                      }`}
                    >
                      <option value="">Select a category</option>
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    {errors.category && (
                      <p className="mt-1 text-sm text-rose-400">{errors.category}</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Pricing */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-accent-400" />
                    Pricing
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input
                      label="Regular Price"
                      name="price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={handleInputChange}
                      placeholder="0.00"
                      error={errors.price}
                      icon={<DollarSign className="w-5 h-5" />}
                      hint="The displayed price customers see"
                    />
                    <Input
                      label="Minimum Price"
                      name="minPrice"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.minPrice}
                      onChange={handleInputChange}
                      placeholder="0.00"
                      error={errors.minPrice}
                      icon={<DollarSign className="w-5 h-5" />}
                      hint="The lowest acceptable negotiation price"
                    />
                  </div>
                  
                  <div className="bg-surface-800/50 rounded-lg p-4">
                    <p className="text-sm text-surface-400">
                      💡 <span className="text-surface-300">Pricing tip:</span> Set your minimum price to at least cover your costs. 
                      The AI negotiation system will negotiate between the regular and minimum price.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Inventory */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-accent-400" />
                    Inventory
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Input
                    label="Stock Quantity"
                    name="stock"
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={handleInputChange}
                    placeholder="0"
                    error={errors.stock}
                    icon={<Layers className="w-5 h-5" />}
                    hint="Number of items available for sale"
                  />
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                {/* Image */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ImageIcon className="w-5 h-5 text-accent-400" />
                      Product Image
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Input
                      label="Image URL"
                      name="imageUrl"
                      value={formData.imageUrl}
                      onChange={handleInputChange}
                      placeholder="https://..."
                      hint="Enter a URL for the product image"
                    />
                    
                    {/* Image Preview */}
                    <div className="mt-4 aspect-square bg-surface-700 rounded-lg flex items-center justify-center overflow-hidden">
                      {formData.imageUrl ? (
                        <img 
                          src={formData.imageUrl} 
                          alt="Product preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div className={`flex-col items-center justify-center ${formData.imageUrl ? 'hidden' : 'flex'}`}>
                        <ImageIcon className="w-12 h-12 text-surface-500 mb-2" />
                        <p className="text-sm text-surface-400">No image</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Actions */}
                <Card>
                  <CardContent className="pt-6">
                    <Button
                      type="submit"
                      loading={submitting}
                      size="lg"
                      className="w-full"
                    >
                      <Save className="w-5 h-5 mr-2" />
                      {isEditing ? 'Update Product' : 'Create Product'}
                    </Button>
                    <Link to="/admin/products" className="block mt-3">
                      <Button
                        type="button"
                        variant="ghost"
                        className="w-full"
                      >
                        Cancel
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormPage;
