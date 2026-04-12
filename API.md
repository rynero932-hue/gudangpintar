# GudangPintar API Specification (Future Integration)

Dokumentasi ini menjelaskan struktur API yang bisa diimplementasikan untuk menggantikan LocalStorage dengan backend server.

## Base URL
```
Production: https://api.gudangpintar.com/v1
Development: http://localhost:8000/api/v1
```

## Authentication
```
Authorization: Bearer {token}
```

---

## Products API

### GET /products
Mendapatkan semua produk

**Query Parameters:**
- `page` (number) - Halaman (default: 1)
- `limit` (number) - Items per page (default: 50)
- `search` (string) - Cari berdasarkan nama/SKU
- `category` (string) - Filter berdasarkan kategori
- `low_stock` (boolean) - Filter stok menipis

**Response:**
```json
{
  "success": true,
  "data": {
    "products": [...],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 150,
      "totalPages": 3
    }
  }
}
```

### GET /products/:id
Mendapatkan detail produk

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "prod_123",
    "name": "Beras Premium 5kg",
    "category": "Sembako",
    "stock": 50,
    "unit": "pcs",
    "buyPrice": 65000,
    "sellPrice": 75000,
    "sku": "SEM-BER-001",
    "supplier": "PT Pangan Jaya",
    "minStock": 10,
    "barcode": "8991234567890",
    "location": "Rak A-1",
    "description": "Beras kualitas premium",
    "image": "https://cdn.example.com/image.jpg",
    "createdAt": "2024-04-01T10:00:00Z",
    "updatedAt": "2024-04-08T12:00:00Z"
  }
}
```

### POST /products
Menambah produk baru

**Request Body:**
```json
{
  "name": "Minyak Goreng 2L",
  "category": "Sembako",
  "stock": 30,
  "unit": "botol",
  "buyPrice": 28000,
  "sellPrice": 32000,
  "sku": "SEM-MYK-002",
  "supplier": "CV Berkah",
  "minStock": 15,
  "barcode": "8991234567891",
  "location": "Rak B-2",
  "description": "Minyak goreng kemasan 2 liter"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Produk berhasil ditambahkan",
  "data": { ... }
}
```

### PUT /products/:id
Update produk

**Request Body:** (sama dengan POST)

**Response:**
```json
{
  "success": true,
  "message": "Produk berhasil diupdate",
  "data": { ... }
}
```

### DELETE /products/:id
Hapus produk

**Response:**
```json
{
  "success": true,
  "message": "Produk berhasil dihapus"
}
```

### PATCH /products/:id/stock
Update stok produk

**Request Body:**
```json
{
  "quantity": 10,
  "type": "add" // atau "subtract"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Stok berhasil diupdate",
  "data": {
    "id": "prod_123",
    "stock": 60,
    "previousStock": 50
  }
}
```

---

## Sales API

### GET /sales
Mendapatkan semua transaksi penjualan

**Query Parameters:**
- `page` (number)
- `limit` (number)
- `startDate` (ISO date)
- `endDate` (ISO date)
- `paymentMethod` (string)
- `type` (offline/online)

**Response:**
```json
{
  "success": true,
  "data": {
    "sales": [...],
    "pagination": { ... },
    "summary": {
      "totalRevenue": 5000000,
      "totalProfit": 1250000,
      "totalTransactions": 150
    }
  }
}
```

### GET /sales/:id
Detail transaksi

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "sale_123",
    "items": [
      {
        "productId": "prod_123",
        "productName": "Beras Premium 5kg",
        "quantity": 2,
        "price": 75000,
        "buyPrice": 65000
      }
    ],
    "total": 150000,
    "profit": 20000,
    "paymentMethod": "cash",
    "customerName": "Budi Santoso",
    "notes": "",
    "type": "offline",
    "createdAt": "2024-04-08T14:30:00Z"
  }
}
```

### POST /sales
Buat transaksi baru

**Request Body:**
```json
{
  "items": [
    {
      "productId": "prod_123",
      "quantity": 2
    }
  ],
  "paymentMethod": "cash",
  "customerName": "Budi Santoso",
  "type": "offline",
  "notes": ""
}
```

**Response:**
```json
{
  "success": true,
  "message": "Transaksi berhasil dibuat",
  "data": { ... }
}
```

---

## Analytics API

### GET /analytics/dashboard
Statistik dashboard

**Query Parameters:**
- `period` (today/week/month/year)

**Response:**
```json
{
  "success": true,
  "data": {
    "totalProducts": 150,
    "totalStock": 5000,
    "totalValue": 50000000,
    "lowStockCount": 5,
    "revenue": {
      "today": 500000,
      "week": 3500000,
      "month": 15000000
    },
    "profit": {
      "today": 125000,
      "week": 875000,
      "month": 3750000
    },
    "salesCount": {
      "today": 20,
      "week": 140,
      "month": 600
    }
  }
}
```

### GET /analytics/top-products
Produk terlaris

**Query Parameters:**
- `period` (week/month/year)
- `limit` (default: 10)
- `sortBy` (revenue/quantity/profit)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "productId": "prod_123",
      "productName": "Beras Premium 5kg",
      "quantity": 150,
      "revenue": 11250000,
      "profit": 1500000
    }
  ]
}
```

### GET /analytics/category-analysis
Analisis per kategori

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "category": "Sembako",
      "revenue": 25000000,
      "profit": 5000000,
      "quantity": 500
    }
  ]
}
```

### GET /analytics/sales-trend
Trend penjualan

**Query Parameters:**
- `period` (week/month/year)
- `groupBy` (hour/day/week/month)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "date": "2024-04-01",
      "revenue": 2500000,
      "profit": 625000,
      "transactions": 45
    }
  ]
}
```

---

## Settings API

### GET /settings
Mendapatkan pengaturan

**Response:**
```json
{
  "success": true,
  "data": {
    "storeName": "GudangPintar",
    "businessAddress": "Jl. Contoh No. 123",
    "businessPhone": "0812-3456-7890",
    "currency": "Rp",
    "language": "id",
    "lowStockThreshold": 10,
    "notifications": true,
    "taxRate": 11,
    "receiptFooter": "Terima kasih"
  }
}
```

### PUT /settings
Update pengaturan

**Request Body:** (sama dengan response GET)

**Response:**
```json
{
  "success": true,
  "message": "Pengaturan berhasil diupdate",
  "data": { ... }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Data tidak valid",
    "details": {
      "name": "Nama produk wajib diisi",
      "price": "Harga harus lebih besar dari 0"
    }
  }
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Token tidak valid atau sudah kadaluarsa"
  }
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Produk tidak ditemukan"
  }
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Terjadi kesalahan pada server"
  }
}
```

---

## Rate Limiting

- **Limit:** 100 requests per minute per IP
- **Header Response:**
  ```
  X-RateLimit-Limit: 100
  X-RateLimit-Remaining: 95
  X-RateLimit-Reset: 1617235200
  ```

## Webhooks (Optional)

### Low Stock Alert
```json
{
  "event": "product.low_stock",
  "data": {
    "productId": "prod_123",
    "productName": "Beras Premium 5kg",
    "currentStock": 5,
    "minStock": 10
  },
  "timestamp": "2024-04-08T10:00:00Z"
}
```

### Daily Report
```json
{
  "event": "report.daily",
  "data": {
    "date": "2024-04-08",
    "revenue": 2500000,
    "profit": 625000,
    "transactions": 45
  },
  "timestamp": "2024-04-08T23:59:59Z"
}
```

---

## Tech Stack Recommendation

**Backend:**
- Node.js + Express / FastAPI (Python) / Laravel (PHP)
- PostgreSQL / MySQL untuk database
- Redis untuk caching
- JWT untuk authentication

**Deployment:**
- Docker + Docker Compose
- Railway / Render / DigitalOcean
- CI/CD dengan GitHub Actions

**Security:**
- HTTPS only
- Rate limiting
- Input validation
- SQL injection prevention
- XSS protection
- CORS configuration
