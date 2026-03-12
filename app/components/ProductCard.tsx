'use client';

import Image from 'next/image';
import { useCartStore } from '../store/cart';
import type { Product } from '../lib/products';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore(state => state.addItem);

  // Fallback image if product.image is empty
  const imageUrl = product.image && product.image.trim() !== '' 
    ? product.image 
    : 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=500';

  const stockBadge = product.stock_quantity <= 5 ? (
    <span className="absolute top-2 right-2 bg-orange-500 text-white text-xs px-2 py-1 rounded">
      Only {product.stock_quantity} left!
    </span>
  ) : product.stock_quantity > 0 ? (
    <span className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded">
      In Stock
    </span>
  ) : (
    <span className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
      Out of Stock
    </span>
  );

  return (
    <div className="group bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <a href={`/product/${product.id}`} className="block relative aspect-square overflow-hidden">
        <Image
          src={imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {stockBadge}
      </a>
      
      <div className="p-4">
        <a href={`/product/${product.id}`}>
          <h3 className="font-semibold text-gray-900 mb-1 hover:text-blue-600">
            {product.name}
          </h3>
        </a>
        <p className="text-sm text-gray-500 mb-2">{product.category}</p>
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-gray-900">
            ${typeof product.price === 'number' ? product.price.toFixed(2) : parseFloat(product.price || '0').toFixed(2)}
          </span>
          <button
            onClick={() => addItem(product)}
            disabled={product.stock_quantity === 0}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
