// Global State
        let inventoryState = {
            products: [],
            summary: {},
            categories: [],
            calendarTimeline: [],
            activeView: 'LIST', // 'LIST' or 'CALENDAR'
            ganttStartOffset: 0 // day offset for calendar navigation
        };

        // Date bounds helper (Always anchored to live device date)
        const BASE_DATE = new Date();
        BASE_DATE.setHours(0, 0, 0, 0);

        document.addEventListener('DOMContentLoaded', async () => {
            await fetchInventoryData();
            await fetchCalendarData();
            const refreshAll = async () => {
                await fetchInventoryData();
                await fetchCalendarData();
            };
            window.addEventListener('storage', (e) => {
                if (e.key === 'rentique_owner_sync') refreshAll();
            });
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'visible') refreshAll();
            });
            if (typeof BroadcastChannel !== 'undefined') {
                const ch = new BroadcastChannel('rentique_orders');
                ch.onmessage = () => refreshAll();
            }
        });

        // Fetch Main Inventory
        async function fetchInventoryData() {
            try {
                const res = await fetch('/api/admin/inventory');
                const data = await res.json();
                if (data.success) {
                    inventoryState.products = data.products;
                    inventoryState.summary = data.summary;
                    inventoryState.categories = data.categories;

                    renderSummaryMetrics();
                    populateCategoryDropdown();
                    renderInventoryTable();
                }
            } catch (err) {
                console.error("Error loading inventory:", err);
                document.getElementById('inventory-table-body').innerHTML = `
                    <tr>
                        <td colspan="10" style="text-align: center; padding: 40px; color: #ef4444;">
                            ⚠️ Failed to connect to inventory backend. <button class="btn btn-secondary" onclick="fetchInventoryData()" style="margin-left: 10px;">Retry</button>
                        </td>
                    </tr>
                `;
            }
        }

        // Fetch Calendar Timeline
        async function fetchCalendarData() {
            try {
                const res = await fetch('/api/admin/inventory/calendar');
                const data = await res.json();
                if (data.success) {
                    inventoryState.calendarTimeline = data.units;
                    if (inventoryState.activeView === 'CALENDAR') {
                        renderGanttGrid();
                    }
                }
            } catch (err) {
                console.error("Error loading calendar:", err);
            }
        }

        // Render Summary Overview Cards
        function renderSummaryMetrics() {
            const s = inventoryState.summary;
            document.getElementById('stat-total-products').innerText = s.totalProducts || 0;
            document.getElementById('stat-total-units').innerText = s.totalPhysicalUnits || 0;
            document.getElementById('stat-available-units').innerText = s.availableUnits || 0;
            document.getElementById('stat-reserved-units').innerText = s.reservedUnits || 0;
            document.getElementById('stat-customer-units').innerText = s.withCustomerUnits || 0;
            document.getElementById('stat-overdue-units').innerText = s.overdueUnits || 0;
        }

        // Populate Category Filter Dropdown
        function populateCategoryDropdown() {
            const sel = document.getElementById('filter-category');
            sel.innerHTML = '<option value="ALL">All Categories</option>';
            inventoryState.categories.forEach(cat => {
                const opt = document.createElement('option');
                opt.value = cat;
                opt.innerText = cat;
                sel.appendChild(opt);
            });
        }

        // Render Inventory Table
        function renderInventoryTable() {
            const tbody = document.getElementById('inventory-table-body');
            const filtered = getFilteredProducts();

            if (filtered.length === 0) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="10" style="text-align: center; padding: 50px 20px;">
                            <div style="font-size: 2rem; margin-bottom: 8px;">🔍</div>
                            <div style="font-weight: 700; font-size: 1.1rem; margin-bottom: 4px;">No Fleet Assets Found</div>
                            <div style="color: var(--text-muted); font-size: 0.88rem; margin-bottom: 14px;">Try clearing your search terms or active filters.</div>
                            <button class="btn btn-secondary" onclick="clearFilters()">Reset All Filters</button>
                        </td>
                    </tr>
                `;
                return;
            }

            tbody.innerHTML = filtered.map(p => {
                const img = p.imageUrl || p.gallery?.[0] || 'https://cdn.21st.dev/assets/mirror/31/31ee902b46038d690f949a8be82c4b5673d554eac7456974c04950d78b4efe3d.jpg';
                const isRentableBadge = p.isRentable 
                    ? '<span class="badge-pill badge-available">Rentable</span>' 
                    : '<span class="badge-pill badge-maintenance">Internal</span>';

                const bufferHours = p.maintenanceBufferHours !== undefined ? p.maintenanceBufferHours : 4;

                return `
                    <tr>
                        <td>
                            <div class="item-cell">
                                <img src="${img}" alt="${p.name}" class="item-thumb" onerror="this.src='https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80'">
                                <div class="item-title-box">
                                    <h4>${p.name}</h4>
                                    <span class="product-tag" style="font-size: 0.68rem; padding: 2px 8px;">${p.category}</span>
                                </div>
                            </div>
                        </td>
                        <td>
                            <span class="item-sku">${p.sku || 'SKU-' + p.id}</span>
                        </td>
                        <td style="font-weight: 700;">
                            ${p.totalStock || p.stockCount || 1} Units
                        </td>
                        <td>
                            <span class="badge-pill badge-available">${p.availableUnits || 0} Ready</span>
                        </td>
                        <td>
                            <span class="badge-pill ${p.reservedUnits ? 'badge-reserved' : ''}">${p.reservedUnits || 0}</span>
                        </td>
                        <td>
                            <span class="badge-pill ${p.withCustomerUnits ? 'badge-customer' : ''}">${p.withCustomerUnits || 0}</span>
                        </td>
                        <td>
                            ${isRentableBadge}
                        </td>
                        <td>
                            <div style="font-weight: 700;">₹${(p.dailyRate || p.price || 0).toLocaleString()} <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: normal;">/day</span></div>
                            <div style="font-size: 0.74rem; color: var(--text-muted);">₹${(p.hourlyRate || Math.round(p.dailyRate / 7)).toLocaleString()}/hr • ₹${(p.weeklyRate || p.dailyRate * 5).toLocaleString()}/wk</div>
                        </td>
                        <td>
                            <div class="buffer-tag" onclick="quickEditBuffer('${p.id}', ${bufferHours})" title="Click to adjust turnaround sanitization buffer">
                                <span>⏱️</span> ${bufferHours} Hours
                            </div>
                        </td>
                        <td style="text-align: right; white-space: nowrap;">
                            <div style="display: flex; gap: 6px; justify-content: flex-end;">
                                <button class="btn btn-secondary" onclick="openUnitsModal('${p.id}')" style="padding: 0.4rem 0.75rem; font-size: 0.78rem;" title="Manage individual serial units">
                                    🔢 Units (${p.units ? p.units.length : p.stockCount})
                                </button>
                                <button class="btn btn-secondary" onclick="openEditProductModal('${p.id}')" style="padding: 0.4rem 0.75rem; font-size: 0.78rem;" title="Edit product rates and specifications">
                                    ✏️ Edit
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');
        }

        // Filter and Sort Logic
        function getFilteredProducts() {
            const query = document.getElementById('inventory-search').value.toLowerCase().trim();
            const cat = document.getElementById('filter-category').value;
            const avail = document.getElementById('filter-availability').value;
            const rentable = document.getElementById('filter-rentable').value;
            const stock = document.getElementById('filter-stock').value;
            const sort = document.getElementById('sort-select').value;

            let result = [...inventoryState.products];

            if (query) {
                result = result.filter(p => 
                    p.name.toLowerCase().includes(query) ||
                    (p.sku && p.sku.toLowerCase().includes(query)) ||
                    p.id.toLowerCase().includes(query) ||
                    (p.category && p.category.toLowerCase().includes(query))
                );
            }

            if (cat !== 'ALL') {
                result = result.filter(p => p.category === cat);
            }

            if (avail === 'AVAILABLE') {
                result = result.filter(p => p.availableUnits > 0);
            } else if (avail === 'OUT') {
                result = result.filter(p => p.availableUnits === 0);
            } else if (avail === 'MAINTENANCE') {
                result = result.filter(p => p.maintenanceUnits > 0);
            }

            if (rentable === 'RENTABLE') {
                result = result.filter(p => p.isRentable);
            } else if (rentable === 'INTERNAL') {
                result = result.filter(p => !p.isRentable);
            }

            if (stock === 'IN_STOCK') {
                result = result.filter(p => p.stockCount > 0);
            } else if (stock === 'LOW_STOCK') {
                result = result.filter(p => p.stockCount <= 2 && p.stockCount > 0);
            }

            // Sort
            if (sort === 'NAME_ASC') {
                result.sort((a, b) => a.name.localeCompare(b.name));
            } else if (sort === 'NAME_DESC') {
                result.sort((a, b) => b.name.localeCompare(a.name));
            } else if (sort === 'AVAILABLE_DESC') {
                result.sort((a, b) => (b.availableUnits || 0) - (a.availableUnits || 0));
            } else if (sort === 'STOCK_DESC') {
                result.sort((a, b) => (b.stockCount || 0) - (a.stockCount || 0));
            }

            return result;
        }

        function applyFilters() {
            renderInventoryTable();
        }

        function clearFilters() {
            document.getElementById('inventory-search').value = '';
            document.getElementById('filter-category').value = 'ALL';
            document.getElementById('filter-availability').value = 'ALL';
            document.getElementById('filter-rentable').value = 'ALL';
            document.getElementById('filter-stock').value = 'ALL';
            document.getElementById('sort-select').value = 'NAME_ASC';
            renderInventoryTable();
        }

        // View Switching (List View vs Gantt Calendar)
        function switchView(view) {
            inventoryState.activeView = view;
            if (view === 'LIST') {
                document.getElementById('view-container-list').style.display = 'block';
                document.getElementById('view-container-calendar').style.display = 'none';
                document.getElementById('btn-view-list').classList.add('active');
                document.getElementById('btn-view-calendar').classList.remove('active');
            } else {
                document.getElementById('view-container-list').style.display = 'none';
                document.getElementById('view-container-calendar').style.display = 'block';
                document.getElementById('btn-view-list').classList.remove('active');
                document.getElementById('btn-view-calendar').classList.add('active');
                renderGanttGrid();
            }
        }

        // ==============================================================
        // GANTT / CALENDAR TIMELINE ENGINE
        // ==============================================================
        function renderGanttGrid() {
            const root = document.getElementById('gantt-grid-root');
            
            // Build 12 visible days based on offset
            const startDay = new Date(BASE_DATE);
            startDay.setDate(startDay.getDate() - 4 + inventoryState.ganttStartOffset);
            startDay.setHours(0, 0, 0, 0);

            const days = [];
            for (let i = 0; i < 12; i++) {
                const d = new Date(startDay);
                d.setDate(d.getDate() + i);
                days.push(d);
            }

            const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            const d1 = days[0];
            const dLast = days[days.length - 1];
            document.getElementById('gantt-date-label').innerText = `${monthNames[d1.getMonth()]} ${d1.getDate()}, ${d1.getFullYear()} – ${monthNames[dLast.getMonth()]} ${dLast.getDate()}, ${dLast.getFullYear()}`;

            // 1. Header row
            let html = `
                <div class="gantt-days-row">
                    <div style="padding: 10px 14px; text-align: left; border-right: 1px solid var(--border-color);">
                        Serialized Fleet Asset
                    </div>
                    ${days.map(d => {
                        const isToday = d.getDate() === BASE_DATE.getDate() && d.getMonth() === BASE_DATE.getMonth();
                        return `
                            <div class="gantt-day-col ${isToday ? 'today' : ''}">
                                <div>${monthNames[d.getMonth()]} ${d.getDate()}</div>
                                <div style="font-size: 0.68rem; font-weight: normal; opacity: 0.85;">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]}</div>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;

            // 2. Unit Rows
            const timelineStartMs = days[0].getTime();
            const timelineTotalMs = 12 * 24 * 60 * 60 * 1000;

            const units = inventoryState.calendarTimeline || [];

            html += units.map(unit => {
                const statusBadgeClass = unit.status === 'AVAILABLE' ? 'badge-available' :
                    unit.status === 'WITH_CUSTOMER' ? 'badge-customer' :
                    unit.status === 'OVERDUE' ? 'badge-overdue' :
                    unit.status === 'RESERVED' ? 'badge-reserved' : 'badge-maintenance';

                // Render blocks
                const blocksHtml = (unit.blocks || []).map(b => {
                    const bStart = new Date(b.startDate).getTime();
                    const bEnd = new Date(b.endDate).getTime();

                    // Check overlap with visible timeline window
                    if (bEnd < timelineStartMs || bStart > (timelineStartMs + timelineTotalMs)) {
                        return ''; // Out of visible window
                    }

                    const clampedStart = Math.max(timelineStartMs, bStart);
                    const clampedEnd = Math.min(timelineStartMs + timelineTotalMs, bEnd);

                    const leftPct = ((clampedStart - timelineStartMs) / timelineTotalMs) * 100;
                    const widthPct = Math.max(1.5, ((clampedEnd - clampedStart) / timelineTotalMs) * 100);

                    let barClass = 'bar-active';
                    if (b.type === 'BUFFER') barClass = 'bar-buffer';
                    else if (b.status === 'OVERDUE') barClass = 'bar-overdue';
                    else if (b.status === 'RESERVED') barClass = 'bar-reserved';
                    else if (b.type === 'MAINTENANCE') barClass = 'bar-maintenance';

                    const clickData = encodeURIComponent(JSON.stringify({ ...b, unitId: unit.unitId, serialNumber: unit.serialNumber, productName: unit.productName }));

                    return `
                        <div class="gantt-bar ${barClass}" 
                             style="left: ${leftPct}%; width: ${widthPct}%;" 
                             onclick="inspectAllocation('${clickData}')" 
                             title="${b.title || b.type}">
                            ${b.title || b.type}
                        </div>
                    `;
                }).join('');

                return `
                    <div class="gantt-unit-row">
                        <div class="gantt-unit-label" title="${unit.unitId} • ${unit.productName}">
                            <div>
                                <span style="font-weight: 700; color: var(--gold-700);">${unit.unitId}</span>
                                <div style="font-size: 0.72rem; color: var(--text-muted);">${unit.serialNumber}</div>
                            </div>
                            <span class="badge-pill ${statusBadgeClass}" style="font-size: 0.65rem; padding: 2px 6px;">${unit.status}</span>
                        </div>
                        <div class="gantt-track-area">
                            ${blocksHtml}
                        </div>
                    </div>
                `;
            }).join('');

            root.innerHTML = html;
        }

        function shiftGantt(days) {
            inventoryState.ganttStartOffset += days;
            renderGanttGrid();
        }

        function resetGanttToday() {
            inventoryState.ganttStartOffset = 0;
            renderGanttGrid();
        }

        // ==============================================================
        // ALLOCATION & BUFFER INSPECTOR MODAL
        // ==============================================================
        function inspectAllocation(encodedJson) {
            const data = JSON.parse(decodeURIComponent(encodedJson));
            const modal = document.getElementById('modal-reservation-inspector');
            const title = document.getElementById('res-modal-title');
            const content = document.getElementById('res-modal-content');

            if (data.type === 'BUFFER') {
                title.innerText = `⏱️ Post-Rental Turnaround Buffer`;
                content.innerHTML = `
                    <div style="background: var(--gold-gradient-soft); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 12px; margin-bottom: 14px;">
                        <div style="font-weight: 800; color: var(--gold-700); margin-bottom: 4px;">Mandatory Turnaround Hold</div>
                        <div style="color: var(--text-main); font-size: 0.85rem;">${data.notes}</div>
                    </div>
                    <div style="display: grid; grid-template-columns: 140px 1fr; gap: 8px;">
                        <strong>Associated Order:</strong> <span>${data.orderId}</span>
                        <strong>Unit Tag:</strong> <span>${data.unitId}</span>
                        <strong>Parent Equipment:</strong> <span>${data.productName}</span>
                        <strong>Buffer Duration:</strong> <span>${data.bufferHours} Hours Non-Bookable Window</span>
                        <strong>Buffer Start:</strong> <span>${new Date(data.startDate).toLocaleString()}</span>
                        <strong>Ready For Dispatch:</strong> <span>${new Date(data.endDate).toLocaleString()}</span>
                    </div>
                `;
            } else {
                title.innerText = `📋 Booking: ${data.orderId || data.title}`;
                content.innerHTML = `
                    <div style="display: grid; grid-template-columns: 140px 1fr; gap: 8px;">
                        <strong>Customer Name:</strong> <span>${data.customerName || 'N/A'}</span>
                        <strong>Customer Email:</strong> <span>${data.customerEmail || 'N/A'}</span>
                        <strong>Phone:</strong> <span>${data.customerPhone || 'N/A'}</span>
                        <strong>Assigned Unit:</strong> <span>${data.unitId} (${data.serialNumber})</span>
                        <strong>Rental Item:</strong> <span>${data.productName}</span>
                        <strong>Booking Start:</strong> <span>${new Date(data.startDate).toLocaleString()}</span>
                        <strong>Return Due:</strong> <span>${new Date(data.endDate).toLocaleString()}</span>
                        <strong>Total Amount:</strong> <span>₹${(data.totalAmount || 0).toLocaleString()}</span>
                        <strong>Current Status:</strong> <span class="badge-pill badge-available">${data.status}</span>
                    </div>
                    ${data.notes ? `<div style="margin-top: 14px; padding: 10px; background: var(--bg-muted); border-radius: var(--radius-sm); font-size: 0.82rem; color: var(--text-muted);">${data.notes}</div>` : ''}
                `;
            }

            openModal('modal-reservation-inspector');
        }

        // ==============================================================
        // PRODUCT CRUD ACTIONS
        // ==============================================================
        function openAddProductModal() {
            openModal('modal-add-product');
        }

        async function handleCreateProduct(e) {
            e.preventDefault();
            const btn = document.getElementById('btn-submit-add');
            btn.disabled = true;
            btn.innerText = 'Provisioning...';

            const payload = {
                name: document.getElementById('add-p-name').value,
                sku: document.getElementById('add-p-sku').value,
                category: document.getElementById('add-p-category').value,
                stockCount: document.getElementById('add-p-stock').value,
                imageUrl: document.getElementById('add-p-image').value,
                description: document.getElementById('add-p-desc').value,
                dailyRate: document.getElementById('add-p-daily').value,
                hourlyRate: document.getElementById('add-p-hourly').value,
                weeklyRate: document.getElementById('add-p-weekly').value,
                securityDeposit: document.getElementById('add-p-deposit').value,
                maintenanceBufferHours: document.getElementById('add-p-buffer').value,
                isRentable: document.getElementById('add-p-rentable').checked
            };

            try {
                const res = await fetch('/api/admin/inventory/products', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const result = await res.json();
                if (result.success) {
                    alert(`✨ Success! Product "${result.product.name}" and ${payload.stockCount} serialized units were provisioned into inventory.`);
                    closeModal('modal-add-product');
                    document.getElementById('form-add-product').reset();
                    await fetchInventoryData();
                    await fetchCalendarData();
                } else {
                    alert(`Error: ${result.error || 'Failed to save product'}`);
                }
            } catch (err) {
                alert(`Network error saving product.`);
            } finally {
                btn.disabled = false;
                btn.innerText = 'Publish Asset +';
            }
        }

        function openEditProductModal(id) {
            const p = inventoryState.products.find(item => item.id === id);
            if (!p) return;

            document.getElementById('edit-p-id').value = p.id;
            document.getElementById('edit-p-name').value = p.name;
            document.getElementById('edit-p-category').value = p.category;
            document.getElementById('edit-p-stock').value = p.stockCount;
            document.getElementById('edit-p-daily').value = p.dailyRate || p.price;
            document.getElementById('edit-p-buffer').value = p.maintenanceBufferHours !== undefined ? p.maintenanceBufferHours : 4;
            document.getElementById('edit-p-deposit').value = p.securityDeposit || 0;
            document.getElementById('edit-p-desc').value = p.description || '';
            document.getElementById('edit-p-rentable').checked = p.isRentable !== false;

            openModal('modal-edit-product');
        }

        async function handleSaveEditProduct(e) {
            e.preventDefault();
            const id = document.getElementById('edit-p-id').value;
            const payload = {
                name: document.getElementById('edit-p-name').value,
                category: document.getElementById('edit-p-category').value,
                stockCount: document.getElementById('edit-p-stock').value,
                dailyRate: document.getElementById('edit-p-daily').value,
                maintenanceBufferHours: document.getElementById('edit-p-buffer').value,
                securityDeposit: document.getElementById('edit-p-deposit').value,
                description: document.getElementById('edit-p-desc').value,
                isRentable: document.getElementById('edit-p-rentable').checked
            };

            try {
                const res = await fetch(`/api/admin/inventory/products/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const result = await res.json();
                if (result.success) {
                    alert("✦ Product updated successfully!");
                    closeModal('modal-edit-product');
                    await fetchInventoryData();
                    await fetchCalendarData();
                }
            } catch (err) {
                alert("Error updating product.");
            }
        }

        // Quick Buffer Adjustment Action
        async function quickEditBuffer(productId, currentHours) {
            const input = prompt(`Configure Mandatory Post-Rental Turnaround Buffer (Hours):\n\nUnits will be non-bookable for this window following check-in:`, currentHours);
            if (input === null) return;
            const hours = parseInt(input, 10);
            if (isNaN(hours) || hours < 0) return alert("Please enter a valid positive number of hours.");

            try {
                const res = await fetch(`/api/admin/inventory/products/${productId}/buffer`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ maintenanceBufferHours: hours })
                });
                const result = await res.json();
                if (result.success) {
                    await fetchInventoryData();
                    await fetchCalendarData();
                }
            } catch (err) {
                alert("Error saving buffer configuration.");
            }
        }

        // ==============================================================
        // SERIALIZED UNITS MANAGEMENT MODAL
        // ==============================================================
        async function openUnitsModal(productId) {
            const p = inventoryState.products.find(item => item.id === productId);
            if (!p) return;

            document.getElementById('units-modal-title').innerText = `Units: ${p.name}`;
            document.getElementById('units-modal-subtitle').innerText = `SKU: ${p.sku || p.id} • ${p.category} • Total ${p.stockCount} Serialized Units`;

            const list = document.getElementById('units-modal-list');
            list.innerHTML = '<div style="padding: 20px; text-align: center;">Loading units...</div>';
            openModal('modal-manage-units');

            try {
                const res = await fetch(`/api/admin/inventory/units?productId=${productId}`);
                const data = await res.json();
                const units = data.units || [];

                if (units.length === 0) {
                    list.innerHTML = '<div style="padding: 30px; text-align: center; color: var(--text-muted);">No serialized units found for this model.</div>';
                    return;
                }

                list.innerHTML = units.map(u => {
                    const statusClass = u.status === 'AVAILABLE' ? 'badge-available' :
                        u.status === 'WITH_CUSTOMER' ? 'badge-customer' :
                        u.status === 'OVERDUE' ? 'badge-overdue' :
                        u.status === 'RESERVED' ? 'badge-reserved' : 'badge-maintenance';

                    return `
                        <div class="serial-units-card">
                            <div>
                                <div style="display: flex; align-items: center; gap: 8px;">
                                    <strong style="font-size: 0.92rem; color: var(--text-main);">${u.unitId}</strong>
                                    <span style="font-family: monospace; font-size: 0.78rem; color: var(--text-dim);">${u.serialNumber}</span>
                                    <span class="badge-pill ${statusClass}" style="font-size: 0.68rem; padding: 2px 7px;">${u.status}</span>
                                </div>
                                <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 3px;">
                                    📍 ${u.location || 'Depot Central'} • 🛠️ ${u.maintenanceStatus || 'Certified'}
                                </div>
                                ${u.customerName ? `<div style="font-size: 0.76rem; color: #3b82f6; margin-top: 2px;">Assigned to ${u.customerName} (${u.currentReservationId})</div>` : ''}
                            </div>
                            <div style="display: flex; gap: 6px;">
                                ${u.status === 'MAINTENANCE' ? `
                                    <button class="btn btn-secondary" onclick="toggleUnitMaintenance('${u.unitId}', 'AVAILABLE')" style="padding: 0.35rem 0.7rem; font-size: 0.75rem;">
                                        Mark Ready ✓
                                    </button>
                                ` : `
                                    <button class="btn btn-secondary" onclick="toggleUnitMaintenance('${u.unitId}', 'MAINTENANCE')" style="padding: 0.35rem 0.7rem; font-size: 0.75rem;">
                                        Service / Calibrate
                                    </button>
                                `}
                            </div>
                        </div>
                    `;
                }).join('');
            } catch (err) {
                list.innerHTML = '<div style="color: #ef4444; padding: 20px;">Failed to load serialized units.</div>';
            }
        }

        async function toggleUnitMaintenance(unitId, newStatus) {
            const maintenanceStatus = newStatus === 'MAINTENANCE' ? 'Workshop Diagnostics & Servicing' : 'Passed Inspection & Ready';
            try {
                const res = await fetch(`/api/admin/inventory/units/${unitId}/status`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: newStatus, maintenanceStatus })
                });
                const result = await res.json();
                if (result.success) {
                    await fetchInventoryData();
                    await fetchCalendarData();
                    closeModal('modal-manage-units');
                }
            } catch (err) {
                alert("Error toggling unit maintenance status.");
            }
        }

        // Export Ledger to CSV
        function exportLedgerCsv() {
            window.location.href = '/api/admin/reports/export-csv';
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
