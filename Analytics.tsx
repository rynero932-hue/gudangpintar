import { useMemo } from 'react';
import { TrendingUp, DollarSign, Package, Clock } from 'lucide-react';
import { Product, Sale, Settings } from '../types';
import { formatCurrency, formatShortDate } from '../utils/dataUtils';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';

interface AnalyticsProps {
  products: Product[];
  sales: Sale[];
  settings: Settings;
}

export default function Analytics({ products, sales, settings }: AnalyticsProps) {
  const analytics = useMemo(() => {
    // Total revenue and profit
    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    const totalProfit = sales.reduce((sum, s) => sum + s.profit, 0);
    
    // Category analysis
    const categoryData = new Map<string, { revenue: number; quantity: number; profit: number }>();
    
    sales.forEach(sale => {
      sale.items.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        const category = product?.category || 'Lainnya';
        const existing = categoryData.get(category) || { revenue: 0, quantity: 0, profit: 0 };
        
        categoryData.set(category, {
          revenue: existing.revenue + (item.price * item.quantity),
          quantity: existing.quantity + item.quantity,
          profit: existing.profit + ((item.price - item.buyPrice) * item.quantity),
        });
      });
    });

    const categoryChartData = Array.from(categoryData.entries()).map(([name, data]) => ({
      name,
      value: data.revenue,
      profit: data.profit,
    }));

    // Payment method analysis
    const paymentData = new Map<string, number>();
    sales.forEach(sale => {
      const existing = paymentData.get(sale.paymentMethod) || 0;
      paymentData.set(sale.paymentMethod, existing + sale.total);
    });

    const paymentChartData = Array.from(paymentData.entries()).map(([name, value]) => ({
      name: name.toUpperCase(),
      value,
    }));

    // Sales by hour
    const hourlyData = new Array(24).fill(0).map((_, hour) => ({
      hour: `${hour}:00`,
      sales: 0,
      revenue: 0,
    }));

    sales.forEach(sale => {
      const hour = new Date(sale.createdAt).getHours();
      hourlyData[hour].sales += 1;
      hourlyData[hour].revenue += sale.total;
    });

    const peakHours = hourlyData
      .filter(h => h.sales > 0)
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);

    // Top profitable products
    const productProfits = new Map<string, { name: string; profit: number; quantity: number }>();
    
    sales.forEach(sale => {
      sale.items.forEach(item => {
        const existing = productProfits.get(item.productId) || { name: item.productName, profit: 0, quantity: 0 };
        productProfits.set(item.productId, {
          name: item.productName,
          profit: existing.profit + ((item.price - item.buyPrice) * item.quantity),
          quantity: existing.quantity + item.quantity,
        });
      });
    });

    const topProfitable = Array.from(productProfits.values())
      .sort((a, b) => b.profit - a.profit)
      .slice(0, 10);

    // Inventory turnover
    const turnoverData = products.map(product => {
      const sold = sales.reduce((sum, sale) => {
        const item = sale.items.find(i => i.productId === product.id);
        return sum + (item?.quantity || 0);
      }, 0);
      
      const turnoverRatio = product.stock > 0 ? sold / product.stock : 0;
      
      return {
        name: product.name,
        turnover: turnoverRatio,
        sold,
        stock: product.stock,
      };
    }).sort((a, b) => b.turnover - a.turnover).slice(0, 10);

    return {
      totalRevenue,
      totalProfit,
      profitMargin: totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0,
      categoryChartData,
      paymentChartData,
      peakHours,
      topProfitable,
      turnoverData,
      averageTransaction: sales.length > 0 ? totalRevenue / sales.length : 0,
      totalTransactions: sales.length,
    };
  }, [products, sales]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Analitik & Laporan</h2>
        <p className="text-gray-600 mt-1">Wawasan mendalam tentang performa toko Anda</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <p className="text-blue-100">Total Pendapatan</p>
            <DollarSign className="w-5 h-5 text-blue-100" />
          </div>
          <p className="text-3xl font-bold">{formatCurrency(analytics.totalRevenue, settings.currency)}</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <p className="text-green-100">Total Profit</p>
            <TrendingUp className="w-5 h-5 text-green-100" />
          </div>
          <p className="text-3xl font-bold">{formatCurrency(analytics.totalProfit, settings.currency)}</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <p className="text-purple-100">Margin Profit</p>
            <TrendingUp className="w-5 h-5 text-purple-100" />
          </div>
          <p className="text-3xl font-bold">{analytics.profitMargin.toFixed(1)}%</p>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-amber-600 text-white rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <p className="text-amber-100">Rata-rata Transaksi</p>
            <Package className="w-5 h-5 text-amber-100" />
          </div>
          <p className="text-3xl font-bold">{formatCurrency(analytics.averageTransaction, settings.currency)}</p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Revenue */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Pendapatan per Kategori</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analytics.categoryChartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {analytics.categoryChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => formatCurrency(value, settings.currency)} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Methods */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Metode Pembayaran</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.paymentChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip formatter={(value: number) => formatCurrency(value, settings.currency)} />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Peak Hours */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Jam Puncak Penjualan</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {analytics.peakHours.map((hour, index) => (
            <div key={hour.hour} className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-blue-600" />
                <p className="font-semibold text-gray-900">{hour.hour}</p>
              </div>
              <p className="text-sm text-gray-600">{hour.sales} transaksi</p>
              <p className="text-sm font-medium text-blue-600">{formatCurrency(hour.revenue, settings.currency)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Top Profitable Products */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Produk Paling Menguntungkan</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">#</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Produk</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Terjual</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {analytics.topProfitable.map((product, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900">{index + 1}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{product.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{product.quantity} unit</td>
                  <td className="px-4 py-3 text-sm font-semibold text-green-600">
                    {formatCurrency(product.profit, settings.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inventory Turnover */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Rasio Perputaran Stok (Turnover)</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={analytics.turnoverData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis type="number" stroke="#6b7280" fontSize={12} />
            <YAxis dataKey="name" type="category" stroke="#6b7280" fontSize={12} width={150} />
            <Tooltip />
            <Legend />
            <Bar dataKey="turnover" fill="#10b981" name="Rasio Turnover" />
          </BarChart>
        </ResponsiveContainer>
        <p className="text-sm text-gray-500 mt-2">
          * Rasio tinggi = produk cepat laku. Rasio rendah = stok menumpuk.
        </p>
      </div>
    </div>
  );
}
