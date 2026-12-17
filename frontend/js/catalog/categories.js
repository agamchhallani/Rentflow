document.addEventListener('DOMContentLoaded', () => {
            const catalog = window.RentiqueCatalog || window.RentFlowCatalog;
            const container = document.getElementById('categories-directory-list');
            const searchInput = document.getElementById('category-search-input');

            function renderCategories(filterText = '') {
                const query = filterText.toLowerCase().trim();
                const matched = catalog.categories.filter(cat => {
                    if (!query) return true;
                    if (cat.name.toLowerCase().includes(query)) return true;
                    return cat.subcategories.some(sub => sub.toLowerCase().includes(query));
                });

                const esc = window.RentiqueEscapeHtml || (v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'));

                if (matched.length === 0) {
                    container.innerHTML = `
                        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; background: var(--bg-surface); border: 1px dashed var(--border-color); border-radius: var(--radius);">
                            <p style="color: var(--text-muted); font-size: 1.1rem;">No categories matching "${esc(filterText)}".</p>
                        </div>
                    `;
                    return;
                }

                container.innerHTML = matched.map((cat, idx) => `
                    <article class="category-directory-card">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
                            <div style="display: flex; align-items: center; gap: 12px;">
                                <span style="font-size: 2.2rem; line-height: 1;">${esc(cat.icon)}</span>
                                <div>
                                    <h3 style="font-size: 1.25rem; font-weight: 700; margin: 0;">${esc(cat.name)}</h3>
                                    <span style="font-size: 0.75rem; color: var(--gold-600); font-weight: 700;">Category ${Number(cat.number || idx + 1)} of 16</span>
                                </div>
                            </div>
                            <span class="product-tag" style="font-size: 0.72rem;">${cat.subcategories.length} Subtypes</span>
                        </div>
                        <p style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 16px; line-height: 1.5;">
                            ${esc(cat.description || 'Verified inventory available for flexible hourly, daily, and monthly rentals.')}
                        </p>
                        <div style="margin-bottom: 18px; flex: 1;">
                            <strong style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); display: block; margin-bottom: 6px;">
                                Included Subcategories:
                            </strong>
                            <div style="display: flex; flex-wrap: wrap;">
                                ${cat.subcategories.map(sub => `
                                    <a href="products.html?category=${encodeURIComponent(cat.id)}&q=${encodeURIComponent(sub)}" class="subcategory-pill">
                                        ${esc(sub)}
                                    </a>
                                `).join('')}
                            </div>
                        </div>
                        <div style="border-top: 1px solid var(--border-subtle); padding-top: 14px; margin-top: auto;">
                            <a href="products.html?category=${encodeURIComponent(cat.id)}" class="btn btn-primary" style="width: 100%; text-align: center; padding: 10px;">
                                Browse ${esc(cat.name)} Rentals →
                            </a>
                        </div>
                    </article>
                `).join('');
            }

            renderCategories();

            if (searchInput) {
                searchInput.addEventListener('input', (e) => {
                    renderCategories(e.target.value);
                });
            }
        });
