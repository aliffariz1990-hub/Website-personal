// Main JavaScript for Kawung Mandiri Website

// Navbar scroll effect
const navbar = document.querySelector('.navbar');
const navbarToggle = document.getElementById('navbarToggle');
const navbarMenu = document.getElementById('navbarMenu');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile menu toggle
if (navbarToggle) {
    navbarToggle.addEventListener('click', () => {
        navbarMenu.classList.toggle('active');
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!navbar.contains(e.target)) {
            navbarMenu.classList.remove('active');
        }
    });
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all cards and sections
document.querySelectorAll('.card, .section').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// Load featured products on homepage
async function loadFeaturedProducts() {
    const container = document.getElementById('featuredProducts');
    if (!container) return;

    try {
        const response = await fetch('/api/products');
        const products = await response.json();

        if (products.length === 0) {
            container.innerHTML = '<p class="text-center">Belum ada produk tersedia</p>';
            return;
        }

        // Display only first 3 products
        const featured = products.slice(0, 3);
        container.innerHTML = featured.map(product => `
            <div class="card product-card">
                <img src="${product.image || '/images/placeholder-product.jpg'}" 
                     alt="${product.name}" 
                     class="card-image"
                     onerror="this.src='/images/placeholder-product.jpg'">
                <div class="card-body">
                    <h3 class="card-title">${product.name}</h3>
                    <p class="card-text">${product.description || ''}</p>
                </div>
                <div class="card-footer">
                    <span class="product-price">Rp ${formatPrice(product.price)}</span>
                    <span class="product-stock ${getStockClass(product.stock)}">
                        Stok: ${product.stock} kg
                    </span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading products:', error);
        container.innerHTML = '<p class="text-center">Gagal memuat produk</p>';
    }
}

// Load latest articles on homepage
async function loadLatestArticles() {
    const container = document.getElementById('latestArticles');
    if (!container) return;

    try {
        const response = await fetch('/api/articles');
        const articles = await response.json();

        if (articles.length === 0) {
            container.innerHTML = '<p class="text-center">Belum ada artikel tersedia</p>';
            return;
        }

        // Display only first 3 articles
        const latest = articles.slice(0, 3);
        container.innerHTML = latest.map(article => `
            <div class="card">
                <img src="${article.image || '/images/placeholder-blog.jpg'}" 
                     alt="${article.title}" 
                     class="card-image"
                     onerror="this.src='/images/placeholder-blog.jpg'">
                <div class="card-body">
                    <h3 class="card-title">${article.title}</h3>
                    <p class="card-text">${article.excerpt || truncateText(article.content, 100)}</p>
                    <a href="/artikel.html?id=${article.id}" class="btn btn-success" style="margin-top: auto;">Baca Selengkapnya</a>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading articles:', error);
        container.innerHTML = '<p class="text-center">Gagal memuat artikel</p>';
    }
}

// Utility functions
function formatPrice(price) {
    return new Intl.NumberFormat('id-ID').format(price);
}

function getStockClass(stock) {
    if (stock === 0) return 'stock-out';
    if (stock < 50) return 'stock-low';
    return 'stock-available';
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadFeaturedProducts();
    loadLatestArticles();
});
