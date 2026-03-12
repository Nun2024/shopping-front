const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://shoping.test';

export interface ApiProduct {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  stock_quantity: number;
  description: string;
  images?: string[];
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_URL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API request failed: ${url}`, error);
      throw error;
    }
  }

  // Products
  async getProducts(): Promise<ApiProduct[]> {
    try {
      const response = await this.request<any>('/api/products');
      
      // Handle different response formats
      if (Array.isArray(response)) {
        return response;
      } else if (response.data && Array.isArray(response.data)) {
        return response.data;
      } else if (response.products && Array.isArray(response.products)) {
        return response.products;
      } else {
        console.warn('Unexpected API response format:', response);
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async getProduct(id: string): Promise<ApiProduct> {
    try {
      const response = await this.request<any>(`/api/products/${id}`);
      
      // Handle different response formats
      if (response.data) {
        return response.data;
      } else if (response.product) {
        return response.product;
      } else if (response.id) {
        return response;
      } else {
        console.warn('Unexpected API response format:', response);
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Since there's no category endpoint, we'll filter products client-side
  async getProductsByCategory(category: string): Promise<ApiProduct[]> {
    const products = await this.getProducts();
    return products.filter(product => product.category === category);
  }

  // Since there's no search endpoint, we'll filter products client-side
  async searchProducts(query: string): Promise<ApiProduct[]> {
    const products = await this.getProducts();
    return products.filter(product => 
      product.name.toLowerCase().includes(query.toLowerCase()) ||
      product.description.toLowerCase().includes(query.toLowerCase())
    );
  }

  // Extract categories from products
  async getCategories(): Promise<string[]> {
    try {
      const products = await this.getProducts();
      const categories = [...new Set(products.map(product => product.category))];
      return categories;
    } catch (error) {
      // Fallback to default categories if API fails
      return ['Electronics', 'Clothing', 'Accessories', 'Home'];
    }
  }

  // Orders - using the correct endpoint
  async createOrder(orderData: {
    items: Array<{ product_id: string; quantity: number; price: number }>;
    customer: {
      email: string;
      fullName: string;
      address: string;
      city: string;
      zipCode: string;
    };
    payment: {
      cardNumber: string;
      expiryDate: string;
      cvv: string;
    };
    total: number;
  }) {
    const response = await this.request<ApiResponse<{ order_id: string }>>('/api/orders/checkout', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
    return response.data;
  }

  // Auth methods
  async register(userData: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) {
    const response = await this.request<ApiResponse<{ user: any; token: string }>>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    return response.data;
  }

  async login(credentials: {
    email: string;
    password: string;
  }) {
    const response = await this.request<ApiResponse<{ user: any; token: string }>>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    return response.data;
  }
}

export const apiService = new ApiService();