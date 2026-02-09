// Products page JavaScript

let allProducts = [];

// Load all products
async function loadProducts() {
    const grid = document.getElementById('productsGrid');
    const noResults = document.getElementById('noResults');

    try {
        const response = await fetch('/api/products');
        allProducts = await response.json();

        if (allProducts.length === 0) {
            grid.style.display = 'none';
            noResults.style.display = 'block';
            noResults.innerHTML = `
                <div style="font-size: 4rem; margin-bottom: 1rem;">📦</div>
                <h3>Belum ada produk</h3>
                <p style="color: var(--gray);">Produk akan segera tersedia</p>
            `;
            return;
        }

        displayProducts(allProducts);
    } catch (error) {
        console.error('Error loading products:', error);
        grid.innerHTML = '<p class="text-center">Gagal memuat produk. Silakan refresh halaman.</p>';
    }
}

// Display products
function displayProducts(products) {
    const grid = document.getElementById('productsGrid');
    const noResults = document.getElementById('noResults');

    if (products.length === 0) {
        grid.style.display = 'none';
        noResults.style.display = 'block';
        return;
    }

    grid.style.display = 'grid';
    noResults.style.display = 'none';

    grid.innerHTML = products.map(product => `
        <div class="card product-card">
            <img src="${product.image || '/images/placeholder-product.jpg'}" 
                 alt="${product.name}" 
                 class="card-image"
                 onerror="this.src='/images/placeholder-product.jpg'">
            <div class="card-body">
                <h3 class="card-title">${product.name}</h3>
                <p class="card-text">${product.description || 'Produk pertanian berkualitas tinggi'}</p>
            </div>
            <div class="card-footer">
                <div style="width: 100%;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                        <span class="product-price">Rp ${formatPrice(product.price)}</span>
                        <span>/kg</span>
                    </div>
                    <span class="product-stock ${getStockClass(product.stock)}">
                        ${getStockText(product.stock)}
                    </span>
                </div>
            </div>
        </div>
    `).join('');
}

// Search functionality
const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = allProducts.filter(product =>
            product.name.toLowerCase().includes(searchTerm) ||
            (product.description && product.description.toLowerCase().includes(searchTerm))
        );
        displayProducts(filtered);
    });
}

// Sort functionality
const sortSelect = document.getElementById('sortSelect');
if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
        const sortValue = e.target.value;
        let sorted = [...allProducts];

        switch (sortValue) {
            case 'name-asc':
                sorted.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'name-desc':
                sorted.sort((a, b) => b.name.localeCompare(a.name));
                break;
            case 'price-asc':
                sorted.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                sorted.sort((a, b) => b.price - a.price);
                break;
            case 'latest':
            default:
                sorted.sort((a, b) => b.id - a.id);
                break;
        }

        allProducts = sorted;

        // Apply current search filter
        const searchTerm = searchInput.value.toLowerCase();
        if (searchTerm) {
            const filtered = sorted.filter(product =>
                product.name.toLowerCase().includes(searchTerm) ||
                (product.description && product.description.toLowerCase().includes(searchTerm))
            );
            displayProducts(filtered);
        } else {
            displayProducts(sorted);
        }
    });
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

function getStockText(stock) {
    if (stock === 0) return 'Stok Habis';
    if (stock < 50) return `Stok Terbatas: ${stock} kg`;
    return `Stok Tersedia: ${stock} kg`;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
});
