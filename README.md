# Kawung Mandiri - Platform Pertanian Modern

Website pertanian modern dengan fitur lengkap untuk manajemen produk hasil panen dan edukasi pertanian.

## Fitur

- 🌾 Landing page dengan hero section bertema pertanian
- 📦 Halaman produk dengan filter dan pencarian
- 📝 Blog dan artikel edukasi pertanian
- 📞 Halaman kontak dengan integrasi WhatsApp
- 👨‍💼 Dashboard admin dengan CRUD produk dan artikel
- 📸 Upload gambar hasil panen
- ✨ Animasi ringan dan smooth scrolling
- 📱 Responsive design untuk semua perangkat

## Teknologi

- **Backend**: Node.js, Express.js
- **Database**: SQLite
- **Frontend**: HTML5, CSS3, JavaScript
- **Upload**: Multer
- **Session**: Express-session

## Instalasi

1. Install dependencies:
```bash
npm install
```

2. Jalankan server:
```bash
npm start
```

3. Buka browser dan akses:
```
http://localhost:3000
```

## Admin Dashboard

- URL: `http://localhost:3000/admin/login.html`
- Username: `admin`
- Password: `admin123`

## Struktur Folder

```
├── server.js              # Express server
├── package.json           # Dependencies
├── public/
│   ├── index.html        # Landing page
│   ├── produk.html       # Products page
│   ├── blog.html         # Blog listing
│   ├── artikel.html      # Article detail
│   ├── kontak.html       # Contact page
│   ├── css/
│   │   └── style.css     # Main stylesheet
│   ├── js/
│   │   ├── main.js       # Main JavaScript
│   │   ├── products.js   # Products page script
│   │   ├── blog.js       # Blog page script
│   │   └── contact.js    # Contact form script
│   ├── admin/
│   │   ├── login.html    # Admin login
│   │   ├── dashboard.html # Admin dashboard
│   │   ├── css/
│   │   │   └── admin.css  # Admin styles
│   │   └── js/
│   │       └── admin.js   # Admin scripts
│   └── uploads/          # Uploaded images
└── agriculture.db        # SQLite database
```

## Desain UI

- Warna utama: Hijau alami (#2d7a3e)
- Font: Poppins & Inter
- Card minimalis dengan shadow halus
- Navbar sticky
- Footer informatif
- WhatsApp floating button

## Lisensi

© 2024 Kawung Mandiri. All rights reserved.
