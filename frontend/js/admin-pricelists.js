let pricingState = {
            pricelists: [],
            discountRules: [],
            promotions: [],
            products: [],
            activeSegmentFilter: 'ALL',
            pendingRecommendationTargetDays: 7
        };

        document.addEventListener('DOMContentLoaded', async () => {
            await fetchOverviewData();
        });

        // Fetch Overview Data from API
        async function fetchOverviewData() {
            try {
                const res = await fetch('/api/admin/pricelists/overview');
                const data = await res.json();
                if (data.success) {
                    pricingState.pricelists = data.pricelists;
                    pricingState.discountRules = data.discountRules;
                    pricingState.promotions = data.promotions;
                    pricingState.products = data.products;

                    renderSummaryMetrics(data.summary);
                    renderPricelistCards();
                    renderDiscountRulesTable();
                    populateCalculatorProducts();
                    runPricingPreview();
                }
            } catch (err) {
                console.error("Error loading pricing overview:", err);
            }
        }

        // Render Overview Summary Stats
        function renderSummaryMetrics(s) {
            document.getElementById('stat-total-pricelists').innerText = s.totalPricelists || 0;
            document.getElementById('stat-active-pricelists').innerText = s.activePricelists || 0;
            document.getElementById('stat-scheduled-pricelists').innerText = s.scheduledPricelists || 0;
            document.getElementById('stat-active-rules').innerText = s.activeDiscountRules || 0;
        }

        // Render Pricelist Cards
        function renderPricelistCards() {
            const container = document.getElementById('pricelists-cards-container');
            let filtered = [...pricingState.pricelists];

            if (pricingState.activeSegmentFilter !== 'ALL') {
                filtered = filtered.filter(p => p.segment === pricingState.activeSegmentFilter);
            }

            if (filtered.length === 0) {
                container.innerHTML = `
                    <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">
                        No pricelists found for segment "${pricingState.activeSegmentFilter}".
                    </div>
                `;
                return;
            }

            container.innerHTML = filtered.map(p => {
                const statusClass = p.status === 'ACTIVE' ? 'status-active' :
                    p.status === 'SCHEDULED' ? 'status-scheduled' : 'status-inactive';

                const segmentColor = p.segment === 'VIP' ? '#d4af37' : p.segment === 'Corporate' ? '#3b82f6' : '#10b981';

                return `
                    <div class="pricelist-card">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px;">
                            <span class="card-status-badge ${statusClass}">${p.status}</span>
                            <span style="font-size: 0.76rem; font-weight: 700; color: ${segmentColor};">
                                ● ${p.segment} Segment
                            </span>
                        </div>

                        <h3 style="font-size: 1.15rem; font-weight: 800; margin-bottom: 4px; color: var(--text-main);">${p.name}</h3>
                        <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 14px; min-height: 38px;">
                            ${p.description || 'Configured segment rate terms.'}
                        </p>

                        <div style="background: var(--bg-muted); border-radius: var(--radius-sm); padding: 10px 12px; font-size: 0.78rem; margin-bottom: 14px;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                                <span style="color: var(--text-muted);">Validity:</span>
                                <strong>${p.validity || 'Active Year-Round'}</strong>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                                <span style="color: var(--text-muted);">Rate Markdown:</span>
                                <strong style="color: #10b981;">${p.discountPercent}% Off Base</strong>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-muted);">Matrix Tiers:</span>
                                <strong>${p.matrixRules ? p.matrixRules.length : (p.rulesCount || 4)} Rules Configured</strong>
                            </div>
                        </div>

                        <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-top: auto; padding-top: 10px; border-top: 1px solid var(--border-color);">
                            <button class="btn btn-secondary" onclick="openEditPricelistModal('${p.id}')" style="padding: 0.4rem 0.75rem; font-size: 0.78rem;">
                                ✏️ Edit
                            </button>
                            <button class="btn btn-secondary" onclick="duplicatePricelist('${p.id}')" style="padding: 0.4rem 0.75rem; font-size: 0.78rem;">
                                📑 Duplicate
                            </button>
                            <button class="btn btn-secondary" onclick="togglePricelistStatus('${p.id}')" style="padding: 0.4rem 0.75rem; font-size: 0.78rem;">
                                ${p.status === 'ACTIVE' ? '⏸️ Deactivate' : '▶️ Activate'}
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function filterPricelistsBySegment(seg, btn) {
            pricingState.activeSegmentFilter = seg;
            document.querySelectorAll('.segment-tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderPricelistCards();
        }

        // Render Discount Rules Table
        function renderDiscountRulesTable() {
            const tbody = document.getElementById('discount-rules-tbody');
            const rules = pricingState.discountRules || [];

            if (rules.length === 0) {
                tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; padding: 30px;">No discount rules configured.</td></tr>`;
                return;
            }

            tbody.innerHTML = rules.map(r => {
                const statusClass = r.status === 'ACTIVE' ? 'status-active' : 'status-scheduled';
                const valueText = r.type === 'PERCENTAGE' ? `${r.value}% Off` : `₹${r.value.toLocaleString()} Fixed Off`;

                return `
                    <tr>
                        <td>
                            <strong style="font-size: 0.9rem; color: var(--text-main);">${r.name}</strong>
                            <div style="font-size: 0.75rem; color: var(--text-muted);">${r.description || ''}</div>
                        </td>
                        <td>
                            <span class="badge-pill" style="background: rgba(16, 185, 129, 0.12); color: #10b981; font-weight: 800;">
                                ${valueText}
                            </span>
                        </td>
                        <td>
                            <span class="product-tag" style="font-size: 0.7rem;">${r.targetSegment}</span>
                        </td>
                        <td>
                            <span style="font-size: 0.82rem;">${r.targetCategory}</span>
                        </td>
                        <td>
                            <span style="font-size: 0.82rem; font-weight: 600;">${r.minDurationDays ? r.minDurationDays + '+ Days' : 'Any'}</span>
                        </td>
                        <td>
                            <span style="font-size: 0.78rem; color: var(--text-muted);">${r.startDate} to ${r.endDate}</span>
                        </td>
                        <td>
                            <span class="card-status-badge ${statusClass}">${r.status}</span>
                        </td>
                        <td style="text-align: right; white-space: nowrap;">
                            <div style="display: flex; gap: 6px; justify-content: flex-end;">
                                <button class="btn btn-secondary" onclick="openEditRuleModal('${r.id}')" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;">
                                    ✏️
                                </button>
                                <button class="btn btn-secondary" onclick="deleteDiscountRule('${r.id}')" style="padding: 0.35rem 0.65rem; font-size: 0.75rem; color: #ef4444;" title="Delete discount rule">
                                    🗑️
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');
        }

        // ==============================================================
        // CALCULATOR ENGINE & SMART RECOMMENDATIONS
        // ==============================================================
        function populateCalculatorProducts() {
            const sel = document.getElementById('calc-product');
            sel.innerHTML = pricingState.products.map(p => `
                <option value="${p.id}">
                    ${p.name} (Base ₹${(p.dailyRate || 0).toLocaleString()}/day)
                </option>
            `).join('');
        }

        function updateDurationSlider(val) {
            document.getElementById('calc-duration-display').innerText = `${val} Days`;
            runPricingPreview();
        }

        async function runPricingPreview() {
            const productId = document.getElementById('calc-product').value || '1';
            const segment = document.getElementById('calc-segment').value || 'Standard';
            const durationDays = parseInt(document.getElementById('calc-duration').value, 10) || 6;
            const quantity = parseInt(document.getElementById('calc-qty').value, 10) || 1;

            try {
                const res = await fetch('/api/admin/pricing/calculate-preview', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ productId, segment, durationDays, quantity })
                });
                const data = await res.json();
                if (data.success) {
                    renderCalculationReceipt(data.calculation);
                }
            } catch (err) {
                console.error("Preview calculation failed:", err);
            }
        }

        function renderCalculationReceipt(c) {
            document.getElementById('receipt-prod-name').innerText = `${c.productName} (x${c.quantity})`;
            document.getElementById('receipt-daily-rate').innerText = `₹${c.baseRatePerDay.toLocaleString()} / day`;
            document.getElementById('receipt-days-label').innerText = c.durationDays;
            document.getElementById('receipt-gross-amount').innerText = `₹${c.rawBaseTotal.toLocaleString()}`;
            document.getElementById('calc-tier-badge').innerText = `${c.activeTier} Tier`;

            // Segment discount
            const segRow = document.getElementById('row-segment-discount');
            if (c.segmentDiscountAmount > 0) {
                segRow.style.display = 'flex';
                document.getElementById('receipt-segment-discount').innerText = `- ₹${c.segmentDiscountAmount.toLocaleString()} (${c.segmentDiscountPercent}%)`;
            } else {
                segRow.style.display = 'none';
            }

            // Rule discount
            const ruleRow = document.getElementById('row-rule-discount');
            if (c.ruleDiscountAmount > 0 && c.appliedRule) {
                ruleRow.style.display = 'flex';
                document.getElementById('receipt-rule-name').innerText = `${c.appliedRule.name}:`;
                document.getElementById('receipt-rule-discount').innerText = `- ₹${c.ruleDiscountAmount.toLocaleString()}`;
            } else {
                ruleRow.style.display = 'none';
            }

            // Totals & Deposit
            document.getElementById('receipt-net-total').innerText = `₹${c.netRentalAmount.toLocaleString()}`;
            document.getElementById('receipt-deposit-amount').innerText = `₹${c.securityDeposit.toLocaleString()}`;
            document.getElementById('receipt-deposit-note').innerText = c.depositStatusNote;

            // Smart Duration Recommendation (Requirement 8)
            const recBox = document.getElementById('recommendation-box');
            if (c.recommendation) {
                recBox.style.display = 'flex';
                document.getElementById('recommendation-text').innerText = c.recommendation.message;
                pricingState.pendingRecommendationTargetDays = c.recommendation.targetDays;
            } else {
                recBox.style.display = 'none';
            }
        }

        function applyOptimalDuration() {
            document.getElementById('calc-duration').value = pricingState.pendingRecommendationTargetDays;
            document.getElementById('calc-duration-display').innerText = `${pricingState.pendingRecommendationTargetDays} Days`;
            runPricingPreview();
        }

        // ==============================================================
        // PRICELIST CRUD ACTIONS
        // ==============================================================
        function openCreatePricelistModal() {
            document.getElementById('modal-pl-title').innerText = 'Create New Pricelist';
            document.getElementById('pl-edit-id').value = '';
            document.getElementById('form-pricelist').reset();
            openModal('modal-pricelist');
        }

        function openEditPricelistModal(id) {
            const pl = pricingState.pricelists.find(p => p.id === id);
            if (!pl) return;

            document.getElementById('modal-pl-title').innerText = 'Edit Pricelist';
            document.getElementById('pl-edit-id').value = pl.id;
            document.getElementById('pl-name').value = pl.name;
            document.getElementById('pl-segment').value = pl.segment;
            document.getElementById('pl-discount').value = pl.discountPercent || 0;
            document.getElementById('pl-valid-from').value = pl.validFrom || '2026-01-01';
            document.getElementById('pl-valid-to').value = pl.validTo || '2026-12-31';
            document.getElementById('pl-desc').value = pl.description || '';

            openModal('modal-pricelist');
        }

        async function handleSavePricelist(e) {
            e.preventDefault();
            const editId = document.getElementById('pl-edit-id').value;
            const payload = {
                name: document.getElementById('pl-name').value,
                segment: document.getElementById('pl-segment').value,
                discountPercent: document.getElementById('pl-discount').value,
                validFrom: document.getElementById('pl-valid-from').value,
                validTo: document.getElementById('pl-valid-to').value,
                description: document.getElementById('pl-desc').value
            };

            const url = editId ? `/api/admin/pricelists/${editId}` : '/api/admin/pricelists';
            const method = editId ? 'PUT' : 'POST';

            try {
                const res = await fetch(url, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const result = await res.json();
                if (result.success) {
                    alert(result.message || "Pricelist saved!");
                    closeModal('modal-pricelist');
                    await fetchOverviewData();
                } else {
                    alert(`Error: ${result.error || 'Failed to save'}`);
                }
            } catch (err) {
                alert("Network error saving pricelist.");
            }
        }

        async function duplicatePricelist(id) {
            try {
                const res = await fetch(`/api/admin/pricelists/${id}/duplicate`, { method: 'POST' });
                const result = await res.json();
                if (result.success) {
                    alert(result.message);
                    await fetchOverviewData();
                }
            } catch (err) {
                alert("Error duplicating pricelist.");
            }
        }

        async function togglePricelistStatus(id) {
            try {
                const res = await fetch(`/api/admin/pricelists/${id}/status`, { method: 'PUT' });
                const result = await res.json();
                if (result.success) {
                    await fetchOverviewData();
                }
            } catch (err) {
                alert("Error toggling status.");
            }
        }

        // ==============================================================
        // DISCOUNT RULE CRUD ACTIONS
        // ==============================================================
        function openCreateRuleModal() {
            document.getElementById('modal-rule-title').innerText = 'Configure Discount Rule';
            document.getElementById('rule-edit-id').value = '';
            document.getElementById('form-rule').reset();
            openModal('modal-rule');
        }

        function openEditRuleModal(id) {
            const rule = pricingState.discountRules.find(r => r.id === id);
            if (!rule) return;

            document.getElementById('modal-rule-title').innerText = 'Edit Discount Rule';
            document.getElementById('rule-edit-id').value = rule.id;
            document.getElementById('rule-name').value = rule.name;
            document.getElementById('rule-type').value = rule.type;
            document.getElementById('rule-value').value = rule.value;
            document.getElementById('rule-segment').value = rule.targetSegment;
            document.getElementById('rule-min-days').value = rule.minDurationDays || 1;
            document.getElementById('rule-category').value = rule.targetCategory || 'All Categories';
            document.getElementById('rule-start').value = rule.startDate;
            document.getElementById('rule-end').value = rule.endDate;
            document.getElementById('rule-desc').value = rule.description || '';

            openModal('modal-rule');
        }

        async function handleSaveDiscountRule(e) {
            e.preventDefault();
            const editId = document.getElementById('rule-edit-id').value;
            const payload = {
                name: document.getElementById('rule-name').value,
                type: document.getElementById('rule-type').value,
                value: document.getElementById('rule-value').value,
                targetSegment: document.getElementById('rule-segment').value,
                minDurationDays: document.getElementById('rule-min-days').value,
                targetCategory: document.getElementById('rule-category').value,
                startDate: document.getElementById('rule-start').value,
                endDate: document.getElementById('rule-end').value,
                description: document.getElementById('rule-desc').value
            };

            const url = editId ? `/api/admin/rules/${editId}` : '/api/admin/rules';
            const method = editId ? 'PUT' : 'POST';

            try {
                const res = await fetch(url, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const result = await res.json();
                if (result.success) {
                    alert(result.message || "Discount rule saved!");
                    closeModal('modal-rule');
                    await fetchOverviewData();
                } else {
                    alert(`Error: ${result.error || 'Failed to save rule'}`);
                }
            } catch (err) {
                alert("Network error saving discount rule.");
            }
        }

        async function deleteDiscountRule(id) {
            if (!confirm("Are you sure you want to delete this discount rule? This will immediately remove it from the pricing engine.")) return;

            try {
                const res = await fetch(`/api/admin/rules/${id}`, { method: 'DELETE' });
                const result = await res.json();
                if (result.success) {
                    await fetchOverviewData();
                }
            } catch (err) {
                alert("Error deleting discount rule.");
            }
        }

        // Generic Modal Helpers
        function openModal(id) {
            const m = document.getElementById(id);
            if (m) m.classList.add('active');
        }

        function closeModal(id) {
            const m = document.getElementById(id);
            if (m) m.classList.remove('active');
        }
