document.addEventListener('DOMContentLoaded', () => {
            const catalog = window.RentiqueCatalog || window.RentFlowCatalog;
            const grid = document.getElementById('wishlist-grid');

            function renderWishlist() {
                const wishIds = catalog.getWishlist ? catalog.getWishlist() : [];
                const items = (catalog.products || []).filter(p => wishIds.includes(p.id));

                if (items.length === 0) {
                    grid.innerHTML = `
                        <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; background: var(--bg-surface); border: 1px dashed var(--border-color); border-radius: var(--radius);">
                            <div style="font-size: 3rem; margin-bottom: 12px;">🤍</div>
                            <h3 style="font-family: var(--font-serif); font-size: 1.5rem; margin-bottom: 8px;">Your wishlist is empty</h3>
                            <p style="color: var(--text-muted); max-width: 480px; margin: 0 auto 1.5rem; font-size: 0.95rem;">
                                Explore our 16 curated categories and click the heart icon on any product to save it here.
                            </p>
                            <a href="products.html" class="btn btn-primary">
                                Explore Rentals Now →
                            </a>
                        </div>
                    `;
                    return;
                }

                const esc = window.RentiqueEscapeHtml || (v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'));
                const safeImg = (u) => esc(window.RentiqueSafeUrl ? window.RentiqueSafeUrl(u, '/images/rentique-logo.jpg') : '/images/rentique-logo.jpg');

                grid.innerHTML = items.map(p => {
                    const safeId = encodeURIComponent(p.id);
                    const prodUrl = `product.html?id=${safeId}`;
                    return `
                        <div class="product-card" style="position: relative;">
                            <button type="button" class="wishlist-toggle-btn active" onclick="window.removeWish('${esc(p.id)}')" title="Remove from wishlist">
                                ❤️
                            </button>
                            <div class="card-top">
                                <span class="product-tag">${esc(p.categoryName || 'Curated')}</span>
                                <span class="stock-status">${Number(p.availableUnits || 1)} Available</span>
                            </div>
                            <div style="height: 170px; overflow: hidden; border-radius: var(--radius-sm); margin-bottom: 14px; background: var(--bg-surface); cursor: pointer;" onclick="window.location.href='${prodUrl}'">
                                <img src="${safeImg(p.imageUrl)}" alt="${esc(p.name)}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='/images/rentique-logo.jpg'">
                            </div>
                            <div class="product-info">
                                <h3 onclick="window.location.href='${prodUrl}'" style="cursor: pointer;">${esc(p.name)}</h3>
                                <p>${esc((p.description || '').slice(0, 85))}...</p>
                                <div style="font-size: 0.76rem; color: var(--gold-700); margin-top: 6px; font-weight: 600;">
                                    📍 ${esc(p.location || 'Solapur / Pune')} • ₹${(p.securityDeposit || 0).toLocaleString()} deposit
                                </div>
                            </div>
                            <div class="card-bottom">
                                <div class="price-box">
                                    <span class="price-val">₹${Number(p.dailyRate || p.price || 0).toLocaleString()}</span>
                                    <span class="price-sub">per day</span>
                                </div>
                                <div style="display: flex; gap: 6px;">
                                    <a href="${prodUrl}" class="btn btn-secondary" style="padding: 0.5rem 0.8rem; font-size: 0.8rem;">View</a>
                                    <button class="btn btn-primary" onclick="window.moveToCart('${esc(p.id)}')" style="padding: 0.5rem 0.9rem; font-size: 0.8rem;">
                                        Rent Now
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');
            }

            window.removeWish = (id) => {
                catalog.toggleWishlist(id);
                renderWishlist();
            };

            window.moveToCart = (id) => {
                const list = catalog.products || catalog.rawProducts || [];
                const p = list.find(prod => prod.id === id);
                if (p) {
                    catalog.addToCart({
                        productId: p.id,
                        name: p.name,
                        dailyRate: p.dailyRate || p.price,
                        securityDeposit: p.securityDeposit || 0,
                        quantity: 1,
                        durationDays: 3
                    });
                    catalog.toggleWishlist(id);
                    alert(`Added "${p.name}" to cart!`);
                    window.location.href = 'products.html?cart=open';
                }
            };

            renderWishlist();
        });
