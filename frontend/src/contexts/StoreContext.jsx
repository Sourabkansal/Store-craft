import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { storeAPI, productAPI, orderAPI, analyticsAPI } from "../utils/api";

const StoreContext = createContext(null);

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return context;
};

export const StoreProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated && user) {
      loadStoreData();
    } else {
      setStore(null);
      setProducts([]);
      setOrders([]);
      setStats(null);
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  const loadStoreData = async () => {
    try {
      setLoading(true);
      
      // Try to get user's store
      try {
        const storeRes = await storeAPI.getMyStore();
        setStore(storeRes.data.store);
        
        // Load products if store exists
        const productsRes = await productAPI.getProducts();
        setProducts(productsRes.data.products || []);
        
        // Load orders
        const ordersRes = await orderAPI.getOrders();
        setOrders(ordersRes.data.orders || []);
        
        // Load analytics
        const statsRes = await analyticsAPI.getDashboardStats();
        setStats(statsRes.data.stats || null);
      } catch (error) {
        // Store not found - user hasn't created one yet
        if (error.response?.status === 404) {
          setStore(null);
          setProducts([]);
          setOrders([]);
        }
      }
    } catch (error) {
      console.error("Error loading store data:", error);
    } finally {
      setLoading(false);
    }
  };

  const createStore = async (data) => {
    try {
      const response = await storeAPI.createStore(data);
      setStore(response.data.store);
      return response.data.store;
    } catch (error) {
      throw error;
    }
  };

  const updateStore = async (data) => {
    try {
      const response = await storeAPI.updateStore(store._id, data);
      setStore(response.data.store);
      return response.data.store;
    } catch (error) {
      throw error;
    }
  };

  const addProduct = async (data) => {
    try {
      const response = await productAPI.createProduct(data);
      const newProduct = response.data.product;
      setProducts([newProduct, ...products]);
      return newProduct;
    } catch (error) {
      throw error;
    }
  };

  const updateProduct = async (id, data) => {
    try {
      const response = await productAPI.updateProduct(id, data);
      const updatedProduct = response.data.product;
      setProducts(products.map(p => p._id === id ? updatedProduct : p));
      return updatedProduct;
    } catch (error) {
      throw error;
    }
  };

  const deleteProduct = async (id) => {
    try {
      await productAPI.deleteProduct(id);
      setProducts(products.filter(p => p._id !== id));
    } catch (error) {
      throw error;
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const response = await orderAPI.updateOrderStatus(orderId, status);
      const updatedOrder = response.data.order;
      setOrders(orders.map(o => o._id === orderId ? updatedOrder : o));
      return updatedOrder;
    } catch (error) {
      throw error;
    }
  };

  // Get store by slug (for public storefront)
  const getStoreBySlug = async (slug) => {
    try {
      const storeRes = await storeAPI.getStoreBySlug(slug);
      const productsRes = await productAPI.getStoreProducts(slug);
      return {
        store: storeRes.data.store,
        products: productsRes.data.products || []
      };
    } catch (error) {
      return null;
    }
  };

  const refreshStore = () => {
    loadStoreData();
  };

  const value = {
    store,
    products,
    orders,
    stats,
    loading,
    createStore,
    updateStore,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    getStoreBySlug,
    refreshStore
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
};

export default StoreContext;
