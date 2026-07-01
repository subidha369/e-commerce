import React, { createContext, useState, useContext, useCallback, useRef, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalQuantity, setTotalQuantity] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [user, setUser] = useState(null);
  
  const isFetchingRef = useRef(false);
  const initialFetchDoneRef = useRef(false);

  // ✅ Helper to check if user is logged in by making an API call
  const checkAuthStatus = useCallback(async () => {
    try {
      const response = await axios.get('/auth/me', { 
        withCredentials: true,
        timeout: 5000
      });
      return !!response.data?.user;
    } catch (error) {
      if (error.response?.status === 401) {
        return false;
      }
      console.error('Auth check error:', error);
      return false;
    }
  }, []);

  // Helper to calculate totals
  const calculateTotals = useCallback((cartItems) => {
    if (!cartItems || cartItems.length === 0) {
      setTotalQuantity(0);
      setTotalPrice(0);
      setTotalItems(0);
      return;
    }

    const quantity = cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
    const price = cartItems.reduce((sum, item) => {
      const productPrice = item.product?.price || 0;
      return sum + (productPrice * (item.quantity || 0));
    }, 0);
    
    setTotalQuantity(quantity);
    setTotalPrice(price);
    setTotalItems(cartItems.length);
  }, []);

  // ✅ Fetch cart - Let the API handle authentication
  const fetchCart = useCallback(async (force = false) => {
    if (isFetchingRef.current && !force) {
      console.log('⏳ Cart fetch already in progress, skipping...');
      return;
    }

    isFetchingRef.current = true;
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Fetching cart...');
      const response = await axios.get('/cart', { 
        withCredentials: true,
        timeout: 10000
      });
      
      const cartData = response.data.data || response.data;
      console.log('✅ Cart fetched:', cartData);
      
      if (cartData && cartData.items) {
        setItems(cartData.items);
        calculateTotals(cartData.items);
        initialFetchDoneRef.current = true;
      } else {
        setItems([]);
        calculateTotals([]);
      }
    } catch (error) {
      console.error('❌ Fetch cart error:', error);
      // If 401, user is not logged in - that's fine
      if (error.response?.status === 401) {
        console.log('ℹ️ User not logged in, skipping cart');
        setItems([]);
        calculateTotals([]);
      } else {
        setError(error.response?.data?.message || 'Failed to fetch cart');
      }
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, [calculateTotals]);

  // ✅ Add to cart - Let the API handle authentication
  const addToCart = useCallback(async (productId) => {
    if (!productId) {
      toast.error('Invalid product ID');
      return { success: false, error: 'Invalid product ID' };
    }

    setLoading(true);
    setError(null);
    
    try {
      console.log('📤 Adding to cart. Product ID:', productId);
      
      const response = await axios.post('/cart/add', 
        { productId },
        { 
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );
      
      console.log('✅ Add to cart response:', response.data);
      const cartData = response.data.data || response.data;
      
      if (cartData && cartData.items) {
        setItems(cartData.items);
        calculateTotals(cartData.items);
        toast.success('Added to cart! 🛒');
        return { success: true, data: cartData };
      } else {
        await fetchCart(true);
        toast.success('Added to cart! 🛒');
        return { success: true };
      }
    } catch (error) {
      console.error('❌ Add to cart error:', error);
      
      const errorMsg = error.response?.data?.message || 'Failed to add to cart';
      setError(errorMsg);
      
      if (error.response?.status === 400) {
        toast.error(errorMsg || 'Product out of stock');
      } else if (error.response?.status === 401) {
        toast.error('Please login to add items to cart');
      } else if (error.response?.status === 404) {
        toast.error('Product not found');
      } else {
        toast.error(errorMsg);
      }
      
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [calculateTotals, fetchCart]);

  // ✅ Remove from cart
  const removeFromCart = useCallback(async (productId) => {
    if (!productId) {
      toast.error('Invalid product ID');
      return { success: false, error: 'Invalid product ID' };
    }

    setLoading(true);
    setError(null);
    
    try {
      console.log('🗑️ Removing from cart:', productId);
      const response = await axios.delete(`/cart/remove/${productId}`, {
        withCredentials: true,
        timeout: 10000
      });
      
      const cartData = response.data.data || response.data;
      
      if (cartData && cartData.items) {
        setItems(cartData.items);
        calculateTotals(cartData.items);
      } else {
        setItems([]);
        calculateTotals([]);
      }
      
      toast.success('Item removed from cart');
      return { success: true, data: cartData };
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to remove item';
      setError(errorMsg);
      toast.error(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [calculateTotals]);

  // ✅ Update quantity
  const updateQuantity = useCallback(async (productId, quantity) => {
    if (!productId) {
      toast.error('Invalid product ID');
      return { success: false, error: 'Invalid product ID' };
    }

    if (quantity < 1) {
      return removeFromCart(productId);
    }

    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Updating quantity:', productId, quantity);
      const response = await axios.put('/cart/update',
        { productId, quantity },
        { 
          withCredentials: true,
          timeout: 10000
        }
      );
      
      const cartData = response.data.data || response.data;
      
      if (cartData && cartData.items) {
        setItems(cartData.items);
        calculateTotals(cartData.items);
        toast.success('Quantity updated');
        return { success: true, data: cartData };
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to update quantity';
      setError(errorMsg);
      toast.error(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [calculateTotals, removeFromCart]);

  // ✅ Clear cart
  const clearCart = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      await axios.delete('/cart/clear', { 
        withCredentials: true,
        timeout: 10000
      });
      
      setItems([]);
      calculateTotals([]);
      toast.success('Cart cleared');
      return { success: true };
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to clear cart';
      setError(errorMsg);
      toast.error(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [calculateTotals]);

  // ✅ Check if product is in cart
  const isInCart = useCallback((productId) => {
    if (!productId || !items || items.length === 0) return false;
    return items.some(item => {
      const itemProductId = item.product?._id || item.product;
      return String(itemProductId) === String(productId);
    });
  }, [items]);

  // ✅ Get item quantity
  const getItemQuantity = useCallback((productId) => {
    if (!productId || !items || items.length === 0) return 0;
    const item = items.find(item => {
      const itemProductId = item.product?._id || item.product;
      return String(itemProductId) === String(productId);
    });
    return item ? item.quantity : 0;
  }, [items]);

  // ✅ Fetch cart on mount
  useEffect(() => {
    console.log('🔄 CartProvider mounted');
    fetchCart(true);
  }, []); // ✅ Empty dependency array - only runs once

  const value = {
    items,
    totalItems,
    totalQuantity,
    totalPrice,
    loading,
    error,
    isCartOpen,
    user,
    setUser,
    fetchCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toggleCart: () => setIsCartOpen(prev => !prev),
    openCart: () => setIsCartOpen(true),
    closeCart: () => setIsCartOpen(false),
    getItemCount: () => totalQuantity,
    isInCart,
    getItemQuantity,
    setItems,
    calculateTotals,
    checkAuthStatus
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;