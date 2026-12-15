import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Product, Order, OrderStatus } from '../../types';
import { AddEditProductModal } from './AddEditProductModal';
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingBag,
  Users,
  BarChart3,
  Plus,
  AlertTriangle,
  Edit2,
  Trash2,
  ArrowUpRight,
  TrendingUp,
  RotateCcw,
  Store,
  CheckCircle2,
  Clock,
  Printer,
  Download,
  LogOut,
} from 'lucide-react';
import { resolveProductImage } from '../../assets/imageAssets';

type AdminTab = 'overview' | 'products' | 'inventory' | 'orders' | 'customers' | 'reports';

export const AdminDashboard: React.FC = () => {
  const {
    products,
    deleteProduct,
    restockProduct,
    orders,
    updateOrderStatus,
    users,
    setActiveView,
    logoutUser,
    resetToDefaultData,
    addToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedOrderForStatus, setSelectedOrderForStatus] = useState<Order | null>(null);
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | OrderStatus>('All');
  const [inventorySearch, setInventorySearch] = useState('');

  // Key metrics calculation
  const totalRevenue = useMemo(() => {
    return orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
  }, [orders]);

  const totalUnitsSold = useMemo(() => {
    return orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => sum + o.items.reduce((acc, item) => acc + item.quantity, 0), 0);
  }, [orders]);

  const lowStockProducts = useMemo(() => {
    return products.filter((p) => p.stockQuantity <= p.lowStockThreshold);
  }, [products]);

  const customerAccounts = useMemo(() => {
    return users.filter((u) => u.role === 'customer');
  }, [users]);

  // Sales by category
  const salesByCategory = useMemo(() => {
    const map: Record<string, number> = {
      Dresses: 0,
      'Ethnic Wear': 0,
      'Lehengas & Sets': 0,
      'Fine Jewelry & Accessories': 0,
    };
    orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .forEach((order) => {
        order.items.forEach((item) => {
          const match = products.find((p) => p.id === item.productId);
          const cat = match?.category || 'Dresses';
          map[cat] = (map[cat] || 0) + item.price * item.quantity;
        });
      });
    return map;
  }, [orders, products]);

  // Filtered orders
  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'All') return orders;
    return orders.filter((o) => o.orderStatus === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const adminWalletBalance = useMemo(() => {
    const adminUser = users.find((u) => u.role === 'admin');
    return Number(adminUser?.walletBalance || 0);
  }, [users]);

  const totalPaidOrders = useMemo(() => {
    return orders.filter((o) => o.paymentStatus !== 'Pending').length;
  }, [orders]);

  const handleEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProductModalOpen(true);
  };

  const handleAddNewProduct = () => {
    setEditingProduct(null);
    setProductModalOpen(true);
  };

  const handleQuickRestock = (productId: string, qty: number) => {
    restockProduct(productId, qty);
  };

  const handleExportCSV = () => {
    const headers = ['Order Number', 'Date', 'Customer', 'Items', 'Total', 'Payment Method', 'Status'];
    const rows = orders.map((o) => [
      o.orderNumber,
      new Date(o.createdAt).toLocaleDateString(),
      `"${o.customerName}"`,
      `"${o.items.map((i) => `${i.name} (x${i.quantity})`).join('; ')}"`,
      o.total,
      o.paymentMethod,
      o.orderStatus,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `elvara_sales_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('Sales report CSV generated and downloaded.', 'success');
  };

  return (
    <div className="min-h-screen bg-[#F5F2ED] text-stone-900 pb-16">
      
      {/* Top Admin Header Bar */}
      <div className="bg-[#1C1917] text-white border-b border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xl font-serif tracking-tight text-white font-medium">
              Elvara&apos;s Boutique Management Console
            </span>
            <span className="hidden sm:inline-block text-stone-500" aria-hidden="true">·</span>
            <span className="hidden sm:inline-block text-xs uppercase tracking-widest text-amber-300 font-mono">
              Boutique Owner Portal
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveView('shop')}
              className="px-3.5 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs rounded transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Store className="w-3.5 h-3.5" />
              <span>View Storefront</span>
            </button>

            <button
              onClick={logoutUser}
              className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs border border-stone-800 rounded transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>

            <button
              onClick={resetToDefaultData}
              className="px-3 py-1.5 bg-stone-900 hover:bg-red-950 text-stone-400 hover:text-red-200 text-xs border border-stone-800 rounded transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Reset sample data back to defaults"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Admin Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Navigation Tabs (Single-Line Segmented Bar) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none border-b border-stone-300/80">
          {[
            { id: 'overview', label: 'Overview & KPIs', icon: LayoutDashboard },
            { id: 'products', label: 'Products & Catalog', icon: Package },
            {
              id: 'inventory',
              label: `Inventory & Alerts ${lowStockProducts.length > 0 ? `(${lowStockProducts.length})` : ''}`,
              icon: Boxes,
              highlight: lowStockProducts.length > 0,
            },
            { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
            { id: 'customers', label: `Customers (${customerAccounts.length})`, icon: Users },
            { id: 'reports', label: 'Sales Reports', icon: BarChart3 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-stone-900 text-white shadow-xs'
                    : tab.highlight
                    ? 'bg-amber-100 text-amber-900 hover:bg-amber-200 font-semibold'
                    : 'bg-white hover:bg-stone-200/70 text-stone-700 border border-stone-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW & KPIS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            
            {/* KPI Cards Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-lg border border-stone-200 shadow-xs">
                <div className="text-xs text-stone-500 font-medium">Total Gross Revenue</div>
                <div className="text-2xl font-bold font-serif text-stone-900 mt-1 tabular-nums">
                  ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="text-[11px] text-emerald-800 font-medium mt-1.5 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>Real-time completed orders</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-lg border border-stone-200 shadow-xs">
                <div className="text-xs text-stone-500 font-medium">Total Orders Placed</div>
                <div className="text-2xl font-bold font-serif text-stone-900 mt-1 tabular-nums">
                  {orders.length}
                </div>
                <div className="text-[11px] text-stone-500 mt-1.5">
                  {orders.filter((o) => o.orderStatus === 'Delivered').length} fulfilled · {orders.filter((o) => o.orderStatus === 'Processing' || o.orderStatus === 'Pending').length} active
                </div>
              </div>

              <div className="bg-white p-5 rounded-lg border border-stone-200 shadow-xs">
                <div className="text-xs text-stone-500 font-medium">Atelier Inventory Units</div>
                <div className="text-2xl font-bold font-serif text-stone-900 mt-1 tabular-nums">
                  {products.reduce((acc, p) => acc + p.stockQuantity, 0)}
                </div>
                <div className="text-[11px] text-stone-500 mt-1.5">
                  Across {products.length} distinct catalogue styles
                </div>
              </div>

              <div className={`p-5 rounded-lg border shadow-xs ${lowStockProducts.length > 0 ? 'bg-amber-50/70 border-amber-300' : 'bg-white border-stone-200'}`}>
                <div className="text-xs text-stone-500 font-medium flex items-center justify-between">
                  <span>Low-Stock Alerts</span>
                  {lowStockProducts.length > 0 && <AlertTriangle className="w-4 h-4 text-amber-700" />}
                </div>
                <div className="text-2xl font-bold font-serif text-stone-900 mt-1 tabular-nums">
                  {lowStockProducts.length}
                </div>
                <div className="text-[11px] text-amber-900 font-medium mt-1.5">
                  {lowStockProducts.length > 0 ? 'Requires immediate atelier restock' : 'All styles adequately stocked'}
                </div>
              </div>

              {/* New Wallet Balance Card */}
              <div className="bg-white p-5 rounded-lg border border-stone-200 shadow-xs">
                <div className="text-xs text-stone-500 font-medium">Admin Wallet Balance</div>
                <div className="text-2xl font-bold font-serif text-stone-900 mt-1 tabular-nums">
                  ${adminWalletBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="text-[11px] text-emerald-800 font-medium mt-1.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{totalPaidOrders} paid orders credited</span>
                </div>
              </div>
            </div>

            {/* Low-Stock Quick Action Callout if any */}
            {lowStockProducts.length > 0 && (
              <div className="p-4 bg-amber-100/70 border border-amber-300 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-amber-800 shrink-0" />
                  <div>
                    <strong className="text-stone-900 font-semibold">Low-Stock Notice (§7.5 Inventory Module):</strong>{' '}
                    <span>
                      {lowStockProducts.map((p) => `${p.name} (${p.stockQuantity} left)`).join(', ')}.
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('inventory')}
                  className="px-3.5 py-1.5 bg-amber-900 hover:bg-amber-950 text-white rounded text-xs font-medium transition-colors cursor-pointer shrink-0"
                >
                  Manage Inventory &amp; Restock
                </button>
              </div>
            )}

            {/* Recent Orders Overview */}
            <div className="bg-white rounded-lg border border-stone-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif text-base font-semibold text-stone-900">
                  Recent Boutique Orders
                </h3>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="text-xs text-stone-600 hover:text-stone-900 font-medium flex items-center gap-1"
                >
                  <span>View All Orders</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 text-stone-500 font-medium">
                      <th className="py-2.5 px-3">Order ID</th>
                      <th className="py-2.5 px-3">Customer</th>
                      <th className="py-2.5 px-3">Garments</th>
                      <th className="py-2.5 px-3">Total</th>
                      <th className="py-2.5 px-3">Payment</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {orders.slice(0, 5).map((ord) => (
                      <tr key={ord.id} className="hover:bg-stone-50/70">
                        <td className="py-3 px-3 font-semibold text-stone-900 font-mono">{ord.orderNumber}</td>
                        <td className="py-3 px-3">{ord.customerName}</td>
                        <td className="py-3 px-3 max-w-[200px] truncate text-stone-600">
                          {ord.items.map((i) => `${i.name} (x${i.quantity})`).join(', ')}
                        </td>
                        <td className="py-3 px-3 font-semibold text-stone-900 tabular-nums">
                          ${ord.total.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-stone-600">{ord.paymentMethod}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                            ord.orderStatus === 'Delivered' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                            ord.orderStatus === 'Shipped' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                            ord.orderStatus === 'Processing' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                            'bg-stone-100 text-stone-800 border-stone-200'
                          }`}>
                            {ord.orderStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: PRODUCTS & CATALOG MANAGEMENT */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-lg border border-stone-200">
              <div>
                <h3 className="font-serif text-lg font-semibold text-stone-900">
                  Product Catalogue Management (§7.2)
                </h3>
                <p className="text-xs text-stone-500">
                  Create, edit, and organize boutique pieces with images, sizing charts, and pricing.
                </p>
              </div>

              <button
                onClick={handleAddNewProduct}
                className="px-4 py-2 bg-stone-900 text-white rounded-md text-xs font-semibold hover:bg-stone-800 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Garment</span>
              </button>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-lg border border-stone-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-medium">
                    <tr>
                      <th className="py-3 px-4">Garment</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3">SKU</th>
                      <th className="py-3 px-3">Price</th>
                      <th className="py-3 px-3">Stock Units</th>
                      <th className="py-3 px-3">Sizes</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {products.map((prod) => (
                      <tr key={prod.id} className="hover:bg-stone-50/70">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={resolveProductImage(prod.image, prod.name, prod.category)}
                              alt={prod.name}
                              referrerPolicy="no-referrer"
                              className="w-10 h-12 object-cover rounded border border-stone-200"
                            />
                            <div>
                              <div className="font-semibold text-stone-900">{prod.name}</div>
                              <div className="text-[11px] text-stone-500 line-clamp-1">{prod.colors.join(', ')}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-stone-700">{prod.category}</td>
                        <td className="py-3 px-3 font-mono text-stone-600">{prod.sku}</td>
                        <td className="py-3 px-3 font-semibold text-stone-900 tabular-nums">
                          ${prod.price.toLocaleString()}
                        </td>
                        <td className="py-3 px-3">
                          <span className={`font-semibold tabular-nums ${prod.stockQuantity <= prod.lowStockThreshold ? 'text-amber-800 font-bold' : 'text-stone-800'}`}>
                            {prod.stockQuantity} units
                          </span>
                        </td>
                        <td className="py-3 px-3 text-stone-600">
                          {prod.sizes.join(', ')}
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            onClick={() => handleEditProduct(prod)}
                            className="p-1.5 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded transition-colors"
                            title="Edit Product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete "${prod.name}"?`)) {
                                deleteProduct(prod.id);
                              }
                            }}
                            className="p-1.5 text-stone-400 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: INVENTORY & LOW-STOCK ALERTS */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-lg border border-stone-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-stone-900">
                    Inventory &amp; Stock Tracking (§7.5)
                  </h3>
                  <p className="text-xs text-stone-500">
                    Product quantities update automatically when orders are confirmed. Restock supplies with one click.
                  </p>
                </div>

                <input
                  type="text"
                  value={inventorySearch}
                  onChange={(e) => setInventorySearch(e.target.value)}
                  placeholder="Search inventory by title or SKU..."
                  className="bg-stone-50 border border-stone-300 rounded px-3 py-1.5 text-xs text-stone-800 outline-none focus:border-stone-500 w-full sm:w-64"
                />
              </div>

              {/* Alert Banner */}
              {lowStockProducts.length > 0 && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-md text-xs text-amber-900 flex items-center gap-2 mb-4">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>
                    <strong>Atelier Alert:</strong> {lowStockProducts.length} item(s) are at or below their low-stock threshold (&le; 3 units).
                  </span>
                </div>
              )}

              {/* Inventory Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-medium">
                    <tr>
                      <th className="py-2.5 px-3">Garment &amp; SKU</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Current Stock</th>
                      <th className="py-2.5 px-3">Stock Status</th>
                      <th className="py-2.5 px-3">Inventory Valuation</th>
                      <th className="py-2.5 px-3 text-right">Quick Restock Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {products
                      .filter((p) => {
                        if (!inventorySearch) return true;
                        return (
                          p.name.toLowerCase().includes(inventorySearch.toLowerCase()) ||
                          p.sku.toLowerCase().includes(inventorySearch.toLowerCase())
                        );
                      })
                      .map((prod) => {
                        const isLow = prod.stockQuantity <= prod.lowStockThreshold;
                        const isZero = prod.stockQuantity === 0;

                        return (
                          <tr key={prod.id} className="hover:bg-stone-50/70">
                            <td className="py-3 px-3">
                              <div className="font-semibold text-stone-900">{prod.name}</div>
                              <div className="font-mono text-[11px] text-stone-500">{prod.sku}</div>
                            </td>
                            <td className="py-3 px-3 text-stone-700">{prod.category}</td>
                            <td className="py-3 px-3 font-bold tabular-nums text-stone-900">
                              {prod.stockQuantity} units
                            </td>
                            <td className="py-3 px-3">
                              {isZero ? (
                                <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-red-100 text-red-800">
                                  Out of Stock
                                </span>
                              ) : isLow ? (
                                <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-amber-100 text-amber-800">
                                  Low Stock ({prod.stockQuantity})
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded text-[10px] uppercase font-medium bg-emerald-100 text-emerald-800">
                                  Sufficient
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3 font-semibold text-stone-800 tabular-nums">
                              ${(prod.price * prod.stockQuantity).toLocaleString()}
                            </td>
                            <td className="py-3 px-3 text-right space-x-1.5">
                              <button
                                onClick={() => handleQuickRestock(prod.id, 5)}
                                className="px-2 py-1 bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 rounded text-[11px] font-medium transition-colors cursor-pointer"
                              >
                                +5 Units
                              </button>
                              <button
                                onClick={() => handleQuickRestock(prod.id, 10)}
                                className="px-2 py-1 bg-stone-900 hover:bg-stone-800 text-white rounded text-[11px] font-medium transition-colors cursor-pointer"
                              >
                                +10 Units
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>

            </div>
          </div>
        )}

        {/* TAB 4: ORDERS & STATUS PROCESSING */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-lg border border-stone-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-stone-900">
                    Order Processing &amp; Status Transitions (§7.4)
                  </h3>
                  <p className="text-xs text-stone-500">
                    Update order status along the lifecycle: Pending &rarr; Processing &rarr; Shipped &rarr; Delivered.
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-stone-500">Filter status:</span>
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value as any)}
                    className="bg-stone-50 border border-stone-300 rounded px-2.5 py-1 text-xs text-stone-800 outline-none"
                  >
                    <option value="All">All Statuses ({orders.length})</option>
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Orders Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-medium">
                    <tr>
                      <th className="py-2.5 px-3">Order Number</th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Customer &amp; Address</th>
                      <th className="py-2.5 px-3">Purchased Garments</th>
                      <th className="py-2.5 px-3">Amount</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Update Lifecycle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-stone-50/70">
                        <td className="py-3 px-3 font-semibold font-mono text-stone-900">
                          {ord.orderNumber}
                        </td>
                        <td className="py-3 px-3 text-stone-500 whitespace-nowrap">
                          {new Date(ord.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-stone-900">{ord.customerName}</div>
                          <div className="text-[11px] text-stone-500 truncate max-w-[180px]">
                            {ord.deliveryDetails.city}, {ord.deliveryDetails.state}
                          </div>
                        </td>
                        <td className="py-3 px-3 max-w-[220px]">
                          {ord.items.map((i, idx) => (
                            <div key={idx} className="text-stone-700 truncate">
                              {i.name} ({i.size}) × {i.quantity}
                            </div>
                          ))}
                        </td>
                        <td className="py-3 px-3 font-semibold text-stone-900 tabular-nums">
                          ${ord.total.toLocaleString()}
                          <div className="text-[10px] text-stone-500 font-normal">{ord.paymentMethod}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                            ord.orderStatus === 'Delivered' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                            ord.orderStatus === 'Shipped' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                            ord.orderStatus === 'Processing' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                            ord.orderStatus === 'Cancelled' ? 'bg-red-50 text-red-800 border-red-200' :
                            'bg-stone-100 text-stone-800 border-stone-200'
                          }`}>
                            {ord.orderStatus}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <select
                            value={ord.orderStatus}
                            onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                            className="bg-white border border-stone-300 rounded px-2 py-1 text-xs text-stone-800 outline-none focus:border-stone-600 cursor-pointer"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled (Restock)</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          </div>
        )}

        {/* TAB 5: CUSTOMER DIRECTORY */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-lg border border-stone-200">
              <h3 className="font-serif text-lg font-semibold text-stone-900 mb-1">
                Registered Boutique Clientele (§7.1)
              </h3>
              <p className="text-xs text-stone-500 mb-4">
                Customer profiles, contact records, and historical purchase spend.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-medium">
                    <tr>
                      <th className="py-2.5 px-3">Client Name</th>
                      <th className="py-2.5 px-3">Email Address</th>
                      <th className="py-2.5 px-3">Phone</th>
                      <th className="py-2.5 px-3">Location</th>
                      <th className="py-2.5 px-3">Order Count</th>
                      <th className="py-2.5 px-3">Lifetime Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {customerAccounts.map((cust) => {
                      const custOrders = orders.filter((o) => o.userId === cust.id || o.customerEmail === cust.email);
                      const ltv = custOrders.reduce((sum, o) => sum + o.total, 0);

                      return (
                        <tr key={cust.id} className="hover:bg-stone-50/70">
                          <td className="py-3 px-3 font-semibold text-stone-900">{cust.name}</td>
                          <td className="py-3 px-3 text-stone-600">{cust.email}</td>
                          <td className="py-3 px-3 text-stone-600">{cust.phone || '—'}</td>
                          <td className="py-3 px-3 text-stone-600">{cust.city || 'San Francisco'}</td>
                          <td className="py-3 px-3 font-semibold text-stone-900 tabular-nums">
                            {custOrders.length} orders
                          </td>
                          <td className="py-3 px-3 font-bold text-stone-900 tabular-nums">
                            ${ltv.toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: SALES & INVENTORY REPORTS */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-lg border border-stone-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-stone-900">
                    Boutique Sales &amp; Performance Reports (§7.6 &amp; §8)
                  </h3>
                  <p className="text-xs text-stone-500">
                    Financial and inventory metrics for boutique performance monitoring.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExportCSV}
                    className="px-3 py-1.5 bg-stone-900 text-white rounded text-xs font-medium hover:bg-stone-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-3 py-1.5 bg-stone-100 border border-stone-300 text-stone-700 rounded text-xs font-medium hover:bg-stone-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Summary</span>
                  </button>
                </div>
              </div>

              {/* Reports Breakdown Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Sales by Category */}
                <div className="p-4 bg-stone-50 border border-stone-200 rounded-lg">
                  <h4 className="font-semibold text-stone-900 text-xs uppercase tracking-wider mb-3">
                    Revenue Distribution by Category
                  </h4>
                  <div className="space-y-3">
                    {Object.entries(salesByCategory).map(([cat, rev]) => {
                      const pct = totalRevenue > 0 ? Math.round((rev / totalRevenue) * 100) : 0;
                      return (
                        <div key={cat} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-stone-800">{cat}</span>
                            <span className="text-stone-900 font-semibold tabular-nums">
                              ${rev.toLocaleString()} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-stone-900 h-full rounded-full transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Inventory Health & Stock Valuation */}
                <div className="p-4 bg-stone-50 border border-stone-200 rounded-lg space-y-4">
                  <h4 className="font-semibold text-stone-900 text-xs uppercase tracking-wider">
                    Inventory Valuation Summary
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-white border border-stone-200 rounded">
                      <div className="text-stone-500 text-[11px]">Total Stock Value</div>
                      <div className="text-lg font-bold text-stone-900 tabular-nums mt-0.5">
                        ${products.reduce((acc, p) => acc + p.price * p.stockQuantity, 0).toLocaleString()}
                      </div>
                    </div>

                    <div className="p-3 bg-white border border-stone-200 rounded">
                      <div className="text-stone-500 text-[11px]">Average Garment Price</div>
                      <div className="text-lg font-bold text-stone-900 tabular-nums mt-0.5">
                        ${Math.round(products.reduce((acc, p) => acc + p.price, 0) / products.length).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-stone-600 leading-relaxed">
                    <strong>Report Synopsis:</strong> Real-time inventory tracking reduces manual bookkeeping errors by automatically deducting purchased items. When units fall to or below 3, automatic low-stock notifications prompt quick re-ordering from weavers and artisans.
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

      </div>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <AddEditProductModal
          productToEdit={editingProduct}
          onClose={() => {
            setProductModalOpen(false);
            setEditingProduct(null);
          }}
        />
      )}

    </div>
  );
};
