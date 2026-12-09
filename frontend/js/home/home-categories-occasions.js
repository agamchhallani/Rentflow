/**
 * Home Module: 16 Curated Rental Categories & Featured Occasions
 */
document.addEventListener('DOMContentLoaded', () => {
    const catalog = window.RentiqueCatalog || window.RentFlowCatalog;
    if (!catalog) return;

    const categoriesContainer = document.getElementById('categories-grid-container');
    if (categoriesContainer && Array.isArray(catalog.categories)) {
        categoriesContainer.innerHTML = catalog.categories.map((cat) => `
            <a href="products.html?category=${encodeURIComponent(cat.id)}" class="category-tile" title="Rent ${cat.name} on Rentique" aria-label="Browse ${cat.name} rentals">
                <div class="tile-icon" aria-hidden="true">${cat.icon}</div>
                <div class="tile-name">${cat.name}</div>
                <div class="tile-count">${cat.subcategories.length} Subtypes</div>
            </a>
        `).join('');
    }

    const occasionsContainer = document.getElementById('occasions-grid-container');
    if (occasionsContainer && Array.isArray(catalog.occasions)) {
        occasionsContainer.innerHTML = catalog.occasions.slice(0, 8).map((occ) => `
            <a href="products.html?occasion=${encodeURIComponent(occ.id)}" class="occasion-card" title="${occ.name} rental packages" aria-label="Explore ${occ.name} rentals">
                <div class="occasion-icon" aria-hidden="true">${occ.icon}</div>
                <div class="occasion-name">${occ.name}</div>
                <div class="occasion-desc">${occ.description}</div>
                <div style="font-size: 0.72rem; color: var(--gold-600); font-weight: 700; margin-top: 10px;">
                    Explore curated set →
                </div>
            </a>
        `).join('');
    }
});
