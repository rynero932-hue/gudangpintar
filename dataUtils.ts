import { Product, Sale, Settings } from '../types';

export const formatCurrency = (amount: number, currency: string = 'Rp'): string => {
  return `${currency} ${amount.toLocaleString('id-ID')}`;
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatShortDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    month: 'short',
    day: 'numeric',
  });
};

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const generateSKU = (category: string, name: string): string => {
  const categoryCode = category.substring(0, 3).toUpperCase();
  const nameCode = name.substring(0, 3).toUpperCase();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${categoryCode}-${nameCode}-${random}`;
};

export const calculateProfit = (sellPrice: number, buyPrice: number, quantity: number): number => {
  return (sellPrice - buyPrice) * quantity;
};

export const calculateMargin = (sellPrice: number, buyPrice: number): number => {
  if (sellPrice === 0) return 0;
  return ((sellPrice - buyPrice) / sellPrice) * 100;
};

export const exportToCSV = (data: Product[], filename: string): void => {
  const headers = ['ID', 'Nama', 'Kategori', 'Stok', 'Unit', 'Harga Beli', 'Harga Jual', 'SKU', 'Supplier', 'Min Stok'];
  const rows = data.map(p => [
    p.id,
    p.name,
    p.category,
    p.stock,
    p.unit,
    p.buyPrice,
    p.sellPrice,
    p.sku,
    p.supplier || '',
    p.minStock || '',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const importFromCSV = (file: File, callback: (data: Product[]) => void): void => {
  const reader = new FileReader();
  
  reader.onload = (e) => {
    const text = e.target?.result as string;
    const lines = text.split('\n');
    const headers = lines[0].split(',');
    
    const products: Product[] = lines.slice(1)
      .filter(line => line.trim())
      .map(line => {
        const values = line.split(',');
        return {
          id: values[0] || generateId(),
          name: values[1],
          category: values[2],
          stock: parseInt(values[3]) || 0,
          unit: values[4],
          buyPrice: parseFloat(values[5]) || 0,
          sellPrice: parseFloat(values[6]) || 0,
          sku: values[7],
          supplier: values[8],
          minStock: parseInt(values[9]) || 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      });
    
    callback(products);
  };
  
  reader.readAsText(file);
};

export const exportBackup = (data: { products: Product[]; sales: Sale[]; settings: Settings }): void => {
  const backup = {
    ...data,
    exportDate: new Date().toISOString(),
    version: '1.0',
  };

  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `gudangpintar-backup-${new Date().toISOString().split('T')[0]}.json`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const importBackup = (file: File, callback: (data: any) => void): void => {
  const reader = new FileReader();
  
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target?.result as string);
      callback(data);
    } catch (error) {
      alert('File backup tidak valid!');
    }
  };
  
  reader.readAsText(file);
};

export const printReceipt = (sale: Sale, settings: Settings): void => {
  const printWindow = window.open('', '', 'width=300,height=600');
  if (!printWindow) return;

  const receiptHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Struk Pembayaran</title>
      <style>
        body {
          font-family: 'Courier New', monospace;
          font-size: 12px;
          margin: 0;
          padding: 10px;
          width: 280px;
        }
        .center { text-align: center; }
        .bold { font-weight: bold; }
        .line { border-top: 1px dashed #000; margin: 5px 0; }
        table { width: 100%; }
        .right { text-align: right; }
      </style>
    </head>
    <body>
      <div class="center bold">${settings.storeName}</div>
      <div class="center">${settings.businessAddress || ''}</div>
      <div class="center">${settings.businessPhone || ''}</div>
      <div class="line"></div>
      <div>${new Date(sale.createdAt).toLocaleString('id-ID')}</div>
      <div>Kasir: Admin</div>
      <div class="line"></div>
      <table>
        ${sale.items.map(item => `
          <tr>
            <td>${item.productName}</td>
            <td class="right">${formatCurrency(item.price, settings.currency)}</td>
          </tr>
          <tr>
            <td>${item.quantity} x ${formatCurrency(item.price, settings.currency)}</td>
            <td class="right">${formatCurrency(item.price * item.quantity, settings.currency)}</td>
          </tr>
        `).join('')}
      </table>
      <div class="line"></div>
      <table>
        <tr class="bold">
          <td>TOTAL</td>
          <td class="right">${formatCurrency(sale.total, settings.currency)}</td>
        </tr>
      </table>
      <div class="line"></div>
      <div class="center">Terima Kasih</div>
      <div class="center">${settings.receiptFooter || 'Selamat Berbelanja'}</div>
    </body>
    </html>
  `;

  printWindow.document.write(receiptHTML);
  printWindow.document.close();
  printWindow.print();
};

export const getStockStatus = (stock: number, minStock: number = 10): 'danger' | 'warning' | 'success' => {
  if (stock <= minStock * 0.5) return 'danger';
  if (stock <= minStock) return 'warning';
  return 'success';
};

export const getStockStatusColor = (status: 'danger' | 'warning' | 'success'): string => {
  switch (status) {
    case 'danger': return 'bg-red-100 text-red-700 border-red-300';
    case 'warning': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    case 'success': return 'bg-green-100 text-green-700 border-green-300';
  }
};
