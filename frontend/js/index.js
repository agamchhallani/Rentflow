/* ==========================================================================
   index.html • Homepage Logic
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------------------
    // 7. AI Search Engine & Trending Chips
    // -------------------------------------------------------------------------
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('ai-search');

    const triggerSearch = (query) => {
        const q = (query || (searchInput ? searchInput.value : '')).trim();
        if (!q) {
            if (searchInput) {
                searchInput.style.borderColor = '#ef4444';
                setTimeout(() => { searchInput.style.borderColor = ''; }, 1000);
            }
            return;
        }

        if (searchBtn) {
            searchBtn.innerHTML = `<span>Matching Gear...</span>`;
            searchBtn.style.opacity = '0.8';
        }

        setTimeout(() => {
            window.location.href = `products.html?q=${encodeURIComponent(q)}`;
        }, 500);
    };

    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', () => triggerSearch());
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                triggerSearch();
            }
        });
    }

    // Trending Search Chips
    document.querySelectorAll('.chip[data-query]').forEach(chip => {
        chip.addEventListener('click', () => {
            const query = chip.getAttribute('data-query');
            if (searchInput) searchInput.value = query;
            triggerSearch(query);
        });
    });

    // -------------------------------------------------------------------------
    // 8. 21st.dev Bento Grid Dynamic Pricing Slider Demo
    // -------------------------------------------------------------------------
    const bentoSlider = document.getElementById('bento-slider');
    const durationVal = document.getElementById('duration-val');
    const discountBadge = document.getElementById('discount-badge');
    const calcPriceDisplay = document.getElementById('calc-price-display');

    if (bentoSlider && durationVal && discountBadge && calcPriceDisplay) {
        const baseRate = 3500;
        bentoSlider.addEventListener('input', (e) => {
            const days = parseInt(e.target.value, 10);
            durationVal.innerText = `${days} Day${days > 1 ? 's' : ''}`;

            let discount = 0;
            if (days >= 14) discount = 25;
            else if (days >= 7) discount = 18;
            else if (days >= 3) discount = 10;
            else if (days >= 2) discount = 5;

            const discountedPrice = Math.round(baseRate * (1 - discount / 100));
            
            if (discount > 0) {
                discountBadge.innerText = `${discount}% Dynamic Discount`;
                discountBadge.style.display = 'inline-block';
                calcPriceDisplay.innerHTML = `₹${discountedPrice.toLocaleString()} / day <span style="font-size: 0.75rem; text-decoration: line-through; color: var(--text-dim); margin-left: 6px;">₹${baseRate.toLocaleString()}</span>`;
            } else {
                discountBadge.innerText = `Standard Rate`;
                calcPriceDisplay.innerHTML = `₹${baseRate.toLocaleString()} / day`;
            }
        });
    }

    // -------------------------------------------------------------------------
    // 9. Homepage Featured Inventory Category Filtering
    // -------------------------------------------------------------------------
    const catPills = document.querySelectorAll('.cat-pill');
    const featuredCards = document.querySelectorAll('#homepage-featured-grid .product-card');

    catPills.forEach(pill => {
        pill.addEventListener('click', () => {
            catPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            
            const category = pill.getAttribute('data-cat');
            featuredCards.forEach(card => {
                const cardCat = card.getAttribute('data-category');
                if (category === 'all' || cardCat === category) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
});

document.addEventListener('DOMContentLoaded', () => {
            const catalog = window.RentiqueCatalog || window.RentFlowCatalog;
            if (!catalog) return;

            // 1. Populate 16 Categories
            const categoriesContainer = document.getElementById('categories-grid-container');
            if (categoriesContainer && catalog.categories) {
                categoriesContainer.innerHTML = catalog.categories.map(cat => `
                    <a href="products.html?category=${encodeURIComponent(cat.id)}" class="category-tile" title="Browse ${cat.name}">
                        <div class="tile-icon">${cat.icon}</div>
                        <div class="tile-name">${cat.name}</div>
                        <div class="tile-count">${cat.subcategories.length} Subtypes</div>
                    </a>
                `).join('');
            }

            // 2. Populate 15 Occasions
            const occasionsContainer = document.getElementById('occasions-grid-container');
            if (occasionsContainer && catalog.occasions) {
                occasionsContainer.innerHTML = catalog.occasions.slice(0, 8).map(occ => `
                    <a href="products.html?occasion=${encodeURIComponent(occ.id)}" class="occasion-card">
                        <div class="occasion-icon">${occ.icon}</div>
                        <div class="occasion-name">${occ.name}</div>
                        <div class="occasion-desc">${occ.description}</div>
                        <div style="font-size: 0.72rem; color: var(--gold-600); font-weight: 700; margin-top: 10px;">
                            Explore curated set →
                        </div>
                    </a>
                `).join('');
            }

            // 3. Populate Trending Rentals
            const trendingGrid = document.getElementById('trending-products-grid');
            if (trendingGrid) {
                const trending = catalog.getTrendingRentals ? catalog.getTrendingRentals() : catalog.products.slice(0, 6);
                trendingGrid.innerHTML = trending.map(p => {
                    const isWish = catalog.isInWishlist ? catalog.isInWishlist(p.id) : false;
                    const prodUrl = `product.html?id=${p.id}`;
                    return `
                        <div class="product-card" style="position: relative;">
                            <button type="button" class="wishlist-toggle-btn ${isWish ? 'active' : ''}" 
                                onclick="window.toggleProductWishlist(event, '${p.id}')" title="Save to wishlist">
                                ${isWish ? '❤️' : '🤍'}
                            </button>
                            <div class="card-top">
                                <span class="product-tag">${p.categoryName || 'Curated'}</span>
                                <span class="stock-status">${p.availableUnits || 1} Available</span>
                            </div>
                            <div style="height: 180px; overflow: hidden; border-radius: var(--radius-sm); margin-bottom: 14px; background: var(--bg-surface); cursor: pointer;" onclick="window.location.href='${prodUrl}'">
                                <img src="${p.imageUrl}" alt="${p.name}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='images/rentique-logo.jpg'">
                            </div>
                            <div class="product-info">
                                <h3 onclick="window.location.href='${prodUrl}'" style="cursor: pointer;">${p.name}</h3>
                                <p>${(p.description || '').slice(0, 85)}...</p>
                                <div style="font-size: 0.76rem; color: var(--gold-700); margin-top: 6px; font-weight: 600;">
                                    📍 ${p.location || 'Solapur / Pune'} • Condition: ${p.condition || 'Like New'}
                                </div>
                            </div>
                            <div class="card-bottom">
                                <div class="price-box">
                                    <span class="price-val">₹${(p.dailyRate || p.price).toLocaleString()}</span>
                                    <span class="price-sub">per day • ₹${(p.securityDeposit || 0).toLocaleString()} deposit</span>
                                </div>
                                <a href="${prodUrl}" class="btn btn-primary" style="padding: 0.55rem 1rem;">Rent Now</a>
                            </div>
                        </div>
                    `;
                }).join('');
            }

            // 4. Update Nav Counts
            const updateNavCounts = () => {
                const cart = catalog.getCart ? catalog.getCart() : [];
                const wish = catalog.getWishlist ? catalog.getWishlist() : [];
                const cartCountEl = document.getElementById('nav-cart-count');
                const wishCountEl = document.getElementById('nav-wishlist-count');
                if (cartCountEl) cartCountEl.innerText = cart.length;
                if (wishCountEl) wishCountEl.innerText = wish.length;
            };
            updateNavCounts();

            // 5. Global Wishlist Toggle Helper
            window.toggleProductWishlist = (e, productId) => {
                e.stopPropagation();
                if (catalog.toggleWishlist) {
                    const isNowInWish = catalog.toggleWishlist(productId);
                    e.currentTarget.classList.toggle('active', isNowInWish);
                    e.currentTarget.innerText = isNowInWish ? '❤️' : '🤍';
                    updateNavCounts();
                }
            };
        });
