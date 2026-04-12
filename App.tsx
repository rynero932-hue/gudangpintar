import { useState, useEffect } from 'react';
import { Package, ShoppingCart, BarChart3, Settings, AlertCircle, Download, Upload, History } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import POS from './pages/POS';
import Analytics from './pages/Analytics';
import SalesHistory from './pages/SalesHistory';
import SettingsPage from './pages/SettingsPage';
import { Product, Sale, Settings as SettingsType } from './types';
import { exportToCSV, importFromCSV, exportBackup, importBackup } from './utils/dataUtils';

type Tab = 'dashboard' | 'inventory' | 'pos' | 'sales' | 'analytics' | 'settings';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [settings, setSettings] = useState<SettingsType>({
    storeName: 'GudangPintar',
    lowStockThreshold: 10,
    currency: 'Rp',
    language: 'id',
    notifications: true,
  });
  const [showNotifications, setShowNotifications] = useState(false);

  // Load data from localStorage
  useEffect(() => {
    const savedProducts = localStorage.getItem('products');
    const savedSales = localStorage.getItem('sales');
    const savedSettings = localStorage.getItem('settings');

    if (savedProducts) setProducts(JSON.parse(savedProducts));
    if (savedSales) setSales(JSON.parse(savedSales));
    if (savedSettings) setSettings(JSON.parse(savedSettings));

    // Sample data jika kosong
    if (!savedProducts) {
      const sampleProducts: Product[] = [
        {
          id: '1',
          name: 'Beras Premium 5kg',
          category: 'Sembako',
          stock: 50,
          unit: 'pcs',
          buyPrice: 65000,
          sellPrice: 75000,
          sku: 'BRS-001',
          supplier: 'PT Pangan Jaya',
          minStock: 10,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'Minyak Goreng 2L',
          category: 'Sembako',
          stock: 8,
          unit: 'botol',
          buyPrice: 28000,
          sellPrice: 32000,
          sku: 'MYK-001',
          supplier: 'CV Berkah',
          minStock: 15,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '3',
          name: 'Gula Pasir 1kg',
          category: 'Sembako',
          stock: 35,
          unit: 'kg',
          buyPrice: 13000,
          sellPrice: 15000,
          sku: 'GUL-001',
          supplier: 'PT Pangan Jaya',
          minStock: 20,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
      setProducts(sampleProducts);
      localStorage.setItem('products', JSON.stringify(sampleProducts));
    }
  }, []);

  // Save to localStorage when data changes
  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('settings', JSON.stringify(settings));
  }, [settings]);

  // Check low stock
  const lowStockProducts = products.filter(p => p.stock <= (p.minStock || settings.lowStockThreshold));

  const handleExportCSV = () => {
    exportToCSV(products, 'inventory');
  };

  const handleImportCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      importFromCSV(file, (data) => {
        setProducts(data);
      });
    }
  };

  const handleExportBackup = () => {
    exportBackup({ products, sales, settings });
  };

  const handleImportBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      importBackup(file, (data) => {
        if (data.products) setProducts(data.products);
        if (data.sales) setSales(data.sales);
        if (data.settings) setSettings(data.settings);
      });
    }
  };

  const tabs = [
    { id: 'dashboard' as Tab, label: 'Dashboard', icon: BarChart3 },
    { id: 'inventory' as Tab, label: 'Inventaris', icon: Package },
    { id: 'pos' as Tab, label: 'Kasir', icon: ShoppingCart },
    { id: 'sales' as Tab, label: 'Riwayat', icon: History },
    { id: 'analytics' as Tab, label: 'Analitik', icon: BarChart3 },
    { id: 'settings' as Tab, label: 'Pengaturan', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{settings.storeName}</h1>
                <p className="text-xs text-gray-500">Sistem Manajemen Stok</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Low Stock Alert */}
              {lowStockProducts.length > 0 && settings.notifications && (
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="relative p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                  >
                    <AlertCircle className="w-6 h-6" />
                    <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {lowStockProducts.length}
                    </span>
                  </button>

                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                      <div className="p-4 border-b border-gray-200">
                        <h3 className="font-semibold text-gray-900">Peringatan Stok Menipis</h3>
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        {lowStockProducts.map((product) => (
                          <div key={product.id} className="p-3 border-b border-gray-100 hover:bg-gray-50">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-medium text-gray-900">{product.name}</p>
                                <p className="text-sm text-gray-500">{product.sku}</p>
                              </div>
                              <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">
                                {product.stock} {product.unit}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Export/Import Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={handleExportBackup}
                  className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                  title="Backup Data"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Backup</span>
                </button>
                <label className="flex items-center gap-2 px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors cursor-pointer text-sm">
                  <Upload className="w-4 h-4" />
                  <span className="hidden sm:inline">Restore</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportBackup}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex gap-1 overflow-x-auto -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 bg-blue-50'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <Dashboard products={products} sales={sales} settings={settings} />
        )}
        {activeTab === 'inventory' && (
          <Inventory
            products={products}
            setProducts={setProducts}
            settings={settings}
            onExportCSV={handleExportCSV}
            onImportCSV={handleImportCSV}
          />
        )}
        {activeTab === 'pos' && (
          <POS
            products={products}
            setProducts={setProducts}
            sales={sales}
            setSales={setSales}
            settings={settings}
          />
        )}
        {activeTab === 'sales' && (
          <SalesHistory
            sales={sales}
            setSales={setSales}
            settings={settings}
          />
        )}
        {activeTab === 'analytics' && (
          <Analytics products={products} sales={sales} settings={settings} />
        )}
        {activeTab === 'settings' && (
          <SettingsPage settings={settings} setSettings={setSettings} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-500 text-sm">
            © 2024 GudangPintar - Sistem Manajemen Stok Toko. Semua data tersimpan lokal di browser Anda.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
