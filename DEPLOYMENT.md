# 🚀 Panduan Deployment GudangPintar

Panduan lengkap untuk deploy GudangPintar ke berbagai platform hosting.

---

## 📋 Persiapan Sebelum Deploy

### 1. Build Aplikasi
```bash
npm run build
```

Build akan menghasilkan folder `dist/` yang berisi file-file production-ready.

### 2. Test Build Lokal
```bash
npm run preview
```

Buka `http://localhost:4173` untuk test build sebelum deploy.

---

## 🌐 Deploy ke Vercel (Recommended)

### Via GitHub (Automatic Deploy)

1. **Push ke GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/username/gudangpintar.git
   git push -u origin main
   ```

2. **Import ke Vercel**
   - Buka [vercel.com](https://vercel.com)
   - Klik "New Project"
   - Import repository GitHub Anda
   - Vercel akan auto-detect Vite configuration
   - Klik "Deploy"

3. **Auto Deploy**
   - Setiap push ke `main` akan auto-deploy
   - Preview deployment untuk setiap Pull Request

### Via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Deploy ke production
vercel --prod
```

### Environment Variables (Opsional)
Jika menggunakan API backend, tambahkan di Vercel dashboard:
- `VITE_API_URL`
- `VITE_API_KEY`

---

## 🎯 Deploy ke Netlify

### Via Netlify Drop

1. Build aplikasi: `npm run build`
2. Buka [app.netlify.com/drop](https://app.netlify.com/drop)
3. Drag & drop folder `dist/`
4. Selesai! 🎉

### Via GitHub

1. **Push ke GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/username/gudangpintar.git
   git push -u origin main
   ```

2. **Connect di Netlify**
   - Login ke [netlify.com](https://netlify.com)
   - Klik "New site from Git"
   - Pilih GitHub repository
   - Build settings:
     - Build command: `npm run build`
     - Publish directory: `dist`
   - Klik "Deploy site"

### Via Netlify CLI

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy

# Deploy to production
netlify deploy --prod
```

---

## 🔷 Deploy ke GitHub Pages

1. **Install gh-pages**
   ```bash
   npm install --save-dev gh-pages
   ```

2. **Update vite.config.ts**
   ```typescript
   export default defineConfig({
     base: '/gudangpintar/', // Ganti dengan nama repo Anda
     // ... config lainnya
   })
   ```

3. **Update package.json**
   ```json
   {
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d dist"
     }
   }
   ```

4. **Deploy**
   ```bash
   npm run deploy
   ```

5. **Aktifkan GitHub Pages**
   - Buka repository settings
   - Scroll ke "Pages"
   - Source: pilih `gh-pages` branch
   - Save

Site akan tersedia di: `https://username.github.io/gudangpintar/`

---

## 🐳 Deploy dengan Docker

### 1. Build Docker Image

```bash
docker build -t gudangpintar .
```

### 2. Run Container

```bash
docker run -p 8080:80 gudangpintar
```

Akses di `http://localhost:8080`

### 3. Docker Compose

Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  web:
    build: .
    ports:
      - "8080:80"
    restart: unless-stopped
```

Run:
```bash
docker-compose up -d
```

---

## 🖥️ Deploy ke VPS (Ubuntu/Debian)

### 1. Setup Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Nginx
sudo apt install nginx -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 (Process Manager)
sudo npm install -g pm2
```

### 2. Upload & Build

```bash
# Clone repository
git clone https://github.com/username/gudangpintar.git
cd gudangpintar

# Install dependencies
npm install

# Build
npm run build
```

### 3. Configure Nginx

Create `/etc/nginx/sites-available/gudangpintar`:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/gudangpintar/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /assets {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/gudangpintar /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 4. SSL dengan Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your-domain.com
```

---

## 🏢 Deploy ke cPanel/Shared Hosting

### 1. Build Aplikasi

```bash
npm run build
```

### 2. Upload Files

- Login ke cPanel
- Buka "File Manager"
- Navigate ke `public_html/`
- Upload semua isi folder `dist/`
- Extract jika di-zip

### 3. Setup .htaccess

Create `.htaccess` di `public_html/`:
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

### 4. Set Permissions

```bash
chmod 755 public_html
chmod 644 public_html/.htaccess
```

---

## ☁️ Deploy ke Railway

1. **Install Railway CLI**
   ```bash
   npm i -g @railway/cli
   ```

2. **Login**
   ```bash
   railway login
   ```

3. **Init & Deploy**
   ```bash
   railway init
   railway up
   ```

4. **Add Domain**
   ```bash
   railway domain
   ```

---

## 🔧 Deploy ke Render

### Via GitHub

1. **Push ke GitHub**
2. **Connect di Render**
   - Buka [render.com](https://render.com)
   - Klik "New Static Site"
   - Connect GitHub repository
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Deploy!

### Via Render CLI

```bash
# Install
npm i -g @render/cli

# Deploy
render deploy
```

---

## 🌍 Deploy ke Cloudflare Pages

### Via CLI

```bash
# Install Wrangler
npm install -g wrangler

# Login
wrangler login

# Deploy
wrangler pages publish dist --project-name=gudangpintar
```

### Via Dashboard

1. Login ke [Cloudflare Pages](https://pages.cloudflare.com)
2. Klik "Create a project"
3. Connect GitHub
4. Build settings:
   - Build command: `npm run build`
   - Build output: `dist`
5. Deploy!

---

## ✅ Post-Deployment Checklist

- [ ] Test semua fitur di production
- [ ] Check responsive design di mobile
- [ ] Verify data persistence (localStorage)
- [ ] Test backup & restore functionality
- [ ] Check print receipt functionality
- [ ] Verify all routes/pages accessible
- [ ] Test performance (Lighthouse)
- [ ] Setup monitoring (optional)
- [ ] Configure custom domain (if any)
- [ ] Setup SSL certificate
- [ ] Test on different browsers
- [ ] Share dengan team/client

---

## 🐛 Troubleshooting

### Build Error: Module not found

```bash
# Clear cache
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Page refresh returns 404

Pastikan server configuration sudah benar untuk SPA routing.

**Nginx:**
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

**Apache (.htaccess):**
```apache
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

### LocalStorage not working

- Check browser settings (cookies enabled)
- Verify HTTPS connection
- Check browser console for errors
- Test in incognito mode

### Performance Issues

```bash
# Optimize build
npm run build -- --minify
```

Check assets size:
- Images should be optimized
- Enable gzip/brotli compression
- Use CDN for static assets

---

## 📊 Monitoring (Optional)

### Google Analytics

Add to `index.html`:
```html
<!-- Global site tag (gtag.js) - Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### Sentry Error Tracking

```bash
npm install @sentry/react
```

Add to `src/main.tsx`:
```typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: "production",
});
```

---

## 🎉 Selamat!

Aplikasi GudangPintar Anda sudah live! 🚀

Jangan lupa untuk:
- Monitor traffic dan usage
- Collect feedback dari users
- Regular backup data
- Update dependencies secara berkala

**Need help?** Open an issue di GitHub atau email: support@gudangpintar.com
