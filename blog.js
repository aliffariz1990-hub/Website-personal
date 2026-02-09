// Blog page JavaScript

let allArticles = [];

// Load all articles
async function loadArticles() {
    const grid = document.getElementById('articlesGrid');
    const noResults = document.getElementById('noResults');

    try {
        const response = await fetch('/api/articles');
        allArticles = await response.json();

        if (allArticles.length === 0) {
            grid.style.display = 'none';
            noResults.style.display = 'block';
            noResults.innerHTML = `
                <div style="font-size: 4rem; margin-bottom: 1rem;">📄</div>
                <h3>Belum ada artikel</h3>
                <p style="color: var(--gray);">Artikel akan segera tersedia</p>
            `;
            return;
        }

        displayArticles(allArticles);
    } catch (error) {
        console.error('Error loading articles:', error);
        grid.innerHTML = '<p class="text-center">Gagal memuat artikel. Silakan refresh halaman.</p>';
    }
}

// Display articles
function displayArticles(articles) {
    const grid = document.getElementById('articlesGrid');
    const noResults = document.getElementById('noResults');

    if (articles.length === 0) {
        grid.style.display = 'none';
        noResults.style.display = 'block';
        return;
    }

    grid.style.display = 'grid';
    noResults.style.display = 'none';

    grid.innerHTML = articles.map(article => `
        <div class="card">
            <img src="${article.image || '/images/placeholder-blog.jpg'}" 
                 alt="${article.title}" 
                 class="card-image"
                 onerror="this.src='/images/placeholder-blog.jpg'">
            <div class="card-body">
                <h3 class="card-title">${article.title}</h3>
                <p class="card-text">${article.excerpt || truncateText(article.content, 120)}</p>
                <div style="margin-top: auto;">
                    <p style="color: var(--gray); font-size: 0.9rem; margin-bottom: 1rem;">
                        👤 ${article.author || 'Admin'} • 📅 ${formatDate(article.created_at)}
                    </p>
                    <a href="/artikel.html?id=${article.id}" class="btn btn-success">Baca Selengkapnya</a>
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
        const filtered = allArticles.filter(article =>
            article.title.toLowerCase().includes(searchTerm) ||
            (article.excerpt && article.excerpt.toLowerCase().includes(searchTerm)) ||
            article.content.toLowerCase().includes(searchTerm)
        );
        displayArticles(filtered);
    });
}

// Utility functions
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadArticles();
});
