const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Database setup
const db = new sqlite3.Database('./agriculture.db', (err) => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize database tables
function initializeDatabase() {
    db.serialize(() => {
        // Products table
        db.run(`CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            price INTEGER NOT NULL,
            stock INTEGER NOT NULL,
            image TEXT,
            description TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Articles table
        db.run(`CREATE TABLE IF NOT EXISTS articles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            excerpt TEXT,
            image TEXT,
            author TEXT DEFAULT 'Admin',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Contact messages table
        db.run(`CREATE TABLE IF NOT EXISTS contacts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT,
            message TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Insert sample data if tables are empty
        db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
            if (row.count === 0) {
                insertSampleData();
            }
        });
    });
}

// Insert sample data
function insertSampleData() {
    const sampleProducts = [
        { name: 'Padi Organik', price: 15000, stock: 500, description: 'Beras organik berkualitas tinggi dari petani lokal' },
        { name: 'Jagung Manis', price: 8000, stock: 300, description: 'Jagung manis segar hasil panen terbaik' },
        { name: 'Tomat Segar', price: 12000, stock: 200, description: 'Tomat segar pilihan untuk kebutuhan dapur Anda' },
        { name: 'Cabai Merah', price: 45000, stock: 150, description: 'Cabai merah berkualitas dengan rasa pedas sempurna' },
        { name: 'Sawi Hijau', price: 6000, stock: 180, description: 'Sayuran sawi hijau segar dan bergizi' },
        { name: 'Bawang Merah', price: 35000, stock: 250, description: 'Bawang merah pilihan untuk bumbu masakan' }
    ];

    const sampleArticles = [
        {
            title: 'Teknik Penanaman Padi Modern',
            excerpt: 'Pelajari teknik penanaman padi modern yang meningkatkan produktivitas hingga 30%',
            content: 'Pertanian padi modern menggunakan berbagai teknik inovatif untuk meningkatkan hasil panen. Metode SRI (System of Rice Intensification) telah terbukti meningkatkan produktivitas hingga 30%. Teknik ini meliputi penanaman bibit muda, pengaturan jarak tanam yang tepat, dan pengelolaan air yang efisien. Petani juga dapat menggunakan pupuk organik untuk meningkatkan kualitas tanah dan hasil panen yang lebih sehat.'
        },
        {
            title: 'Cara Budidaya Sayuran Organik',
            excerpt: 'Panduan lengkap budidaya sayuran organik di lahan terbatas',
            content: 'Budidaya sayuran organik tidak memerlukan lahan yang luas. Anda dapat memulai dengan pot atau polybag di halaman rumah. Kunci sukses budidaya organik adalah penggunaan kompos berkualitas, rotasi tanaman, dan pengendalian hama alami. Hindari penggunaan pestisida kimia dan gunakan pestisida nabati seperti bawang putih dan cabai untuk mengendalikan hama.'
        },
        {
            title: 'Manfaat Pertanian Berkelanjutan',
            excerpt: 'Mengapa pertanian berkelanjutan penting untuk masa depan',
            content: 'Pertanian berkelanjutan adalah praktik pertanian yang mempertimbangkan dampak lingkungan jangka panjang. Metode ini fokus pada penggunaan sumber daya yang efisien, menjaga kesuburan tanah, dan mengurangi penggunaan bahan kimia berbahaya. Dengan pertanian berkelanjutan, kita dapat memastikan ketahanan pangan untuk generasi mendatang sambil menjaga kelestarian lingkungan.'
        }
    ];

    sampleProducts.forEach(product => {
        db.run('INSERT INTO products (name, price, stock, description) VALUES (?, ?, ?, ?)',
            [product.name, product.price, product.stock, product.description]);
    });

    sampleArticles.forEach(article => {
        db.run('INSERT INTO articles (title, excerpt, content) VALUES (?, ?, ?)',
            [article.title, article.excerpt, article.content]);
    });

    console.log('Sample data inserted');
}

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(session({
    secret: 'kawung-mandiri-secret-key-2024',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Multer configuration for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (extname && mimetype) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'));
        }
    }
});

// ============ API ROUTES ============

// Products API
app.get('/api/products', (req, res) => {
    db.all('SELECT * FROM products ORDER BY created_at DESC', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(rows);
        }
    });
});

app.get('/api/products/:id', (req, res) => {
    db.get('SELECT * FROM products WHERE id = ?', [req.params.id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else if (!row) {
            res.status(404).json({ error: 'Product not found' });
        } else {
            res.json(row);
        }
    });
});

app.post('/api/products', upload.single('image'), (req, res) => {
    if (!req.session.admin) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    const { name, price, stock, description } = req.body;
    const image = req.file ? '/uploads/' + req.file.filename : null;

    db.run('INSERT INTO products (name, price, stock, description, image) VALUES (?, ?, ?, ?, ?)',
        [name, price, stock, description, image],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json({ id: this.lastID, message: 'Product created successfully' });
            }
        }
    );
});

app.put('/api/products/:id', upload.single('image'), (req, res) => {
    if (!req.session.admin) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    const { name, price, stock, description } = req.body;
    let query = 'UPDATE products SET name = ?, price = ?, stock = ?, description = ?';
    let params = [name, price, stock, description];

    if (req.file) {
        query += ', image = ?';
        params.push('/uploads/' + req.file.filename);
    }

    query += ' WHERE id = ?';
    params.push(req.params.id);

    db.run(query, params, function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ message: 'Product updated successfully' });
        }
    });
});

app.delete('/api/products/:id', (req, res) => {
    if (!req.session.admin) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    db.run('DELETE FROM products WHERE id = ?', [req.params.id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ message: 'Product deleted successfully' });
        }
    });
});

// Articles API
app.get('/api/articles', (req, res) => {
    db.all('SELECT * FROM articles ORDER BY created_at DESC', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(rows);
        }
    });
});

app.get('/api/articles/:id', (req, res) => {
    db.get('SELECT * FROM articles WHERE id = ?', [req.params.id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else if (!row) {
            res.status(404).json({ error: 'Article not found' });
        } else {
            res.json(row);
        }
    });
});

app.post('/api/articles', upload.single('image'), (req, res) => {
    if (!req.session.admin) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    const { title, content, excerpt } = req.body;
    const image = req.file ? '/uploads/' + req.file.filename : null;

    db.run('INSERT INTO articles (title, content, excerpt, image) VALUES (?, ?, ?, ?)',
        [title, content, excerpt, image],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json({ id: this.lastID, message: 'Article created successfully' });
            }
        }
    );
});

app.put('/api/articles/:id', upload.single('image'), (req, res) => {
    if (!req.session.admin) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    const { title, content, excerpt } = req.body;
    let query = 'UPDATE articles SET title = ?, content = ?, excerpt = ?';
    let params = [title, content, excerpt];

    if (req.file) {
        query += ', image = ?';
        params.push('/uploads/' + req.file.filename);
    }

    query += ' WHERE id = ?';
    params.push(req.params.id);

    db.run(query, params, function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ message: 'Article updated successfully' });
        }
    });
});

app.delete('/api/articles/:id', (req, res) => {
    if (!req.session.admin) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    db.run('DELETE FROM articles WHERE id = ?', [req.params.id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ message: 'Article deleted successfully' });
        }
    });
});

// Contact API
app.post('/api/contact', (req, res) => {
    const { name, email, phone, message } = req.body;

    db.run('INSERT INTO contacts (name, email, phone, message) VALUES (?, ?, ?, ?)',
        [name, email, phone, message],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json({ message: 'Message sent successfully' });
            }
        }
    );
});

app.get('/api/contacts', (req, res) => {
    if (!req.session.admin) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    db.all('SELECT * FROM contacts ORDER BY created_at DESC', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(rows);
        }
    });
});

// Admin Authentication
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;

    // Simple authentication (in production, use proper password hashing)
    if (username === 'admin' && password === 'admin123') {
        req.session.admin = true;
        res.json({ success: true, message: 'Login successful' });
    } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
});

app.post('/api/admin/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logged out successfully' });
});

app.get('/api/admin/check', (req, res) => {
    res.json({ authenticated: !!req.session.admin });
});

// Start server
app.listen(PORT, () => {
    console.log(`🌾 Agriculture server running on http://localhost:${PORT}`);
    console.log(`📊 Admin credentials: username="admin", password="admin123"`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err);
        } else {
            console.log('Database connection closed');
        }
        process.exit(0);
    });
});
