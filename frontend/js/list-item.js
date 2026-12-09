document.addEventListener('DOMContentLoaded', () => {
            const catalog = window.RentiqueCatalog || window.RentFlowCatalog;
            const catSelect = document.getElementById('item-category');
            const subcatSelect = document.getElementById('item-subcategory');
            const occasionsBox = document.getElementById('occasions-checklist');

            // 1. Populate 16 Categories
            if (catalog.categories) {
                catalog.categories.forEach(cat => {
                    const opt = document.createElement('option');
                    opt.value = cat.id;
                    opt.textContent = `${cat.icon} ${cat.name}`;
                    catSelect.appendChild(opt);
                });
            }

            // 2. Populate Occasions Checkboxes
            if (catalog.occasions) {
                occasionsBox.innerHTML = catalog.occasions.map(occ => `
                    <label class="tag-checkbox-label">
                        <input type="checkbox" name="occasions" value="${occ.id}">
                        <span>${occ.icon} ${occ.name}</span>
                    </label>
                `).join('');
            }

            // 3. Dynamic Subcategories
            window.updateSubcategories = () => {
                const selectedCatId = catSelect.value;
                const catObj = catalog.categories.find(c => c.id === selectedCatId);
                subcatSelect.innerHTML = '';
                if (catObj && catObj.subcategories) {
                    catObj.subcategories.forEach(sub => {
                        const opt = document.createElement('option');
                        opt.value = sub;
                        opt.textContent = sub;
                        subcatSelect.appendChild(opt);
                    });
                }
            };
            window.updateSubcategories();

            // --- 3b. AI Category Suggestion Engine ---
            let isAiSuggesting = false;
            const aiBox = document.getElementById('ai-suggestion-box');
            const aiBtn = document.getElementById('btn-suggest-category');
            const aiBtnIcon = document.getElementById('ai-btn-icon');
            const aiBtnText = document.getElementById('ai-btn-text');

            window.dismissAiSuggestion = () => {
                if (aiBox) {
                    aiBox.style.display = 'none';
                    aiBox.innerHTML = '';
                }
            };

            window.applySuggestedCategory = (catName) => {
                if (!catName) return;
                let matchedOpt = null;
                for (let i = 0; i < catSelect.options.length; i++) {
                    const opt = catSelect.options[i];
                    const catObj = catalog.categories && catalog.categories.find(c => c.id === opt.value);
                    const nameToCompare = catObj ? catObj.name : opt.textContent;
                    if (nameToCompare.toLowerCase().trim() === catName.toLowerCase().trim()) {
                        matchedOpt = opt;
                        break;
                    }
                }

                if (matchedOpt) {
                    catSelect.value = matchedOpt.value;
                    window.updateSubcategories();
                    if (aiBox) {
                        aiBox.innerHTML = `
                            <div class="ai-card ai-card-success">
                                <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                                    <div>
                                        <span style="font-weight: 700; color: #059669;">✅ Confirmed:</span> Category set to <strong>${escapeHtml(catName)}</strong>.
                                        <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;">
                                            You can still change the category manually at any time if you prefer.
                                        </div>
                                    </div>
                                    <button type="button" class="ai-btn-sm ai-btn-dismiss" onclick="window.dismissAiSuggestion()">✕ Close</button>
                                </div>
                            </div>
                        `;
                    }
                } else {
                    if (aiBox) {
                        aiBox.innerHTML = `
                            <div class="ai-card ai-card-warning">
                                <span style="font-weight: 700;">Notice:</span> Suggestion "${escapeHtml(catName)}" could not be auto-selected. Please pick the closest category manually from the list above.
                                <div style="margin-top: 6px;">
                                    <button type="button" class="ai-btn-sm ai-btn-dismiss" onclick="window.dismissAiSuggestion()">Got it</button>
                                </div>
                            </div>
                        `;
                    }
                }
            };

            window.suggestCategoryWithAI = async () => {
                if (isAiSuggesting) return;

                const nameInput = document.getElementById('item-name');
                const descInput = document.getElementById('item-desc');
                const title = nameInput ? nameInput.value.trim() : '';
                const description = descInput ? descInput.value.trim() : '';

                if (title.length < 2) {
                    if (aiBox) {
                        aiBox.style.display = 'block';
                        aiBox.innerHTML = `
                            <div class="ai-card ai-card-warning">
                                <strong>⚠️ Listing Name Needed:</strong> Please enter a product name (at least 2 characters) above before requesting an AI category suggestion.
                            </div>
                        `;
                    }
                    if (nameInput) nameInput.focus();
                    return;
                }

                try {
                    isAiSuggesting = true;
                    if (aiBtn) aiBtn.disabled = true;
                    if (aiBtnIcon) aiBtnIcon.textContent = '⏳';
                    if (aiBtnText) aiBtnText.textContent = 'Predicting...';

                    if (aiBox) {
                        aiBox.style.display = 'block';
                        aiBox.innerHTML = `
                            <div class="ai-card ai-card-loading">
                                <div style="display: flex; align-items: center; gap: 8px;">
                                    <span>🤖</span>
                                    <span>Analyzing <em>"${escapeHtml(title)}"</em> with Rentique text classification model...</span>
                                </div>
                            </div>
                        `;
                    }

                    const response = await fetch('/api/ai/suggest-category', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ title, description, top_k: 3 })
                    });

                    const resData = await response.json().catch(() => ({}));

                    if (!response.ok || !resData.success) {
                        const errMsg = resData.message || 'AI categorization service is currently unavailable.';
                        if (aiBox) {
                            aiBox.innerHTML = `
                                <div class="ai-card ai-card-error">
                                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
                                        <div>
                                            <div style="font-weight: 700; color: #dc2626; margin-bottom: 2px;">⚠️ AI Service Notice</div>
                                            <div>${escapeHtml(errMsg)}</div>
                                            <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 4px;">
                                                Please select the most suitable category manually from the dropdown.
                                            </div>
                                        </div>
                                        <button type="button" class="ai-btn-sm ai-btn-dismiss" onclick="window.dismissAiSuggestion()">✕ Dismiss</button>
                                    </div>
                                </div>
                            `;
                        }
                        return;
                    }

                    const { sourceLabel, rentiqueCategory, score, alternatives, manualReviewRecommended } = resData.data;

                    if (rentiqueCategory) {
                        const scorePct = Math.round((Number(score) || 0) * 100);
                        const altsHtml = (alternatives && alternatives.length)
                            ? alternatives.map(a => `<span class="ai-badge">${escapeHtml(a.label)} (${Math.round((a.score || 0) * 100)}%)</span>`).join('')
                            : '';

                        if (aiBox) {
                            aiBox.innerHTML = `
                                <div class="ai-card ai-card-success">
                                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap;">
                                        <div style="flex: 1; min-width: 240px;">
                                            <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--gold-600); font-weight: 700; margin-bottom: 3px;">
                                                ✨ AI Category Recommendation
                                            </div>
                                            <div style="font-size: 1.05rem; font-weight: 700; color: var(--text-main); margin-bottom: 4px;">
                                                Suggested: <span style="color: #059669;">${escapeHtml(rentiqueCategory)}</span>
                                            </div>
                                            <div style="font-size: 0.83rem; color: var(--text-muted); margin-bottom: 6px;">
                                                Model identified retail pattern <strong>${escapeHtml(sourceLabel)}</strong> (score: ${scorePct}% · uncalibrated).
                                                ${altsHtml ? `<div style="margin-top: 4px;">Other signals: ${altsHtml}</div>` : ''}
                                            </div>
                                            ${manualReviewRecommended ? `
                                                <div style="font-size: 0.8rem; color: #b45309; margin-top: 4px;">
                                                    ⚠️ Advisory: Please double-check that this category fits your item before confirming.
                                                </div>
                                            ` : ''}
                                        </div>
                                        <div style="display: flex; gap: 8px; align-items: center; margin-top: 4px;">
                                            <button type="button" class="ai-btn-sm ai-btn-apply" onclick="window.applySuggestedCategory('${escapeHtml(rentiqueCategory)}')">
                                                ✓ Apply Suggestion
                                            </button>
                                            <button type="button" class="ai-btn-sm ai-btn-dismiss" onclick="window.dismissAiSuggestion()">
                                                ✕ Dismiss
                                            </button>
                                        </div>
                                    </div>
                                    <div style="font-size: 0.74rem; color: var(--text-muted); margin-top: 8px; border-top: 1px dashed var(--border-subtle); padding-top: 6px;">
                                        Note: This is an AI recommendation. The category will not be changed unless you click "Apply Suggestion". You can select any category manually at all times.
                                    </div>
                                </div>
                            `;
                        }
                    } else {
                        // Unmapped label case
                        const scorePct = Math.round((Number(score) || 0) * 100);
                        if (aiBox) {
                            aiBox.innerHTML = `
                                <div class="ai-card ai-card-info">
                                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
                                        <div>
                                            <div style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; color: #2563eb; font-weight: 700; margin-bottom: 3px;">
                                                ℹ️ Unmapped AI Prediction
                                            </div>
                                            <div style="font-size: 0.92rem; color: var(--text-main); margin-bottom: 4px;">
                                                The model classified this product as <strong>"${escapeHtml(sourceLabel)}"</strong> (score: ${scorePct}%), but there is no direct Rentique category mapping approved for this item type.
                                            </div>
                                            <div style="font-size: 0.82rem; color: var(--text-muted);">
                                                Please select the most fitting category manually from the 16 Official Categories above.
                                            </div>
                                        </div>
                                        <button type="button" class="ai-btn-sm ai-btn-dismiss" onclick="window.dismissAiSuggestion()">Got it</button>
                                    </div>
                                </div>
                            `;
                        }
                    }
                } catch (err) {
                    if (aiBox) {
                        aiBox.innerHTML = `
                            <div class="ai-card ai-card-error">
                                <div style="display: flex; justify-content: space-between; align-items: center;">
                                    <div>
                                        <strong>⚠️ Connection Error:</strong> Unable to reach the categorization service. Please select your category manually.
                                    </div>
                                    <button type="button" class="ai-btn-sm ai-btn-dismiss" onclick="window.dismissAiSuggestion()">✕ Dismiss</button>
                                </div>
                            </div>
                        `;
                    }
                } finally {
                    isAiSuggesting = false;
                    if (aiBtn) aiBtn.disabled = false;
                    if (aiBtnIcon) aiBtnIcon.textContent = '✨';
                    if (aiBtnText) aiBtnText.textContent = 'Suggest Category with AI';
                }
            };

            function escapeHtml(str) {
                if (!str) return '';
                return String(str)
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&#39;');
            }

            // 4. Submit Listing Handler
            window.handleSubmitListing = async () => {
                const name = document.getElementById('item-name').value.trim();
                const categoryId = catSelect.value;
                const catObj = catalog.categories.find(c => c.id === categoryId);
                const subcategory = subcatSelect.value;
                const description = document.getElementById('item-desc').value.trim();
                const dailyRate = parseFloat(document.getElementById('item-daily-rate').value);
                const securityDeposit = parseFloat(document.getElementById('item-deposit').value);
                const stock = parseInt(document.getElementById('item-stock').value, 10);
                const condition = document.getElementById('item-condition').value;
                const location = document.getElementById('item-location').value;
                const fulfillment = document.getElementById('item-fulfillment').value;
                const bufferHours = parseInt(document.getElementById('item-buffer').value, 10);
                const imageUrl = document.getElementById('item-image').value.trim();

                const checkedOccasions = Array.from(document.querySelectorAll('input[name="occasions"]:checked')).map(el => el.value);

                const newListing = {
                    id: `listing-${Date.now()}`,
                    name,
                    categoryId,
                    category: catObj ? catObj.name : 'Curated',
                    categoryName: catObj ? catObj.name : 'Curated',
                    subcategory,
                    description,
                    dailyRate,
                    price: dailyRate,
                    securityDeposit,
                    stock,
                    availableUnits: stock,
                    condition,
                    location,
                    fulfillment,
                    maintenanceBufferHours: bufferHours,
                    imageUrl,
                    occasionTags: checkedOccasions,
                    verified: true,
                    owner: localStorage.getItem('rentique_user') || 'Partner Owner'
                };

                // Add to client catalog
                if (catalog.products) {
                    catalog.products.unshift(newListing);
                }

                // Add notification
                if (catalog.addNotification) {
                    catalog.addNotification(`Listing created: "${name}" is now live in ${location}.`);
                }

                // Also notify Demand Radar match
                alert(`Success! Listing "${name}" has been published to Rentique across ${checkedOccasions.length} occasion collections!`);
                window.location.href = 'products.html';
            };
        });
