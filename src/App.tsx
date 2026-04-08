/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect, ReactNode, ChangeEvent } from 'react';
import { 
  Package, 
  Plus, 
  Minus,
  Search, 
  Trash2, 
  Edit3, 
  TrendingUp, 
  AlertTriangle, 
  DollarSign,
  X,
  Save,
  ArrowUpDown,
  LayoutDashboard,
  Box,
  Download,
  Upload,
  Image as ImageIcon,
  History,
  Settings,
  Filter,
  PieChart,
  LogOut,
  User as UserIcon,
  Lock,
  ShoppingCart,
  Zap,
  CheckCircle2
} from 'lucide-react';

import { 
  PieChart as RePieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip as ReTooltip, 
  Legend,
  BarChart as ReBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';

import { motion, AnimatePresence } from 'motion/react';

interface StockLog {
  id: string;
  type: 'IN' | 'OUT' | 'ADJUST' | 'RESERVE' | 'FULFILL';
  quantity: number;
  date: number;
  note?: string;
  source?: 'ONLINE' | 'OFFLINE' | 'SYSTEM';
}

interface Item {
  id: string;
  name: string;
  variant?: string; // e.g., "200ml", "1lt", "500gr"
  stock: number;
  reserved: number; // Stock booked for online sales
  price: number;
  category: string;
  unit: string;
  threshold: number;
  image?: string; // base64
  history: StockLog[];
  lastUpdated: number;
}

interface User {
  username: string;
  role: 'admin' | 'staff';
}

const INITIAL_CATEGORIES = ['Sembako', 'Kebersihan', 'Minuman', 'Makanan', 'Umum'];

const INITIAL_DATA: Item[] = [];

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('gudang_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Force change from old placeholder if detected
      if (parsed.username === '2e2!' || !parsed.username) return { username: 'Ilham', role: 'admin' };
      return parsed;
    }
    return { username: 'Ilham', role: 'admin' };
  });

  const [items, setItems] = useState<Item[]>(() => {
    const saved = localStorage.getItem('gudang_data');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map((item: any) => ({
        ...item,
        unit: item.unit || 'pcs',
        threshold: item.threshold || 10,
        reserved: item.reserved || 0,
        history: item.history || []
      }));
    }
    return INITIAL_DATA;
  });

  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('gudang_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });
  
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('Semua');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isQuickSaleOpen, setIsQuickSaleOpen] = useState(false);
  const [isConfirmCloseOpen, setIsConfirmCloseOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [viewingItem, setViewingItem] = useState<Item | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortConfig, setSortConfig] = useState<{ key: keyof Item, direction: 'asc' | 'desc' } | null>({ key: 'name', direction: 'asc' });
  const [notifications, setNotifications] = useState<{ id: string; message: string; type: 'warning' | 'info' }[]>([]);
  const [chartType, setChartType] = useState<'pie' | 'bar'>('pie');
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    variant: '',
    stock: 0,
    reserved: 0,
    price: 0,
    category: 'Umum',
    unit: 'pcs',
    threshold: 10,
    image: ''
  });

  const [cart, setCart] = useState<{ itemId: string, quantity: number }[]>([]);

  useEffect(() => {
    localStorage.setItem('gudang_data', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('gudang_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('gudang_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('gudang_user');
    }
  }, [user]);

  const handleSort = (key: keyof Item) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedItems = useMemo(() => {
    let sortableItems = [...items];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        const aValue = a[sortConfig.key] ?? '';
        const bValue = b[sortConfig.key] ?? '';
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [items, sortConfig]);

  const filteredItems = useMemo(() => {
    return sortedItems.filter(item => {
      const q = search.toLowerCase();
      const matchesSearch = (item.name || '').toLowerCase().includes(q) ||
                          (item.category || '').toLowerCase().includes(q) ||
                          (item.id || '').toLowerCase().includes(q);
      const matchesCategory = filterCategory === 'Semua' || item.category === filterCategory;
      const matchesLowStock = !showLowStockOnly || item.stock < item.threshold;
      return matchesSearch && matchesCategory && matchesLowStock;
    });
  }, [sortedItems, search, filterCategory, showLowStockOnly]);

  const stats = useMemo(() => {
    const totalItems = items.length;
    const totalStock = items.reduce((acc, curr) => acc + curr.stock, 0);
    const totalReserved = items.reduce((acc, curr) => acc + curr.reserved, 0);
    const totalValue = items.reduce((acc, curr) => acc + (curr.stock * curr.price), 0);
    const lowStockItems = items.filter(item => (item.stock - item.reserved) < item.threshold);
    const lowStockCount = lowStockItems.length;

    // Advanced Analytics
    const now = Date.now();
    const thirtyDaysAgo = now - (30 * 24 * 60 * 60 * 1000);
    
    // Turnover & Profitability
    const itemAnalytics = items.map(item => {
      const salesLogs = item.history.filter(log => 
        (log.type === 'OUT' || log.type === 'FULFILL') && log.date >= thirtyDaysAgo
      );
      const totalUnitsSold = salesLogs.reduce((sum, log) => sum + log.quantity, 0);
      const turnoverRate = item.stock > 0 ? (totalUnitsSold / item.stock) : 0;
      const totalRevenue = totalUnitsSold * item.price;
      
      return {
        id: item.id,
        name: item.name,
        category: item.category,
        totalUnitsSold,
        turnoverRate,
        totalRevenue
      };
    });

    const mostProfitable = [...itemAnalytics]
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, 5);

    const categoryTurnover = categories.reduce((acc, cat) => {
      const catItems = itemAnalytics.filter(i => i.category === cat);
      if (catItems.length === 0) return acc;
      const avgTurnover = catItems.reduce((sum, i) => sum + i.turnoverRate, 0) / catItems.length;
      acc.push({ category: cat, turnover: avgTurnover });
      return acc;
    }, [] as { category: string; turnover: number }[]).sort((a, b) => b.turnover - a.turnover);

    // Peak Sales Periods (by Hour)
    const hourlySales = new Array(24).fill(0);
    items.forEach(item => {
      item.history.forEach(log => {
        if (log.type === 'OUT' || log.type === 'FULFILL') {
          const hour = new Date(log.date).getHours();
          hourlySales[hour] += log.quantity;
        }
      });
    });
    const peakHour = hourlySales.indexOf(Math.max(...hourlySales));

    const categoryValues = categories.reduce((acc, cat) => {
      const value = items
        .filter(item => item.category === cat)
        .reduce((sum, item) => sum + (item.stock * item.price), 0);
      if (value > 0) acc.push({ category: cat, value });
      return acc;
    }, [] as { category: string; value: number }[]).sort((a, b) => b.value - a.value);
    
    return { 
      totalItems, 
      totalStock, 
      totalReserved, 
      totalValue, 
      lowStockCount, 
      categoryValues,
      mostProfitable,
      categoryTurnover,
      peakHour,
      hourlySales
    };
  }, [items, categories]);

  // Real-time notification check
  useEffect(() => {
    const lowStockItems = items.filter(item => item.stock < item.threshold);
    if (lowStockItems.length > 0) {
      const newNotifications = lowStockItems.map(item => ({
        id: `low-stock-${item.id}-${item.stock}`,
        message: `Stok ${item.name} menipis (${item.stock} ${item.unit})`,
        type: 'warning' as const
      }));
      
      setNotifications(prev => {
        const existingIds = new Set(prev.map(n => n.id));
        const filteredNew = newNotifications.filter(n => !existingIds.has(n.id));
        return [...prev, ...filteredNew].slice(-5); // Keep last 5
      });
    }
  }, [items]);

  const isFormDirty = useMemo(() => {
    if (!editingItem) {
      return formData.name !== '' || formData.stock !== 0 || formData.price !== 0 || formData.image !== '';
    }
    return formData.name !== editingItem.name ||
           formData.stock !== editingItem.stock ||
           formData.price !== editingItem.price ||
           formData.category !== editingItem.category ||
           formData.unit !== editingItem.unit ||
           formData.threshold !== editingItem.threshold ||
           formData.image !== (editingItem.image || '');
  }, [formData, editingItem]);

  const handleCloseModal = () => {
    if (isFormDirty) {
      setIsConfirmCloseOpen(true);
    } else {
      setIsModalOpen(false);
    }
  };

  const handleQuickStockUpdate = (itemId: string, amount: number, source: 'ONLINE' | 'OFFLINE' | 'SYSTEM' = 'OFFLINE') => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const newStock = Math.max(0, item.stock + amount);
        const log: StockLog = {
          id: Math.random().toString(36).substr(2, 9),
          type: amount > 0 ? 'IN' : 'OUT',
          quantity: Math.abs(amount),
          date: Date.now(),
          note: `Update cepat (${source})`,
          source
        };
        return {
          ...item,
          stock: newStock,
          history: [...item.history, log],
          lastUpdated: Date.now()
        };
      }
      return item;
    }));
  };

  const handleReserveStock = (itemId: string, amount: number) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const newReserved = Math.max(0, item.reserved + amount);
        const log: StockLog = {
          id: Math.random().toString(36).substr(2, 9),
          type: 'RESERVE',
          quantity: Math.abs(amount),
          date: Date.now(),
          note: `Booking stok online`,
          source: 'ONLINE'
        };
        return {
          ...item,
          reserved: newReserved,
          history: [...item.history, log],
          lastUpdated: Date.now()
        };
      }
      return item;
    }));
  };

  const handleFulfillOnline = (itemId: string, amount: number) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const newStock = Math.max(0, item.stock - amount);
        const newReserved = Math.max(0, item.reserved - amount);
        const log: StockLog = {
          id: Math.random().toString(36).substr(2, 9),
          type: 'FULFILL',
          quantity: Math.abs(amount),
          date: Date.now(),
          note: `Pesanan online selesai dikirim`,
          source: 'ONLINE'
        };
        return {
          ...item,
          stock: newStock,
          reserved: newReserved,
          history: [...item.history, log],
          lastUpdated: Date.now()
        };
      }
      return item;
    }));
  };

  const handleExportBackup = () => {
    const backupData = {
      items,
      categories,
      user,
      version: '1.0',
      exportedAt: Date.now()
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gudang_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.items && Array.isArray(data.items)) {
          setItems(data.items);
          if (data.categories) setCategories(data.categories);
          if (data.user) setUser(data.user);
          alert('Data berhasil dipulihkan!');
        } else {
          alert('Format file backup tidak valid.');
        }
      } catch (err) {
        alert('Gagal membaca file backup.');
      }
    };
    reader.readAsText(file);
  };

  const handleProcessCart = (type: 'OFFLINE' | 'ONLINE') => {
    if (cart.length === 0) return;

    // Check if enough stock for all items
    const insufficientStock = cart.some(c => {
      const item = items.find(i => i.id === c.itemId);
      if (!item) return true;
      const available = item.stock - item.reserved;
      return type === 'OFFLINE' ? item.stock < c.quantity : available < c.quantity;
    });

    if (insufficientStock) {
      alert('Stok tidak mencukupi untuk beberapa barang di keranjang!');
      return;
    }

    setItems(prev => prev.map(item => {
      const cartItem = cart.find(c => c.itemId === item.id);
      if (cartItem) {
        if (type === 'OFFLINE') {
          const newStock = item.stock - cartItem.quantity;
          const log: StockLog = {
            id: Math.random().toString(36).substr(2, 9),
            type: 'OUT',
            quantity: cartItem.quantity,
            date: Date.now(),
            note: `Penjualan POS (Offline)`,
            source: 'OFFLINE'
          };
          return {
            ...item,
            stock: newStock,
            history: [...item.history, log],
            lastUpdated: Date.now()
          };
        } else {
          // ONLINE: Reserve stock
          const newReserved = item.reserved + cartItem.quantity;
          const log: StockLog = {
            id: Math.random().toString(36).substr(2, 9),
            type: 'RESERVE',
            quantity: cartItem.quantity,
            date: Date.now(),
            note: `Booking POS (Online)`,
            source: 'ONLINE'
          };
          return {
            ...item,
            reserved: newReserved,
            history: [...item.history, log],
            lastUpdated: Date.now()
          };
        }
      }
      return item;
    }));

    setIsQuickSaleOpen(false);
    setCart([]);
  };

  const getUnitMultiplier = (unit: string): number => {
    const u = unit.toLowerCase().trim();
    if (u === 'lusin') return 12;
    if (u === 'kodi') return 20;
    if (u === 'gross') return 144;
    if (u === 'rim') return 500;
    return 1;
  };

  const handleOpenModal = (item?: Item) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name,
        variant: item.variant || '',
        stock: item.stock,
        reserved: item.reserved || 0,
        price: item.price,
        category: item.category,
        unit: item.unit,
        threshold: item.threshold,
        image: item.image || ''
      });
    } else {
      setEditingItem(null);
      setFormData({ name: '', variant: '', stock: 0, reserved: 0, price: 0, category: categories[0] || 'Umum', unit: 'pcs', threshold: 10, image: '' });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name) return;

    if (editingItem) {
      const stockDiff = formData.stock - editingItem.stock;
      const reservedDiff = formData.reserved - editingItem.reserved;
      let newHistory = [...(editingItem.history || [])];
      
      if (stockDiff !== 0) {
        newHistory.push({
          id: Math.random().toString(36).substr(2, 9),
          type: stockDiff > 0 ? 'IN' : 'OUT',
          quantity: Math.abs(stockDiff),
          date: Date.now(),
          note: `Pembaruan stok manual (${stockDiff > 0 ? '+' : ''}${stockDiff})`,
          source: 'SYSTEM'
        });
      }

      if (reservedDiff !== 0) {
        newHistory.push({
          id: Math.random().toString(36).substr(2, 9),
          type: 'RESERVE',
          quantity: Math.abs(reservedDiff),
          date: Date.now(),
          note: `Pembaruan booking manual (${reservedDiff > 0 ? '+' : ''}${reservedDiff})`,
          source: 'SYSTEM'
        });
      }

      setItems(prev => prev.map(item => 
        item.id === editingItem.id 
          ? { ...item, ...formData, history: newHistory, lastUpdated: Date.now() } 
          : item
      ));
    } else {
      const newItem: Item = {
        id: Math.random().toString(36).substr(2, 9),
        ...formData,
        history: formData.stock > 0 ? [{
          id: Math.random().toString(36).substr(2, 9),
          type: 'IN',
          quantity: formData.stock,
          date: Date.now(),
          note: 'Stok awal',
          source: 'SYSTEM'
        }] : [],
        lastUpdated: Date.now()
      };
      setItems(prev => [newItem, ...prev]);
    }
    setIsModalOpen(false);
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        alert("Gagal: Ukuran gambar melebihi batas 1MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const exportToCSV = () => {
    const headers = ['ID', 'Nama', 'Kategori', 'Stok', 'Dipesan', 'Satuan', 'Harga', 'Ambang Batas', 'Terakhir Diperbarui'];
    const rows = items.map(item => [
      item.id,
      `"${(item.name || '').replace(/"/g, '""')}"`,
      `"${(item.category || '').replace(/"/g, '""')}"`,
      item.stock,
      item.reserved,
      item.unit,
      item.price,
      item.threshold,
      new Date(item.lastUpdated).toLocaleString()
    ]);

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `inventaris_gudang_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const importFromCSV = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        const lines = text.split("\n");
        const newItems: Item[] = [...items];
        
        // Skip header
        for (let i = 1; i < lines.length; i++) {
          if (!lines[i].trim()) continue;
          // Regex to safely split by comma while ignoring commas inside double quotes
          const colsRegex = /,(?=(?:(?:[^"]*"){2})*[^"]*$)/;
          const cols = lines[i].split(colsRegex).map(c => c.replace(/^"|"$/g, '').replace(/""/g, '"'));
          if (cols.length >= 8) {
            const existingIndex = newItems.findIndex(item => item.id === cols[0]);
            const itemData: Partial<Item> = {
              name: cols[1],
              category: cols[2],
              stock: parseInt(cols[3]) || 0,
              reserved: parseInt(cols[4]) || 0,
              unit: cols[5],
              price: parseInt(cols[6]) || 0,
              threshold: parseInt(cols[7]) || 10,
              lastUpdated: Date.now()
            };

            if (existingIndex > -1) {
              newItems[existingIndex] = { ...newItems[existingIndex], ...itemData };
            } else {
              newItems.push({
                id: cols[0] || Math.random().toString(36).substr(2, 9),
                name: cols[1],
                category: cols[2],
                stock: parseInt(cols[3]) || 0,
                reserved: parseInt(cols[4]) || 0,
                unit: cols[5],
                price: parseInt(cols[6]) || 0,
                threshold: parseInt(cols[7]) || 10,
                history: [],
                lastUpdated: Date.now()
              });
            }
          }
        }
        setItems(newItems);
        alert('Impor CSV berhasil!');
      };
      reader.readAsText(file);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus barang ini?')) {
      setItems(prev => prev.filter(item => item.id !== id));
      setSelectedIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleBulkDelete = () => {
    if (confirm(`Apakah Anda yakin ingin menghapus ${selectedIds.size} barang terpilih?`)) {
      setItems(prev => prev.filter(item => !selectedIds.has(item.id)));
      setSelectedIds(new Set());
    }
  };

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredItems.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredItems.map(i => i.id)));
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  const handleLogout = () => {
    setUser(null);
  };

  const handleLogin = (username: string) => {
    // Simple login: any non-empty username works
    setUser({ username, role: 'admin' });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-[40px] shadow-2xl p-10 border border-gray-100"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="bg-[#2563eb] p-4 rounded-3xl shadow-xl shadow-blue-200 mb-4">
              <Package className="text-white w-10 h-10" />
            </div>
            <h1 className="text-3xl font-black text-gray-900">GudangPintar</h1>
            <p className="text-sm text-gray-400 font-medium mt-1">Sistem Manajemen Stok Toko</p>
          </div>

          <form 
            onSubmit={(e) => {
              e.preventDefault();
              const username = (e.currentTarget.elements.namedItem('username') as HTMLInputElement).value;
              if (username.trim()) handleLogin(username);
            }}
            className="space-y-6"
          >
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 ml-1">Username</label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
                <input 
                  name="username"
                  type="text" 
                  required
                  placeholder="Masukkan username..."
                  className="w-full pl-12 pr-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="w-full pl-12 pr-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                />
              </div>
            </div>
            <button 
              type="submit"
              className="w-full py-4 bg-[#2563eb] text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95"
            >
              Masuk Sekarang
            </button>
          </form>
          <p className="text-center text-[10px] text-gray-300 mt-8 uppercase tracking-widest font-bold">Akses Terbatas • GudangPintar v1.4</p>
        </motion.div>
      </div>
    );
  }

  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex w-72 flex-col bg-white border-r border-gray-100 sticky top-0 h-screen z-40">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="bg-[#2563eb] p-2 rounded-xl shadow-lg shadow-blue-100">
              <Package className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-gray-900">GudangPintar</h1>
              <p className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Inventory Pro</p>
            </div>
          </div>

          <nav className="space-y-2">
            <SidebarLink icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" onClick={() => document.getElementById('dashboard')?.scrollIntoView({ behavior: 'smooth' })} />
            <SidebarLink icon={<Box className="w-5 h-5" />} label="Inventaris" onClick={() => document.getElementById('inventaris')?.scrollIntoView({ behavior: 'smooth' })} />
            <SidebarLink icon={<PieChart className="w-5 h-5" />} label="Laporan" onClick={() => document.getElementById('laporan')?.scrollIntoView({ behavior: 'smooth' })} />
            <SidebarLink icon={<Settings className="w-5 h-5" />} label="Pengaturan" onClick={() => setIsCategoryModalOpen(true)} />
          </nav>
        </div>

        <div className="mt-auto p-8 border-t border-gray-50">
          <div className="flex items-center gap-3 mb-6 p-3 bg-gray-50 rounded-2xl">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate">{user.username}</p>
              <p className="text-[10px] text-gray-400 uppercase font-black tracking-tighter">{user.role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all font-bold text-sm"
          >
            <LogOut className="w-5 h-5" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-30 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 lg:hidden">
              <div className="bg-[#2563eb] p-2 rounded-lg">
                <Package className="text-white w-5 h-5" />
              </div>
              <h1 className="text-lg font-black text-gray-900">GudangPintar</h1>
            </div>

            <div className="flex-1 max-w-xl relative hidden md:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Cari barang berdasarkan nama, kategori, atau ID..."
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsQuickSaleOpen(true)}
                className="hidden sm:flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 px-6 py-3 rounded-2xl text-sm font-bold transition-all active:scale-95 border border-emerald-100"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Kasir (POS)</span>
              </button>
              <button 
                onClick={() => handleOpenModal()}
                className="flex items-center gap-2 bg-[#2563eb] hover:bg-blue-700 text-white px-6 py-3 rounded-2xl text-sm font-bold transition-all shadow-lg shadow-blue-100 active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Tambah Barang</span>
              </button>
              
              <div className="flex items-center gap-1 md:hidden">
                <button onClick={exportToCSV} className="p-2 hover:bg-gray-100 rounded-xl text-gray-600"><Download className="w-5 h-5" /></button>
                <button onClick={handleLogout} className="p-2 hover:bg-red-50 text-red-600 rounded-xl"><LogOut className="w-5 h-5" /></button>
              </div>
            </div>
          </div>
          
          {/* Mobile Search */}
          <div className="mt-4 md:hidden">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Cari barang..."
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-10 max-w-7xl mx-auto w-full">
          {/* Welcome Section */}
          <div id="dashboard" className="mb-10 scroll-mt-24">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Halo, {user.username}! 👋</h2>
            <p className="text-gray-500 mt-1 font-medium">Berikut adalah ringkasan stok gudang Anda hari ini.</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <StatCard 
              icon={<Box className="text-blue-600" />} 
              label="Total Jenis Barang" 
              value={stats.totalItems} 
              subValue="SKU Terdaftar"
              color="blue"
            />
            <StatCard 
              icon={<TrendingUp className="text-emerald-600" />} 
              label="Total Stok Unit" 
              value={stats.totalStock} 
              subValue={`${stats.totalStock - stats.totalReserved} Tersedia | ${stats.totalReserved} Dipesan`}
              color="emerald"
            />
            <StatCard 
              icon={<DollarSign className="text-amber-600" />} 
              label="Nilai Total Aset" 
              value={formatCurrency(stats.totalValue)} 
              subValue="Estimasi Valuasi"
              color="amber"
            />
            <StatCard 
              icon={<AlertTriangle className={stats.lowStockCount > 0 ? "text-rose-600" : "text-gray-400"} />} 
              label="Stok Menipis" 
              value={stats.lowStockCount} 
              subValue="Butuh Restock Segera"
              highlight={stats.lowStockCount > 0}
              color="rose"
            />
          </div>

          {/* Advanced Analytics Grid */}
          <div id="laporan" className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10 scroll-mt-24">
            {/* Turnover Rate */}
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-blue-50 p-2 rounded-xl">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="font-black text-gray-900">Laju Perputaran Stok</h3>
              </div>
              <div className="space-y-4">
                {stats.categoryTurnover.slice(0, 4).map(cat => (
                  <div key={cat.category}>
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span className="text-gray-500">{cat.category}</span>
                      <span className="text-blue-600">{cat.turnover.toFixed(2)}x</span>
                    </div>
                    <div className="h-2 bg-gray-50 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, cat.turnover * 50)}%` }}
                        className="h-full bg-blue-500 rounded-full"
                      />
                    </div>
                  </div>
                ))}
                {stats.categoryTurnover.length === 0 && (
                  <p className="text-xs text-gray-400 text-center py-4">Belum ada data transaksi 30 hari terakhir</p>
                )}
              </div>
            </div>

            {/* Peak Sales Period */}
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-amber-50 p-2 rounded-xl">
                  <PieChart className="w-5 h-5 text-amber-600" />
                </div>
                <h3 className="font-black text-gray-900">Waktu Penjualan Teramai</h3>
              </div>
              <div className="flex flex-col items-center justify-center h-full pb-8">
                <div className="text-4xl font-black text-gray-900 mb-2">
                  {stats.peakHour.toString().padStart(2, '0')}:00
                </div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Jam Puncak Transaksi</p>
                <div className="mt-6 flex items-end gap-1 h-12">
                  {stats.hourlySales.map((val, i) => (
                    <div 
                      key={i} 
                      className={`w-1 rounded-t-full transition-all ${i === stats.peakHour ? 'bg-amber-500' : 'bg-gray-100'}`}
                      style={{ height: `${Math.max(10, (val / Math.max(...stats.hourlySales, 1)) * 100)}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Most Profitable */}
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-emerald-50 p-2 rounded-xl">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                </div>
                <h3 className="font-black text-gray-900">Barang Paling Menguntungkan</h3>
              </div>
              <div className="space-y-4">
                {stats.mostProfitable.map(item => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-xs font-black text-gray-400">
                      {item.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-900 truncate">{item.name}</p>
                      <p className="text-[10px] text-emerald-600 font-black">{formatCurrency(item.totalRevenue)}</p>
                    </div>
                    <div className="text-[10px] font-mono text-gray-400">
                      {item.totalUnitsSold} terjual
                    </div>
                  </div>
                ))}
                {stats.mostProfitable.length === 0 && (
                  <p className="text-xs text-gray-400 text-center py-4">Belum ada data transaksi</p>
                )}
              </div>
            </div>
          </div>

          {/* Visualizations & Category Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
            {/* Chart Section */}
            <div className="lg:col-span-2 bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-50 p-2.5 rounded-2xl">
                    <PieChart className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="font-black text-gray-900 text-lg">Visualisasi Stok</h3>
                </div>
                <div className="flex bg-gray-50 p-1 rounded-xl">
                  <button onClick={() => setChartType('pie')} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${chartType === 'pie' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}>Pie</button>
                  <button onClick={() => setChartType('bar')} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${chartType === 'bar' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}>Bar</button>
                </div>
              </div>
              
              <div className="flex-1 min-h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {chartType === 'pie' ? (
                    <RePieChart>
                      <Pie
                        data={stats.categoryValues}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={120}
                        paddingAngle={5}
                        dataKey="value"
                        nameKey="category"
                        stroke="none"
                      >
                        {stats.categoryValues.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ReTooltip 
                        contentStyle={{ 
                          borderRadius: '24px', 
                          border: 'none', 
                          boxShadow: '0 20px 50px rgba(0,0,0,0.1)', 
                          padding: '20px',
                          fontWeight: 'bold'
                        }}
                        formatter={(value: number) => formatCurrency(value)}
                      />
                      <Legend 
                        verticalAlign="bottom" 
                        height={36} 
                        iconType="circle"
                        wrapperStyle={{ paddingTop: '20px', fontSize: '12px', fontWeight: 'bold' }}
                      />
                    </RePieChart>
                  ) : (
                    <ReBarChart data={stats.categoryValues} margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
                      <YAxis tickFormatter={(val) => `Rp${(val / 1000).toLocaleString()}k`} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
                      <ReTooltip 
                        cursor={{ fill: '#f8fafc' }}
                        contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', padding: '20px', fontWeight: 'bold' }}
                        formatter={(value: number) => formatCurrency(value)}
                      />
                      <Bar dataKey="value" fill="#2563eb" radius={[8, 8, 0, 0]}>
                        {stats.categoryValues.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </ReBarChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category List Section */}
            <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm flex flex-col">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-amber-50 p-2.5 rounded-2xl">
                  <Filter className="w-5 h-5 text-amber-600" />
                </div>
                <h3 className="font-black text-gray-900 text-lg">Rincian Kategori</h3>
              </div>
              
              <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                {stats.categoryValues.map((cv, index) => (
                  <div key={cv.category} className="group">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-gray-700">{cv.category}</span>
                      <span className="text-xs font-black text-gray-400">{Math.round((cv.value / stats.totalValue) * 100)}%</span>
                    </div>
                    <div className="h-2 w-full bg-gray-50 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(cv.value / stats.totalValue) * 100}%` }}
                        className="h-full rounded-full" 
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                    </div>
                    <p className="text-[10px] font-mono text-gray-400 mt-1.5">{formatCurrency(cv.value)}</p>
                  </div>
                ))}
                {stats.categoryValues.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-gray-300 py-10">
                    <Box className="w-10 h-10 mb-2 opacity-20" />
                    <p className="text-xs font-bold">Belum ada data</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Inventory Section */}
          <div id="inventaris" className="bg-white rounded-[40px] border border-gray-100 shadow-sm overflow-hidden scroll-mt-24">
            <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-50 p-2.5 rounded-2xl">
                  <Box className="w-5 h-5 text-emerald-600" />
                </div>
                <h3 className="font-black text-gray-900 text-lg">Daftar Inventaris</h3>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <AnimatePresence>
                  {selectedIds.size > 0 && (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      onClick={handleBulkDelete}
                      className="flex items-center gap-2 px-5 py-2 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow-lg shadow-red-200 active:scale-95"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Terpilih ({selectedIds.size})</span>
                    </motion.button>
                  )}
                </AnimatePresence>
                
                <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-2xl border border-gray-100">
                  <Filter className="w-3.5 h-3.5 text-gray-400" />
                  <select 
                    className="bg-transparent text-xs font-bold text-gray-600 outline-none border-none pr-4 appearance-none cursor-pointer"
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    <option value="Semua">Semua Kategori</option>
                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>

                <button 
                  onClick={() => setShowLowStockOnly(!showLowStockOnly)}
                  className={`flex items-center gap-2 px-5 py-2 rounded-2xl text-xs font-bold transition-all border ${
                    showLowStockOnly 
                    ? 'bg-rose-50 text-rose-600 border-rose-100' 
                    : 'bg-gray-50 text-gray-600 border-gray-100 hover:bg-gray-100'
                  }`}
                >
                  <AlertTriangle className={`w-3.5 h-3.5 ${showLowStockOnly ? 'animate-pulse' : ''}`} />
                  <span>Stok Menipis</span>
                </button>
                
                <div className="flex items-center gap-1">
                  <button onClick={exportToCSV} title="Ekspor CSV" className="p-2.5 hover:bg-gray-50 rounded-xl text-gray-400 hover:text-blue-600 transition-all"><Download className="w-5 h-5" /></button>
                  <label title="Impor CSV" className="p-2.5 hover:bg-gray-50 rounded-xl text-gray-400 hover:text-blue-600 transition-all cursor-pointer"><Upload className="w-5 h-5" /><input type="file" accept=".csv" className="hidden" onChange={importFromCSV} /></label>
                </div>
              </div>
            </div>

            {/* Desktop Table View */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/30 border-b border-gray-50">
                    <th className="px-8 py-5 w-10">
                      <input 
                        type="checkbox" 
                        className="rounded-lg border-gray-200 text-blue-600 focus:ring-blue-500 w-5 h-5 cursor-pointer"
                        checked={selectedIds.size === filteredItems.length && filteredItems.length > 0}
                        onChange={toggleSelectAll}
                      />
                    </th>
                    <th 
                      className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] cursor-pointer hover:text-blue-600 transition-colors group"
                      onClick={() => handleSort('name')}
                    >
                      <div className="flex items-center gap-2">
                        Barang
                        <ArrowUpDown className={`w-3 h-3 transition-all ${sortConfig?.key === 'name' ? 'text-blue-600 opacity-100' : 'opacity-0 group-hover:opacity-40'} ${sortConfig?.key === 'name' && sortConfig.direction === 'desc' ? 'rotate-180' : ''}`} />
                      </div>
                    </th>
                    <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Kategori</th>
                    <th 
                      className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] cursor-pointer hover:text-blue-600 transition-colors group text-center"
                      onClick={() => handleSort('stock')}
                    >
                      <div className="flex items-center justify-center gap-2">
                        Stok
                        <ArrowUpDown className={`w-3 h-3 transition-all ${sortConfig?.key === 'stock' ? 'text-blue-600 opacity-100' : 'opacity-0 group-hover:opacity-40'} ${sortConfig?.key === 'stock' && sortConfig.direction === 'desc' ? 'rotate-180' : ''}`} />
                      </div>
                    </th>
                    <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Harga</th>
                    <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Total Nilai</th>
                    <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  <AnimatePresence mode="popLayout">
                    {filteredItems.map((item) => (
                      <motion.tr 
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        key={item.id} 
                        onClick={() => setViewingItem(item)}
                        className={`hover:bg-blue-50/30 transition-all group cursor-pointer ${selectedIds.has(item.id) ? 'bg-blue-50/50' : ''}`}
                      >
                        <td className="px-8 py-5" onClick={(e) => e.stopPropagation()}>
                          <input 
                            type="checkbox" 
                            className="rounded-lg border-gray-200 text-blue-600 focus:ring-blue-500 w-5 h-5 cursor-pointer"
                            checked={selectedIds.has(item.id)}
                            onChange={() => toggleSelect(item.id)}
                          />
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-gray-50 flex-shrink-0 overflow-hidden border border-gray-100 flex items-center justify-center shadow-sm">
                              {item.image ? (
                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <ImageIcon className="w-6 h-6 text-gray-200" />
                              )}
                            </div>
                            <div>
                              <div className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                                {item.name} {item.variant && <span className="text-[9px] font-bold text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded ml-1">{item.variant}</span>}
                              </div>
                              <div className="text-[10px] text-gray-400 font-mono tracking-tighter">ID: {item.id}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <span className="inline-flex items-center px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest bg-gray-50 text-gray-500 border border-gray-100">
                            {item.category}
                          </span>
                        </td>
                        <td className="px-8 py-5 text-center">
                          <div className={`font-mono font-black text-sm ${item.stock - item.reserved < item.threshold ? 'text-rose-600' : 'text-gray-700'}`}>
                            {item.stock} <span className="text-[10px] opacity-40 ml-0.5">{item.unit}</span>
                          </div>
                          {item.reserved > 0 && (
                            <div className="text-[9px] text-blue-500 font-bold mt-1">
                              {item.reserved} Dipesan
                            </div>
                          )}
                          {item.stock - item.reserved < item.threshold && (
                            <div className="text-[8px] text-rose-500 font-black uppercase tracking-[0.1em] mt-1 animate-pulse">Low Stock</div>
                          )}
                        </td>
                        <td className="px-8 py-5 font-mono text-xs font-bold text-gray-500">
                          {formatCurrency(item.price)}
                        </td>
                        <td className="px-8 py-5 font-mono text-sm font-black text-gray-900">
                          {formatCurrency(item.stock * item.price)}
                        </td>
                        <td className="px-8 py-5 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                            <div className="flex items-center gap-1 mr-2 border-r border-gray-100 pr-2">
                              <button 
                                onClick={() => handleQuickStockUpdate(item.id, -1, 'OFFLINE')}
                                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                title="Jual 1 (Offline)"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleQuickStockUpdate(item.id, 1, 'SYSTEM')}
                                className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                                title="Tambah 1"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                            <button 
                              onClick={() => handleOpenModal(item)}
                              className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                              title="Edit Barang"
                            >
                              <Edit3 className="w-5 h-5" />
                            </button>
                            <button 
                              onClick={() => handleDelete(item.id)}
                              className="p-2.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                              title="Hapus Barang"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                  {filteredItems.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-8 py-32 text-center text-gray-400">
                        <div className="flex flex-col items-center gap-4">
                          <div className="p-6 bg-gray-50 rounded-[32px]">
                            <Search className="w-12 h-12 opacity-10" />
                          </div>
                          <div>
                            <p className="font-black text-gray-900 text-lg">Tidak ada barang ditemukan</p>
                            <p className="text-sm font-medium text-gray-400">Coba ubah kata kunci pencarian atau filter kategori Anda</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="lg:hidden grid grid-cols-1 gap-4 p-4">
              {filteredItems.map(item => (
                <div 
                  key={item.id} 
                  onClick={() => setViewingItem(item)}
                  className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm active:scale-[0.98] transition-all"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-2xl bg-gray-50 flex-shrink-0 overflow-hidden border border-gray-100 flex items-center justify-center">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <ImageIcon className="w-8 h-8 text-gray-200" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg">
                          {item.category}
                        </span>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleOpenModal(item); }}
                            className="p-2 text-gray-400 hover:text-blue-600"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <h4 className="font-black text-gray-900 truncate mt-1">
                        {item.name} {item.variant && <span className="text-[9px] font-bold text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded ml-1">{item.variant}</span>}
                      </h4>
                      <p className="text-[10px] font-mono text-gray-400">ID: {item.id}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-50">
                    <div>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Stok</p>
                      <p className={`text-lg font-black ${item.stock - item.reserved < item.threshold ? 'text-rose-600' : 'text-gray-900'}`}>
                        {item.stock} <span className="text-[10px] opacity-40">{item.unit}</span>
                      </p>
                      {item.reserved > 0 && (
                        <p className="text-[9px] text-blue-500 font-bold mt-0.5">{item.reserved} dipesan</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Harga</p>
                      <p className="text-lg font-black text-gray-900">{formatCurrency(item.price)}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleQuickStockUpdate(item.id, -1, 'OFFLINE'); }}
                        className="w-10 h-10 flex items-center justify-center bg-rose-50 text-rose-600 rounded-xl active:scale-90 transition-all"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleQuickStockUpdate(item.id, 1, 'SYSTEM'); }}
                        className="w-10 h-10 flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-xl active:scale-90 transition-all"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Total Nilai</p>
                      <p className="text-sm font-black text-gray-900">{formatCurrency(item.stock * item.price)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* Backup & Restore Floating Menu (Desktop) */}
      <div className="fixed bottom-8 left-8 z-40 hidden lg:flex flex-col gap-3">
        <button 
          onClick={handleExportBackup}
          className="group flex items-center gap-3 bg-white hover:bg-gray-900 text-gray-900 hover:text-white px-5 py-3 rounded-2xl shadow-xl border border-gray-100 transition-all active:scale-95"
        >
          <Download className="w-4 h-4" />
          <span className="text-xs font-bold">Backup Data</span>
        </button>
        <label className="group flex items-center gap-3 bg-white hover:bg-gray-900 text-gray-900 hover:text-white px-5 py-3 rounded-2xl shadow-xl border border-gray-100 transition-all active:scale-95 cursor-pointer">
          <Upload className="w-4 h-4" />
          <span className="text-xs font-bold">Restore Data</span>
          <input type="file" accept=".json" className="hidden" onChange={handleImportBackup} />
        </label>
      </div>

      {/* Modal Form */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="relative w-full max-w-lg bg-white rounded-[32px] shadow-2xl overflow-hidden"
            >
              <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/80">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-100 p-2 rounded-xl">
                    <Edit3 className="w-5 h-5 text-blue-600" />
                  </div>
                  <h2 className="font-bold text-gray-900 text-lg">
                    {editingItem ? 'Edit Barang' : 'Tambah Barang Baru'}
                  </h2>
                </div>
                <button 
                  onClick={handleCloseModal}
                  className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-8 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
                {/* Image Upload Section */}
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-2xl bg-gray-100 border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden relative group">
                    {formData.image ? (
                      <>
                        <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                        <button 
                          onClick={() => setFormData({...formData, image: ''})}
                          className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                        >
                          <Trash2 className="w-6 h-6" />
                        </button>
                      </>
                    ) : (
                      <ImageIcon className="w-8 h-8 text-gray-300" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2">Foto Barang</p>
                    <label className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-xs font-bold text-gray-600 cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      Pilih Foto
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </label>
                    <p className="text-[10px] text-gray-400 mt-2">Format: JPG, PNG. Maks: 1MB.</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1.5">Nama Barang</label>
                    <input 
                      type="text" 
                      className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Masukkan nama barang..."
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1.5">Varian / Ukuran (Opsional)</label>
                    <input 
                      type="text" 
                      className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                      value={formData.variant}
                      onChange={(e) => setFormData({...formData, variant: e.target.value})}
                      placeholder="Contoh: 200ml, 1lt, 500gr..."
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1.5">Stok Fisik</label>
                      <input 
                        type="number" 
                        className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-mono"
                        value={formData.stock}
                        onChange={(e) => setFormData({...formData, stock: parseInt(e.target.value) || 0})}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1.5">Stok Dipesan (Online)</label>
                      <input 
                        type="number" 
                        className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-mono"
                        value={formData.reserved}
                        onChange={(e) => setFormData({...formData, reserved: parseInt(e.target.value) || 0})}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1.5">Satuan</label>
                      <select 
                        className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all appearance-none font-medium"
                        value={formData.unit}
                        onChange={(e) => setFormData({...formData, unit: e.target.value})}
                      >
                        <option value="pcs">pcs</option>
                        <option value="kg">kg</option>
                        <option value="liter">liter</option>
                        <option value="pack">pack</option>
                        <option value="box">box</option>
                        <option value="lusin">lusin</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1.5">Harga (IDR)</label>
                      <input 
                        type="number" 
                        className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-mono"
                        value={formData.price}
                        onChange={(e) => setFormData({...formData, price: parseInt(e.target.value) || 0})}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1.5">Ambang Batas</label>
                      <input 
                        type="number" 
                        className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-mono"
                        value={formData.threshold}
                        onChange={(e) => setFormData({...formData, threshold: parseInt(e.target.value) || 0})}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1.5">Kategori</label>
                    <select 
                      className="w-full px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all appearance-none font-medium"
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                    >
                      {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="p-8 bg-gray-50/80 border-t border-gray-100 flex gap-4">
                <button 
                  onClick={handleCloseModal}
                  className="flex-1 px-6 py-3 border border-gray-200 rounded-2xl text-sm font-bold text-gray-600 hover:bg-gray-100 transition-all active:scale-95"
                >
                  Batal
                </button>
                <button 
                  onClick={handleSave}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-2xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2 active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  Simpan Barang
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Category Management Modal */}
      <AnimatePresence>
        {isCategoryModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCategoryModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="relative w-full max-w-md bg-white rounded-[32px] shadow-2xl overflow-hidden"
            >
              <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/80">
                <div className="flex items-center gap-3">
                  <div className="bg-amber-100 p-2 rounded-xl">
                    <Settings className="w-5 h-5 text-amber-600" />
                  </div>
                  <h2 className="font-bold text-gray-900 text-lg">Kelola Kategori</h2>
                </div>
                <button onClick={() => setIsCategoryModalOpen(false)} className="p-2 hover:bg-gray-200 rounded-full transition-colors"><X className="w-5 h-5" /></button>
              </div>
              
              <div className="p-8 space-y-6">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    id="new-category-input"
                    placeholder="Nama kategori baru..."
                    className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const val = (e.target as HTMLInputElement).value.trim();
                        if (val && !categories.includes(val)) {
                          setCategories([...categories, val]);
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }}
                  />
                  <button 
                    onClick={() => {
                      const input = document.getElementById('new-category-input') as HTMLInputElement;
                      const val = input.value.trim();
                      if (val && !categories.includes(val)) {
                        setCategories([...categories, val]);
                        input.value = '';
                      }
                    }}
                    className="bg-blue-600 text-white p-2 rounded-xl hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                  {categories.map((cat) => (
                    <div key={cat} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 group">
                      <span className="text-sm font-medium text-gray-700">{cat}</span>
                      <button 
                        onClick={() => {
                          if (confirm(`Hapus kategori "${cat}"? Barang dengan kategori ini akan tetap ada.`)) {
                            setCategories(categories.filter(c => c !== cat));
                          }
                        }}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Detail Modal with History */}
      <AnimatePresence>
        {viewingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingItem(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="flex flex-col md:flex-row h-full max-h-[90vh]">
                {/* Left: Image & Basic Info */}
                <div className="w-full md:w-2/5 bg-gray-50 p-8 flex flex-col items-center border-r border-gray-100">
                  <div className="w-full aspect-square rounded-3xl bg-white shadow-inner border border-gray-200 overflow-hidden mb-6 flex items-center justify-center">
                    {viewingItem.image ? (
                      <img src={viewingItem.image} alt={viewingItem.name} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-12 h-12 text-gray-200" />
                    )}
                  </div>
                  <div className="text-center space-y-2">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 text-[10px] font-black uppercase tracking-widest rounded-full">
                      {viewingItem.category}
                    </span>
                    <h2 className="text-2xl font-black text-gray-900 leading-tight">{viewingItem.name}</h2>
                    {viewingItem.variant && (
                      <p className="text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg inline-block">{viewingItem.variant}</p>
                    )}
                    <p className="text-xs font-mono text-gray-400">ID: {viewingItem.id}</p>
                  </div>
                  
                  <div className="w-full mt-8 grid grid-cols-2 gap-4">
                    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm text-center">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Stok</p>
                      <p className="text-xl font-bold text-gray-900">{viewingItem.stock} <span className="text-xs opacity-40">{viewingItem.unit}</span></p>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm text-center">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Ambang</p>
                      <p className="text-xl font-bold text-gray-900">{viewingItem.threshold} <span className="text-xs opacity-40">{viewingItem.unit}</span></p>
                    </div>
                  </div>
                </div>

                {/* Right: Details & History */}
                <div className="flex-1 p-8 flex flex-col overflow-hidden">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-2 text-gray-400">
                      <History className="w-5 h-5" />
                      <h3 className="font-bold text-gray-900">Riwayat Stok</h3>
                    </div>
                    <button onClick={() => setViewingItem(null)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X className="w-5 h-5" /></button>
                  </div>

                  <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">
                    {viewingItem.history && viewingItem.history.length > 0 ? (
                      [...viewingItem.history].reverse().map((log) => (
                        <div key={log.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                          <div className={`p-2 rounded-xl flex-shrink-0 ${
                            log.type === 'IN' ? 'bg-green-100 text-green-600' : 
                            log.type === 'OUT' ? 'bg-red-100 text-red-600' : 
                            log.type === 'RESERVE' ? 'bg-blue-100 text-blue-600' :
                            log.type === 'FULFILL' ? 'bg-emerald-100 text-emerald-600' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {log.type === 'IN' ? <TrendingUp className="w-4 h-4" /> : 
                             log.type === 'OUT' ? <TrendingUp className="w-4 h-4 rotate-180" /> : 
                             log.type === 'RESERVE' ? <ShoppingCart className="w-4 h-4" /> :
                             log.type === 'FULFILL' ? <CheckCircle2 className="w-4 h-4" /> :
                             <Edit3 className="w-4 h-4" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-sm font-bold text-gray-900">
                                {log.type === 'IN' ? 'Stok Masuk' : 
                                 log.type === 'OUT' ? 'Stok Keluar' : 
                                 log.type === 'RESERVE' ? 'Booking Online' :
                                 log.type === 'FULFILL' ? 'Kirim Online' :
                                 'Penyesuaian'}
                                <span className={`ml-2 ${log.type === 'IN' ? 'text-green-600' : log.type === 'OUT' ? 'text-red-600' : 'text-blue-600'}`}>
                                  {['OUT', 'FULFILL'].includes(log.type) ? '-' : '+'}{log.quantity} {viewingItem.unit}
                                </span>
                              </p>
                              <span className="text-[10px] font-mono text-gray-400">{new Date(log.date).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <p className="text-xs text-gray-500 truncate">{log.note || 'Tidak ada catatan'}</p>
                              {log.source && (
                                <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter ${
                                  log.source === 'ONLINE' ? 'bg-blue-100 text-blue-600' : 
                                  log.source === 'OFFLINE' ? 'bg-amber-100 text-amber-600' : 
                                  'bg-gray-100 text-gray-400'
                                }`}>
                                  {log.source}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-40 py-12">
                        <History className="w-12 h-12 mb-3" />
                        <p className="text-sm font-bold">Belum ada riwayat</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Harga Satuan</p>
                      <p className="text-lg font-black text-gray-900">{formatCurrency(viewingItem.price)}</p>
                      {getUnitMultiplier(viewingItem.unit) > 1 && (
                        <p className="text-[10px] text-emerald-600 font-bold mt-1">
                          Total per {viewingItem.unit}: {formatCurrency(viewingItem.price * getUnitMultiplier(viewingItem.unit))}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Nilai Barang</p>
                      <p className="text-2xl font-black text-blue-600">{formatCurrency(viewingItem.stock * viewingItem.price)}</p>
                    </div>
                    <button 
                      onClick={() => setViewingItem(null)}
                      className="px-8 py-3 bg-gray-900 text-white rounded-2xl text-sm font-bold hover:bg-gray-800 transition-all active:scale-95"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Quick Sale / POS Modal */}
      <AnimatePresence>
        {isQuickSaleOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsQuickSaleOpen(false);
                setCart([]);
              }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="relative w-full max-w-4xl bg-white rounded-[40px] shadow-2xl overflow-hidden flex flex-col md:flex-row h-[85vh]"
            >
              {/* Left: Product Selection */}
              <div className="flex-1 p-8 flex flex-col overflow-hidden border-r border-gray-100">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="bg-emerald-100 p-2.5 rounded-2xl">
                      <ShoppingCart className="w-5 h-5 text-emerald-600" />
                    </div>
                    <h2 className="font-black text-gray-900 text-xl">Kasir Cepat</h2>
                  </div>
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
                    <input 
                      type="text" 
                      placeholder="Cari barang..."
                      className="w-full pl-9 pr-4 py-2 bg-gray-50 border-none rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {filteredItems.map(item => (
                    <button 
                      key={item.id}
                      onClick={() => {
                        const existing = cart.find(c => c.itemId === item.id);
                        if (existing) {
                          setCart(cart.map(c => c.itemId === item.id ? { ...c, quantity: c.quantity + 1 } : c));
                        } else {
                          setCart([...cart, { itemId: item.id, quantity: 1 }]);
                        }
                      }}
                      className="p-4 bg-gray-50 hover:bg-emerald-50 border border-gray-100 hover:border-emerald-200 rounded-[32px] transition-all text-left group flex flex-col"
                    >
                      <div className="w-full aspect-square rounded-2xl bg-white mb-3 overflow-hidden border border-gray-100 flex items-center justify-center">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-6 h-6 text-gray-200" />
                        )}
                      </div>
                      <p className="text-xs font-bold text-gray-900 truncate mb-1">
                        {item.name} {item.variant && <span className="text-[9px] font-bold text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded ml-1">{item.variant}</span>}
                      </p>
                      <p className="text-[10px] font-black text-emerald-600">{formatCurrency(item.price)}</p>
                      <div className="mt-auto pt-2 flex items-center justify-between">
                        <span className="text-[9px] font-mono text-gray-400">Stok: {item.stock - item.reserved}</span>
                        <Plus className="w-3 h-3 text-gray-300 group-hover:text-emerald-500" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: Cart & Checkout */}
              <div className="w-full md:w-80 bg-gray-50 p-8 flex flex-col">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="font-black text-gray-900">Keranjang</h3>
                  <button onClick={() => setCart([])} className="text-[10px] font-black text-gray-400 uppercase hover:text-rose-600 transition-colors">Kosongkan</button>
                </div>

                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">
                  {cart.map(c => {
                    const item = items.find(i => i.id === c.itemId);
                    if (!item) return null;
                    return (
                      <div key={c.itemId} className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-gray-100 shadow-sm">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-gray-900 truncate">
                            {item.name} {item.variant && <span className="text-[8px] font-bold text-blue-400 ml-1">{item.variant}</span>}
                          </p>
                          <p className="text-[10px] text-gray-400">{formatCurrency(item.price)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => {
                              if (c.quantity > 1) {
                                setCart(cart.map(cartItem => cartItem.itemId === c.itemId ? { ...cartItem, quantity: cartItem.quantity - 1 } : cartItem));
                              } else {
                                setCart(cart.filter(cartItem => cartItem.itemId !== c.itemId));
                              }
                            }}
                            className="p-1 hover:bg-gray-100 rounded-lg text-gray-400"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-black w-4 text-center">{c.quantity}</span>
                          <button 
                            onClick={() => setCart(cart.map(cartItem => cartItem.itemId === c.itemId ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem))}
                            className="p-1 hover:bg-gray-100 rounded-lg text-gray-400"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {cart.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-gray-300 py-20">
                      <ShoppingCart className="w-10 h-10 mb-2 opacity-20" />
                      <p className="text-xs font-bold">Keranjang kosong</p>
                    </div>
                  )}
                </div>

                <div className="mt-8 pt-6 border-t border-gray-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total</span>
                    <span className="text-xl font-black text-gray-900">
                      {formatCurrency(cart.reduce((acc, c) => {
                        const item = items.find(i => i.id === c.itemId);
                        return acc + (item?.price || 0) * c.quantity;
                      }, 0))}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      disabled={cart.length === 0}
                      onClick={() => handleProcessCart('OFFLINE')}
                      className="flex flex-col items-center gap-1 p-3 bg-white hover:bg-amber-50 border border-gray-200 hover:border-amber-200 rounded-2xl transition-all disabled:opacity-50"
                    >
                      <Zap className="w-5 h-5 text-amber-500" />
                      <span className="text-[9px] font-black uppercase tracking-widest text-gray-600">Offline</span>
                    </button>
                    <button 
                      disabled={cart.length === 0}
                      onClick={() => handleProcessCart('ONLINE')}
                      className="flex flex-col items-center gap-1 p-3 bg-white hover:bg-blue-50 border border-gray-200 hover:border-blue-200 rounded-2xl transition-all disabled:opacity-50"
                    >
                      <ShoppingCart className="w-5 h-5 text-blue-500" />
                      <span className="text-[9px] font-black uppercase tracking-widest text-gray-600">Online</span>
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => {
                      setIsQuickSaleOpen(false);
                      setCart([]);
                    }}
                    className="w-full py-3 text-xs font-bold text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    Batal
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notifications */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {notifications.map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.9 }}
              className="pointer-events-auto bg-white border border-red-100 shadow-2xl rounded-2xl p-4 flex items-center gap-3 min-w-[300px]"
            >
              <div className="bg-red-100 p-2 rounded-xl">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-gray-900">{n.message}</p>
              </div>
              <button 
                onClick={() => setNotifications(prev => prev.filter(notif => notif.id !== n.id))}
                className="p-1 hover:bg-gray-100 rounded-full text-gray-400"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Confirmation Close Modal */}
      <AnimatePresence>
        {isConfirmCloseOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsConfirmCloseOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-[32px] shadow-2xl p-8 text-center"
            >
              <div className="bg-amber-100 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-8 h-8 text-amber-600" />
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-2">Perubahan Belum Disimpan</h3>
              <p className="text-sm text-gray-500 mb-8">Anda memiliki perubahan yang belum disimpan. Apakah Anda yakin ingin menutup tanpa menyimpan?</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setIsConfirmCloseOpen(false)}
                  className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                >
                  Batal
                </button>
                <button 
                  onClick={() => {
                    setIsConfirmCloseOpen(false);
                    setIsModalOpen(false);
                  }}
                  className="flex-1 py-3 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-100"
                >
                  Ya, Tutup
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarLink({ icon, label, active = false, onClick }: { icon: ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all ${
        active 
        ? 'bg-blue-50 text-blue-600' 
        : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function DetailItem({ label, value, isMono = false, className = "" }: { label: string, value: string | number, isMono?: boolean, className?: string }) {
  return (
    <div className={className}>
      <p className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-1">{label}</p>
      <p className={`text-gray-900 ${isMono ? 'font-mono' : ''}`}>{value}</p>
    </div>
  );
}

function StatCard({ icon, label, value, subValue, highlight = false, color = "blue" }: { icon: ReactNode, label: string, value: string | number, subValue: string, highlight?: boolean, color?: string }) {
  const colorMap: Record<string, string> = {
    blue: 'border-l-blue-500 bg-blue-50/10',
    emerald: 'border-l-emerald-500 bg-emerald-50/10',
    amber: 'border-l-amber-500 bg-amber-50/10',
    rose: 'border-l-rose-500 bg-rose-50/10',
  };

  return (
    <div className={`p-6 rounded-[32px] border border-gray-100 shadow-sm border-l-4 transition-all hover:shadow-md hover:-translate-y-1 bg-white ${colorMap[color] || colorMap.blue} ${highlight ? 'ring-2 ring-rose-500/20' : ''}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 bg-white rounded-2xl shadow-sm border border-gray-50">
          {icon}
        </div>
      </div>
      <div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">{label}</p>
        <h3 className="text-2xl font-black text-gray-900 tracking-tight">{value}</h3>
        <p className="text-[10px] font-medium text-gray-400 mt-1">{subValue}</p>
      </div>
    </div>
  );
}
