// Mock product data and API integration
import { apiService, type ApiProduct } from './api';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  stock_quantity: number;
  description: string;
  images: string[];
}

// Mock data as fallback
const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Wireless Headphones',
    price: 79.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
    stock_quantity: 15,
    description: 'Premium wireless headphones with noise cancellation',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500'
    ]
  },
  {
    id: '2',
    name: 'Smart Watch',
    price: 199.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
    stock_quantity: 8,
    description: 'Track your fitness and stay connected',
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'
    ]
  },
  {
    id: '3',
    name: 'Classic T-Shirt',
    price: 29.99,
    category: 'Clothing',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500',
    stock_quantity: 50,
    description: 'Comfortable cotton t-shirt for everyday wear',
    images: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500'
    ]
  },
  {
    id: '4',
    name: 'Running Shoes',
    price: 89.99,
    category: 'Clothing',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    stock_quantity: 2,
    description: 'Lightweight running shoes for maximum performance',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'
    ]
  },
  {
    id: '5',
    name: 'Laptop Backpack',
    price: 49.99,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500',
    stock_quantity: 25,
    description: 'Durable backpack with laptop compartment',
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500'
    ]
  },
  {
    id: '6',
    name: 'Coffee Maker',
    price: 129.99,
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=500',
    stock_quantity: 12,
    description: 'Programmable coffee maker with thermal carafe',
    images: [
      'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=500'
    ]
  }
];

function convertApiProduct(apiProduct: ApiProduct): Product {
  // Provide fallback image if image is empty or null
  const fallbackImage = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=500';
  const validImage = apiProduct.image && apiProduct.image.trim() !== '' ? apiProduct.image : fallbackImage;
  
  return {
    ...apiProduct,
    image: validImage,
    price: typeof apiProduct.price === 'string' ? parseFloat(apiProduct.price) : apiProduct.price,
    stock_quantity: typeof apiProduct.stock_quantity === 'string' ? parseInt(apiProduct.stock_quantity) : apiProduct.stock_quantity,
    images: apiProduct.images && apiProduct.images.length > 0 ? apiProduct.images : [validImage]
  };
}

export async function getProducts(): Promise<Product[]> {
  try {
    const apiProducts = await apiService.getProducts();
    return apiProducts.map(convertApiProduct);
  } catch (error) {
    console.warn('Failed to fetch products from API, using mock data:', error);
    return mockProducts;
  }
}

export async function getProductById(id: string): Promise<Product | undefined> {
  try {
    const apiProduct = await apiService.getProduct(id);
    return convertApiProduct(apiProduct);
  } catch (error) {
    console.warn('Failed to fetch product from API, using mock data:', error);
    return mockProducts.find(p => p.id === id);
  }
}

export async function getProductsByCategory(category: string): Promise<Product[]> {
  try {
    const apiProducts = await apiService.getProductsByCategory(category);
    return apiProducts.map(convertApiProduct);
  } catch (error) {
    console.warn('Failed to fetch products by category from API, using mock data:', error);
    return mockProducts.filter(p => p.category === category);
  }
}

export async function searchProducts(query: string): Promise<Product[]> {
  try {
    const apiProducts = await apiService.searchProducts(query);
    return apiProducts.map(convertApiProduct);
  } catch (error) {
    console.warn('Failed to search products from API, using mock data:', error);
    return mockProducts.filter(p => 
      p.name.toLowerCase().includes(query.toLowerCase())
    );
  }
}

export async function getCategories(): Promise<string[]> {
  try {
    const categories = await apiService.getCategories();
    return ['All', ...categories];
  } catch (error) {
    console.warn('Failed to fetch categories from API, using mock data:', error);
    return ['All', 'Electronics', 'Clothing', 'Accessories', 'Home'];
  }
}

export function getRelatedProducts(products: Product[], productId: string, category: string): Product[] {
  return products
    .filter(p => p.id !== productId && p.category === category)
    .slice(0, 4);
}

// Export mock data for backward compatibility
export const products = mockProducts;
export const categories = ['All', 'Electronics', 'Clothing', 'Accessories', 'Home'];
