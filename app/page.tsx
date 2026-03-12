'use client';

import { useState, useMemo, useEffect } from 'react';
import { Search } from 'lucide-react';
import ProductCard from './components/ProductCard';
import ProductSkeleton from './components/ProductSkeleton';
import Header from './components/Header';
import CartDrawer from './components/CartDrawer';
import { getProducts, getCategories, searchProducts, getProductsByCategory, type Product } from './lib/products';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategoriesState] = useState<string[]>(['All']);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        console.log('Loading products from API...');
        const [productsData, categoriesData] = await Promise.all([
          getProducts(),
          getCategories()
        ]);
        setProducts(productsData);
        setCategoriesState(categoriesData);
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Handle search and category filtering
  useEffect(() => {
    const filterProducts = async () => {
      if (!searchQuery && selectedCategory === 'All') {
        // Use already loaded products
        return;
      }

      setIsLoading(true);
      try {
        let filteredProducts: Product[];

        if (searchQuery) {
          // Search products
          filteredProducts = await searchProducts(searchQuery);
          
          // Apply category filter to search results if needed
          if (selectedCategory !== 'All') {
            filteredProducts = filteredProducts.filter(p => p.category === selectedCategory);
          }
        } else if (selectedCategory !== 'All') {
          // Filter by category only
          filteredProducts = await getProductsByCategory(selectedCategory);
        } else {
          // Load all products
          filteredProducts = await getProducts();
        }

        setProducts(filteredProducts);
      } catch (error) {
        console.error('Failed to filter products:', error);
      } finally {
        setIsLoading(false);
      }
    };

    // Debounce search
    const timeoutId = setTimeout(filterProducts, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery, selectedCategory]);

  return (
    <>
      <Header />
      <CartDrawer />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Shop All Products</h1>
          <p className="text-gray-600">Discover amazing products at great prices</p>
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
