import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, User, CartItem, Order, OrderStatus, ProductCategory } from '../types';
import { INITIAL_PRODUCTS, INITIAL_USERS, INITIAL_ORDERS } from '../data/initialData';
import { api } from '../lib/api';
import { resolveProductImage } from '../assets/imageAssets';

interface NotificationToast {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

export type ViewType = 'shop' | 'admin' | 'auth';
export type AuthTabType = 'customer-login' | 'customer-register' | 'admin-login';

interface RegisterData {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
}

interface AppContextType {
  currentUser: User | null;
  users: User[];
  loginUser: (email: string, password?: string, requestedRole?: 'customer' | 'admin') => Promise<{ success: boolean; message: string }>;
  registerUser: (data: RegisterData) => Promise<{ success: boolean; message: string }>;
  logoutUser: () => void;
  switchRole: (role: 'customer' | 'admin') => void;

  products: Product[];
  selectedCategory: ProductCategory | 'All';
  setSelectedCategory: (cat: ProductCategory | 'All') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  addProduct: (newProduct: Omit<Product, 'id' | 'sku'>) => Promise<void>;
  updateProduct: (id: string, updated: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  restockProduct: (id: string, additionalQty: number) => Promise<void>;

  cart: CartItem[];
  addToCart: (product: Product, size: string, color: string, quantity?: number) => void;
  updateCartQuantity: (itemId: string, newQty: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  cartSubtotal: number;
  cartCount: number;

  orders: Order[];
  placeOrder: (orderDetails: {
    deliveryDetails: Order['deliveryDetails'];
    paymentMethod: Order['paymentMethod'];
    paymentDetails?: { upiId?: string; bankName?: string };
  }) => Promise<Order>;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus, note?: string) => Promise<void>;

  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  isOrderHistoryOpen: boolean;
  setIsOrderHistoryOpen: (open: boolean) => void;
  selectedProductForDetail: Product | null;
  setSelectedProductForDetail: (product: Product | null) => void;

  toasts: NotificationToast[];
  addToast: (message: string, type?: NotificationToast['type']) => void;
  removeToast: (id: string) => void;

  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
  authTab: AuthTabType;
  setAuthTab: (tab: AuthTabType) => void;
  openAuthPage: (tab?: AuthTabType) => void;
  resetToDefaultData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  PRODUCTS: 'elvara_products_v2',
  USERS: 'elvara_users_v2',
  CURRENT_USER_ID: 'elvara_current_user_id_v2',
  AUTH_TOKEN: 'elvara_auth_token_v2',
  CART: 'elvara_cart_v2',
  ORDERS: 'elvara_orders_v2',
  ACTIVE_VIEW: 'elvara_active_view_v2',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  const [users, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USERS);
      return saved ? JSON.parse(saved) : INITIAL_USERS;
    } catch {
      return INITIAL_USERS;
    }
  });

  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    try {
      const savedUserId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
      if (!savedUserId) {
        return null;
      }

      const knownUsers = [...INITIAL_USERS, ...(JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]') || [])];
      const isValid = knownUsers.some((user) => user.id === savedUserId);
      return isValid ? savedUserId : null;
    } catch {
      return null;
    }
  });

  const [authToken, setAuthToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) || null;
    } catch {
      return null;
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CART);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const [activeView, setActiveView] = useState<ViewType>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_VIEW) as ViewType;
      return (saved === 'admin' || saved === 'auth' || saved === 'shop') ? saved : 'shop';
    } catch {
      return 'shop';
    }
  });

  const [authTab, setAuthTab] = useState<AuthTabType>('customer-login');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrderHistoryOpen, setIsOrderHistoryOpen] = useState(false);
  const [selectedProductForDetail, setSelectedProductForDetail] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<NotificationToast[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const serverProducts = await api.get<Product[]>('/products');
        if (serverProducts?.length) {
          const normalizedProducts = serverProducts.map((product) => ({
            ...product,
            image: resolveProductImage(product.image, product.name, product.category),
          }));
          setProducts(normalizedProducts);
          localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(normalizedProducts));
        }
      } catch {
        // server unavailable: leave local fallback in place
      }

      try {
        const serverUsers = await api.get<User[]>('/users');
        if (serverUsers?.length) {
          setUsers(serverUsers);
          localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(serverUsers));
        }
      } catch {
        // User listing is administrator-only.
      }

      try {
        const serverOrders = await api.get<Order[]>('/orders');
        if (serverOrders?.length) {
          setOrders(serverOrders);
          localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(serverOrders));
        }
      } catch {
        // Orders require authentication or are unavailable.
      }

      if (authToken) {
        try {
          const session = await api.get<{ user: User }>('/users/me');
          if (session?.user) {
            setUsers((prev) => prev.some((entry) => entry.id === session.user.id)
              ? prev
              : [session.user, ...prev]);
            setCurrentUserId(session.user.id);
          }
        } catch {
          setCurrentUserId(null);
          setAuthToken(null);
        }
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUserId) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, currentUserId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    }
  }, [currentUserId]);

  useEffect(() => {
    if (authToken) {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, authToken);
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    }
  }, [authToken]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_VIEW, activeView);
  }, [activeView]);

  const currentUser = currentUserId ? users.find((u) => u.id === currentUserId) || null : null;

  useEffect(() => {
    if (currentUserId && !users.some((user) => user.id === currentUserId)) {
      setCurrentUserId(null);
    }
  }, [currentUserId, users]);

  const addToast = (message: string, type: NotificationToast['type'] = 'success') => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const openAuthPage = (tab: AuthTabType = 'customer-login') => {
    setAuthTab(tab);
    setActiveView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const switchRole = (role: 'customer' | 'admin') => {
    if (role === 'admin') {
      if (currentUser?.role !== 'admin') {
        setAuthTab('admin-login');
        setActiveView('auth');
        addToast('Administrator authentication is required.', 'warning');
        return;
      }

      setCurrentUserId(currentUser.id);
      setActiveView('admin');
      addToast('Switched to Boutique Administrator Mode (Full Management Access)', 'info');
      return;
    }

    setCurrentUserId(null);
    setAuthToken(null);
    setActiveView('shop');
    addToast('Signed out of administrative mode.', 'info');
  };

  const loginUser = async (
    email: string,
    password?: string,
    requestedRole?: 'customer' | 'admin'
  ): Promise<{ success: boolean; message: string }> => {
    const trimmed = email.trim().toLowerCase();

    try {
      const response = await api.post<{ user: User; token: string; message: string }>('/users/login', {
        email: trimmed,
        password,
        requestedRole,
      });

      const user = response.user;
      setUsers((prev) => (prev.some((entry) => entry.id === user.id) ? prev : [...prev, user]));
      setCurrentUserId(user.id);
      setAuthToken(response.token || null);
      if (response.token) {
        localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, response.token);
      } else {
        localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      }

      if (user.role === 'admin') {
        setActiveView('admin');
        addToast(`Administrator signed in. Welcome, ${user.name}!`, 'success');
      } else {
        setActiveView('shop');
        addToast(`Welcome back, ${user.name}!`, 'success');
      }

      return { success: true, message: response.message || 'Logged in successfully.' };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to log in.';
      const friendly = message === 'Unable to log in.'
        ? 'Unable to log in right now.'
        : message;
      addToast(friendly, 'error');
      return { success: false, message: friendly };
    }
  };

  const registerUser = async (data: RegisterData): Promise<{ success: boolean; message: string }> => {
    const trimmedEmail = data.email.trim().toLowerCase();

    try {
      const response = await api.post<{ user: User; token: string; message: string }>('/users/register', {
        name: data.name.trim(),
        email: trimmedEmail,
        password: data.password || 'customer123',
        phone: data.phone?.trim() || '',
        address: data.address?.trim() || '',
        city: data.city?.trim() || '',
        postalCode: data.postalCode?.trim() || '',
        role: 'customer',
      });

      const newUser = response.user;
      setUsers((prev) => [newUser, ...prev.filter((u) => u.id !== newUser.id)]);
      setCurrentUserId(newUser.id);
      setAuthToken(response.token || null);
      setActiveView('shop');
      addToast(`Account created! Welcome to Elvara's Boutique, ${newUser.name}.`, 'success');
      return { success: true, message: response.message || 'Account registered successfully.' };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Registration failed.';
      const friendly = message.includes('already exists') ? 'An account with this email already exists.' : message;
      addToast(friendly, 'error');
      return { success: false, message: friendly };
    }
  };

  const logoutUser = () => {
    setCurrentUserId(null);
    setAuthToken(null);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    setActiveView('shop');
    setAuthTab('customer-login');
    addToast('You have signed out successfully.', 'info');
  };

  const addProduct = async (newProduct: Omit<Product, 'id' | 'sku'>): Promise<void> => {
    try {
      const created = await api.post<Product>('/products', {
        ...newProduct,
        lowStockThreshold: newProduct.lowStockThreshold || 3,
      });

      setProducts((prev) => [created, ...prev.filter((item) => item.id !== created.id)]);
      addToast(`"${newProduct.name}" added to product catalogue.`, 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to add product.';
      addToast(message, 'error');
    }
  };

  const updateProduct = async (id: string, updated: Partial<Product>): Promise<void> => {
    try {
      const saved = await api.put<Product>(`/products/${id}`, updated);
      setProducts((prev) => prev.map((item) => (item.id === id ? saved : item)));
      addToast('Product details updated successfully.', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to update product.';
      addToast(message, 'error');
    }
  };

  const deleteProduct = async (id: string): Promise<void> => {
    const target = products.find((p) => p.id === id);

    try {
      await api.del<{ message: string }>(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      addToast(`"${target?.name || 'Product'}" has been removed from catalogue.`, 'info');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to delete product.';
      addToast(message, 'error');
    }
  };

  const restockProduct = async (id: string, additionalQty: number): Promise<void> => {
    const product = products.find((item) => item.id === id);
    if (!product) return;

    try {
      const updated = await api.put<Product>(`/products/${id}`, {
        stockQuantity: product.stockQuantity + additionalQty,
        isAvailable: product.stockQuantity + additionalQty > 0,
      });
      setProducts((prev) => prev.map((item) => (item.id === id ? updated : item)));
      addToast(`Inventory replenished (+${additionalQty} units). Stock updated.`, 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to restock product.';
      addToast(message, 'error');
    }
  };

  const addToCart = (product: Product, size: string, color: string, quantity = 1) => {
    if (product.stockQuantity < quantity) {
      addToast(`Sorry, only ${product.stockQuantity} item(s) currently in stock!`, 'warning');
      return;
    }

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.productId === product.id && item.selectedSize === size && item.selectedColor === color
      );

      if (existingIndex > -1) {
        const currentQty = prev[existingIndex].quantity;
        const newQty = currentQty + quantity;
        if (newQty > product.stockQuantity) {
          addToast(`Maximum available stock reached for ${product.name}.`, 'warning');
          return prev;
        }
        const updated = [...prev];
        updated[existingIndex] = { ...updated[existingIndex], quantity: newQty };
        return updated;
      }

      const newItem: CartItem = {
        id: 'cart-' + Date.now() + '-' + Math.random().toString().slice(2, 5),
        productId: product.id,
        product,
        quantity,
        selectedSize: size,
        selectedColor: color,
      };
      return [...prev, newItem];
    });

    addToast(`Added "${product.name}" (${size}) to your shopping bag.`, 'success');
  };

  const updateCartQuantity = (itemId: string, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(itemId);
      return;
    }

    setCart((prev) => prev.map((item) => {
      if (item.id === itemId) {
        const currentProduct = products.find((p) => p.id === item.productId);
        if (currentProduct && newQty > currentProduct.stockQuantity) {
          addToast(`Cannot add more: only ${currentProduct.stockQuantity} in stock.`, 'warning');
          return item;
        }
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
    addToast('Item removed from shopping bag.', 'info');
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

  const placeOrder = async ({
    deliveryDetails,
    paymentMethod,
    paymentDetails,
  }: {
    deliveryDetails: Order['deliveryDetails'];
    paymentMethod: Order['paymentMethod'];
    paymentDetails?: { upiId?: string; bankName?: string };
  }): Promise<Order> => {
    const recipientEmail = (currentUser?.email || deliveryDetails.email || 'customer@example.com').trim();
    const safeDeliveryDetails: Order['deliveryDetails'] = { ...deliveryDetails, email: recipientEmail };

    const subtotal = cartSubtotal;
    const shippingFee = subtotal >= 200 ? 0 : 15;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const total = Math.round((subtotal + shippingFee + tax) * 100) / 100;

    if (paymentMethod !== 'Cash on Delivery') {
      try {
        const paymentResult = await api.post<{ status?: string; message?: string }>('/payments/checkout', {
          amount: total,
          currency: 'USD',
          paymentMethod,
          customerEmail: recipientEmail,
          paymentDetails,
          orderNumber: `ELV-${Date.now().toString().slice(-5)}`,
        });

        if (paymentResult.status !== 'authorized') {
          const message = paymentResult.message || 'Payment requires additional confirmation before the order can be placed.';
          addToast(message, 'warning');
          throw new Error(message);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Payment failed.';
        addToast(message, 'error');
        throw error;
      }
    }

    const payload = {
      userId: currentUser?.id || 'guest-' + Date.now(),
      customerName: safeDeliveryDetails.fullName || currentUser?.name || 'Customer',
      customerEmail: recipientEmail,
      customerPhone: safeDeliveryDetails.phone,
      deliveryDetails: safeDeliveryDetails,
      items: cart.map((ci) => ({
        productId: ci.productId,
        name: ci.product.name,
        image: ci.product.image,
        price: ci.product.price,
        quantity: ci.quantity,
        size: ci.selectedSize,
        color: ci.selectedColor,
      })),
      subtotal,
      shippingFee,
      tax,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === 'Cash on Delivery' ? 'Cash on Delivery' : 'Paid',
      orderStatus: 'Pending',
      paymentDetails,
    };

    const newOrder = await api.post<Order>('/orders', payload);

    setProducts((prevProducts) => prevProducts.map((prod) => {
      const cartMatch = cart.find((c) => c.productId === prod.id);
      if (cartMatch) {
        const updatedStock = Math.max(0, prod.stockQuantity - cartMatch.quantity);
        return { ...prod, stockQuantity: updatedStock, isAvailable: updatedStock > 0 };
      }
      return prod;
    }));

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    addToast(`Order ${newOrder.orderNumber} placed successfully! Stock levels updated.`, 'success');
    return newOrder;
  };

  const updateOrderStatus = async (orderId: string, newStatus: OrderStatus, note?: string): Promise<void> => {
    try {
      const updated = await api.patch<Order>(`/orders/${orderId}/status`, { status: newStatus, note });
      setOrders((prev) => prev.map((order) => (order.id === orderId ? updated : order)));
      addToast(`Order status updated to: ${newStatus}`, 'info');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to update order status.';
      addToast(message, 'error');
    }
  };

  const resetToDefaultData = () => {
    localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.CART);
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_VIEW);

    setProducts(INITIAL_PRODUCTS);
    setUsers(INITIAL_USERS);
    setCurrentUserId(null);
    setAuthToken(null);
    setCart([]);
    setOrders(INITIAL_ORDERS);
    setActiveView('shop');
    setSelectedCategory('All');
    setSearchQuery('');
    addToast('Demo database restored to default boutique sample data.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        loginUser,
        registerUser,
        logoutUser,
        switchRole,
        products,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        addProduct,
        updateProduct,
        deleteProduct,
        restockProduct,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartSubtotal,
        cartCount,
        orders,
        placeOrder,
        updateOrderStatus,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        isOrderHistoryOpen,
        setIsOrderHistoryOpen,
        selectedProductForDetail,
        setSelectedProductForDetail,
        toasts,
        addToast,
        removeToast,
        activeView,
        setActiveView,
        authTab,
        setAuthTab,
        openAuthPage,
        resetToDefaultData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
