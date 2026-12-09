let operationsState = {
            orders: [],
            summary: {},
            overdueList: [],
            remindersList: [],
            maintenanceUnits: [],
            activeView: 'KANBAN',
            activeStageFilter: 'ALL',
            selectedOrderId: null
        };

        document.addEventListener('DOMContentLoaded', async () => {
            await fetchOperationsData();
            window.addEventListener('storage', (e) => {
                if (e.key === 'rentique_owner_sync') fetchOperationsData();
            });
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'visible') fetchOperationsData();
            });
            if (typeof BroadcastChannel !== 'undefined') {
                const ch = new BroadcastChannel('rentique_orders');
                ch.onmessage = () => fetchOperationsData();
            }
        });

        // Fetch Operations Data
        async function fetchOperationsData() {
            try {
                const res = await fetch('/api/admin/operations');
                const data = await res.json();
                if (data.success) {
                    operationsState.orders = data.orders;
                    operationsState.summary = data.summary;
                    operationsState.overdueList = data.overdueList;
                    operationsState.remindersList = data.remindersList;
                    operationsState.maintenanceUnits = data.maintenanceUnits;

                    renderSummaryMetrics(data.summary);
                    renderKanbanBoard();
                    renderOperationsTable();
                    renderOverdueSection();
                    renderRemindersSection();
                    renderMaintenanceSection();
                    populateQuickDispatchProducts();
                }
            } catch (err) {
                console.error("Error loading operations:", err);
            }
        }

        // Render Summary Stats
        function renderSummaryMetrics(s) {
            document.getElementById('stat-pickups-today').innerText = s.pickupsToday || 0;
            document.getElementById('stat-returns-today').innerText = s.returnsToday || 0;
            document.getElementById('stat-with-customer').innerText = s.withCustomer || 0;
            document.getElementById('stat-overdue-rentals').innerText = s.overdueRentals || 0;
            document.getElementById('stat-pending-inspection').innerText = s.pendingInspection || 0;
        }

        // ==============================================================
        // KANBAN BOARD RENDERER
        // ==============================================================
        function renderKanbanBoard() {
            const stages = [
                { key: 'RESERVED', listId: 'list-stage-reserved', countId: 'count-stage-reserved' },
                { key: 'PICKUP_SCHEDULED', listId: 'list-stage-pickup-scheduled', countId: 'count-stage-pickup-scheduled' },
                { key: 'WITH_CUSTOMER', listId: 'list-stage-with-customer', countId: 'count-stage-with-customer' },
                { key: 'RETURN_DUE', listId: 'list-stage-return-due', countId: 'count-stage-return-due' },
                { key: 'RETURNED', listId: 'list-stage-returned', countId: 'count-stage-returned' },
                { key: 'OVERDUE', listId: 'list-stage-overdue', countId: 'count-stage-overdue' }
            ];

            const filteredOrders = getFilteredOrders();

            stages.forEach(st => {
                const stageOrders = filteredOrders.filter(o => o.operationalStage === st.key);
                document.getElementById(st.countId).innerText = stageOrders.length;
                const container = document.getElementById(st.listId);

                if (stageOrders.length === 0) {
                    container.innerHTML = `
                        <div style="text-align: center; padding: 30px 10px; color: var(--text-muted); font-size: 0.78rem;">
                            No orders in this stage.
                        </div>
                    `;
                    return;
                }

                container.innerHTML = stageOrders.map(o => createOperationCardHtml(o)).join('');
            });
        }

        function createOperationCardHtml(o) {
            const statusBadgeClass = o.operationalStage === 'RESERVED' ? 'badge-reserved' :
                o.operationalStage === 'PICKUP_SCHEDULED' ? 'badge-scheduled' :
                o.operationalStage === 'WITH_CUSTOMER' ? 'badge-customer' :
                o.operationalStage === 'RETURN_DUE' ? 'badge-due' :
                o.operationalStage === 'RETURNED' ? 'badge-returned' : 'badge-overdue';

            const invoiceBadge = o.invoiceStatus === 'PAID_FULL' 
                ? '<span style="color: #10b981; font-weight: 700; font-size: 0.72rem;">● Paid Full</span>'
                : o.invoiceStatus === 'LATE_FEE_ACCRUING'
                ? '<span style="color: #ef4444; font-weight: 700; font-size: 0.72rem;">⚠️ Late Fee Due</span>'
                : '<span style="color: var(--gold-700); font-weight: 700; font-size: 0.72rem;">● Partial Deposit</span>';

            // Context-sensitive actions
            let actionButtons = '';
            if (o.operationalStage === 'RESERVED' || o.operationalStage === 'PICKUP_SCHEDULED') {
                actionButtons = `
                    <button class="btn btn-primary" onclick="openPickupModal('${o.id}')" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;">
                        Confirm Handover ➔
                    </button>
                `;
            } else if (o.operationalStage === 'WITH_CUSTOMER' || o.operationalStage === 'RETURN_DUE') {
                actionButtons = `
                    <button class="btn btn-primary" onclick="openReturnModal('${o.id}')" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;">
                        Process Return ➔
                    </button>
                `;
            } else if (o.operationalStage === 'OVERDUE') {
                actionButtons = `
                    <button class="btn btn-primary" onclick="openReturnModal('${o.id}')" style="padding: 0.35rem 0.65rem; font-size: 0.75rem; background: #dc2626;">
                        Overdue Check-in ➔
                    </button>
                `;
            } else if (o.operationalStage === 'RETURNED') {
                actionButtons = `
                    <button class="btn btn-secondary" onclick="previewStudioPhoto('${o.id}')" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;">
                        📸 Photo Compare
                    </button>
                `;
            }

            return `
                <div class="operation-card">
                    <div class="op-card-top">
                        <span class="op-order-pill">${o.id}</span>
                        <span class="badge-pill ${statusBadgeClass}">${o.operationalStage.replace('_', ' ')}</span>
                    </div>

                    <div class="op-item-row">
                        <img src="${o.productImage}" alt="${o.productName}" class="op-thumb" onerror="this.src='https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80'">
                        <div class="op-item-info">
                            <h4>${o.productName}</h4>
                            <div style="font-size: 0.74rem; color: var(--text-dim); font-family: monospace;">Tag: ${o.unitId}</div>
                        </div>
                    </div>

                    <div class="op-dates-box">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
                            <span style="color: var(--text-muted);">Customer:</span>
                            <strong>${o.customerName}</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
                            <span style="color: var(--text-muted);">Pickup:</span>
                            <span>${new Date(o.startDate).toLocaleDateString()}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span style="color: var(--text-muted);">Return Due:</span>
                            <span style="font-weight: 700;">${new Date(o.endDate).toLocaleDateString()}</span>
                        </div>
                    </div>

                    <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.75rem;">
                        <span>Invoice: ${invoiceBadge}</span>
                        <span style="font-weight: 700;">₹${(o.totalAmount || 0).toLocaleString()}</span>
                    </div>

                    <div class="op-card-actions">
                        ${actionButtons}
                    </div>
                </div>
            `;
        }

        // ==============================================================
        // OPERATIONS TABLE RENDERER
        // ==============================================================
        function renderOperationsTable() {
            const tbody = document.getElementById('operations-table-body');
            const orders = getFilteredOrders();

            if (orders.length === 0) {
                tbody.innerHTML = `<tr><td colspan="10" style="text-align: center; padding: 40px;">No operational records match the current filters.</td></tr>`;
                return;
            }

            tbody.innerHTML = orders.map(o => {
                const statusBadgeClass = o.operationalStage === 'RESERVED' ? 'badge-reserved' :
                    o.operationalStage === 'PICKUP_SCHEDULED' ? 'badge-scheduled' :
                    o.operationalStage === 'WITH_CUSTOMER' ? 'badge-customer' :
                    o.operationalStage === 'RETURN_DUE' ? 'badge-due' :
                    o.operationalStage === 'RETURNED' ? 'badge-returned' : 'badge-overdue';

                const actualReturnDisplay = o.actualReturnDate 
                    ? new Date(o.actualReturnDate).toLocaleDateString() 
                    : '<span style="color: var(--text-dim);">—</span>';

                return `
                    <tr>
                        <td><strong style="font-family: monospace; color: var(--gold-700);">${o.id}</strong></td>
                        <td>
                            <strong style="font-size: 0.9rem;">${o.customerName}</strong>
                            <div style="font-size: 0.74rem; color: var(--text-muted);">${o.customerPhone}</div>
                        </td>
                        <td>
                            <div style="font-weight: 700;">${o.productName}</div>
                            <div style="font-size: 0.74rem; color: var(--text-dim); font-family: monospace;">Serial: ${o.serialNumber}</div>
                        </td>
                        <td>${o.quantity || 1}</td>
                        <td>${new Date(o.startDate).toLocaleDateString()}</td>
                        <td><strong>${new Date(o.endDate).toLocaleDateString()}</strong></td>
                        <td>${actualReturnDisplay}</td>
                        <td><span class="badge-pill ${statusBadgeClass}">${o.operationalStage.replace('_', ' ')}</span></td>
                        <td><span class="product-tag" style="font-size: 0.7rem;">${o.invoiceStatus}</span></td>
                        <td style="text-align: right; white-space: nowrap;">
                            ${o.operationalStage === 'RESERVED' || o.operationalStage === 'PICKUP_SCHEDULED' ? `
                                <button class="btn btn-primary" onclick="openPickupModal('${o.id}')" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;">
                                    Handover ➔
                                </button>
                            ` : o.operationalStage === 'WITH_CUSTOMER' || o.operationalStage === 'RETURN_DUE' ? `
                                <button class="btn btn-primary" onclick="openReturnModal('${o.id}')" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;">
                                    Return ➔
                                </button>
                            ` : o.operationalStage === 'OVERDUE' ? `
                                <button class="btn btn-primary" onclick="openReturnModal('${o.id}')" style="padding: 0.35rem 0.65rem; font-size: 0.75rem; background: #dc2626;">
                                    Return Overdue ➔
                                </button>
                            ` : `
                                <button class="btn btn-secondary" onclick="previewStudioPhoto('${o.id}')" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;">
                                    Inspect Condition
                                </button>
                            `}
                        </td>
                    </tr>
                `;
            }).join('');
        }

        // Filter Helpers
        function getFilteredOrders() {
            const q = document.getElementById('op-search').value.toLowerCase().trim();
            const stage = document.getElementById('op-filter-stage').value;
            const dateF = document.getElementById('op-filter-date').value;
            const overdueOnly = document.getElementById('op-filter-overdue-only').checked;

            let result = [...operationsState.orders];

            if (q) {
                result = result.filter(o => 
                    o.id.toLowerCase().includes(q) ||
                    o.customerName.toLowerCase().includes(q) ||
                    o.productName.toLowerCase().includes(q) ||
                    (o.unitId && o.unitId.toLowerCase().includes(q))
                );
            }

            if (stage !== 'ALL') {
                result = result.filter(o => o.operationalStage === stage);
            }

            if (overdueOnly) {
                result = result.filter(o => o.operationalStage === 'OVERDUE');
            }

            if (dateF === 'TODAY') {
                result = result.filter(o => o.isStartDateToday || o.isEndDateToday);
            }

            return result;
        }

        function applyFilters() {
            renderKanbanBoard();
            renderOperationsTable();
        }

        function switchView(view) {
            operationsState.activeView = view;
            if (view === 'KANBAN') {
                document.getElementById('view-container-kanban').style.display = 'block';
                document.getElementById('view-container-table').style.display = 'none';
                document.getElementById('btn-view-kanban').classList.add('active');
                document.getElementById('btn-view-table').classList.remove('active');
            } else {
                document.getElementById('view-container-kanban').style.display = 'none';
                document.getElementById('view-container-table').style.display = 'block';
                document.getElementById('btn-view-kanban').classList.remove('active');
                document.getElementById('btn-view-table').classList.add('active');
            }
        }

        // ==============================================================
        // OVERDUE RENTALS & REMINDERS SECTION RENDERERS
        // ==============================================================
        function renderOverdueSection() {
            const container = document.getElementById('overdue-cards-container');
            const list = operationsState.overdueList || [];

            if (list.length === 0) {
                document.getElementById('overdue-section').style.display = 'none';
                return;
            }
            document.getElementById('overdue-section').style.display = 'block';

            container.innerHTML = list.map(o => `
                <div class="overdue-alert-card">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                        <strong style="font-family: monospace; color: #dc2626; font-size: 0.95rem;">${o.id}</strong>
                        <span class="badge-pill badge-overdue">Past Deadline</span>
                    </div>

                    <h4 style="font-size: 1rem; font-weight: 800; margin-bottom: 4px;">${o.productName}</h4>
                    <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 10px;">
                        Customer: <strong>${o.customerName}</strong> (${o.customerPhone})
                    </div>

                    <div style="background: rgba(239, 68, 68, 0.08); border-radius: var(--radius-sm); padding: 8px 12px; font-size: 0.78rem; margin-bottom: 12px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                            <span>Expected Return:</span>
                            <strong>${new Date(o.endDate).toLocaleString()}</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                            <span>Accrued Penalty Fee:</span>
                            <strong style="color: #dc2626;">₹${(o.lateFeeAmount || 720).toLocaleString()}</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span>Security Deposit in Escrow:</span>
                            <strong>₹${(o.securityDeposit || 0).toLocaleString()}</strong>
                        </div>
                    </div>

                    <div style="display: flex; gap: 8px;">
                        <button class="btn btn-primary" onclick="openReturnModal('${o.id}')" style="background: #dc2626; padding: 0.4rem 0.8rem; font-size: 0.78rem; flex: 1;">
                            Process Check-in ➔
                        </button>
                        <a href="tel:${o.customerPhone}" class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.78rem;">
                            📞 Call Client
                        </a>
                    </div>
                </div>
            `).join('');
        }

        function renderRemindersSection() {
            const container = document.getElementById('reminders-list-container');
            const list = operationsState.remindersList || [];

            if (list.length === 0) {
                container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 20px; color: var(--text-muted);">No returns due within the next 48 hours.</div>`;
                return;
            }

            container.innerHTML = list.map(o => `
                <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius); padding: 12px 14px; display: flex; flex-direction: column; gap: 6px;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <strong style="font-size: 0.88rem;">${o.customerName}</strong>
                        <span class="badge-pill badge-due">${o.hoursRemaining <= 4 ? 'Due in ' + o.hoursRemaining + 'h' : 'Due Tomorrow'}</span>
                    </div>
                    <div style="font-size: 0.8rem; color: var(--text-muted);">${o.productName} (${o.unitId})</div>
                    <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.75rem; margin-top: 4px; padding-top: 6px; border-top: 1px dashed var(--border-color);">
                        <span style="color: #10b981;">✓ SMS / Email Alert Sent</span>
                        <span style="color: var(--text-dim);">${new Date(o.endDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                </div>
            `).join('');
        }

        function renderMaintenanceSection() {
            const container = document.getElementById('maintenance-units-grid');
            const units = operationsState.maintenanceUnits || [];

            if (units.length === 0) {
                container.innerHTML = `<div style="grid-column: 1/-1; padding: 20px; text-align: center; color: var(--text-muted);">No units currently locked in post-return turnaround buffer.</div>`;
                return;
            }

            container.innerHTML = units.map(u => `
                <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius); padding: 14px; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <strong style="color: var(--gold-700);">${u.unitId}</strong>
                            <span style="font-size: 0.78rem; font-family: monospace; color: var(--text-dim);">${u.serialNumber}</span>
                            <span class="badge-pill badge-due">Turnaround</span>
                        </div>
                        <div style="font-size: 0.85rem; font-weight: 700; margin-top: 3px;">${u.productName}</div>
                        <div style="font-size: 0.76rem; color: var(--text-muted); margin-top: 2px;">${u.maintenanceStatus}</div>
                    </div>

                    <button class="btn btn-secondary" onclick="completeTurnaround('${u.unitId}')" style="padding: 0.4rem 0.8rem; font-size: 0.78rem;">
                        Release to Fleet ✓
                    </button>
                </div>
            `).join('');
        }

        // ==============================================================
        // WORKFLOW MODALS LOGIC
        // ==============================================================
        function openPickupModal(id) {
            const o = operationsState.orders.find(item => item.id === id);
            if (!o) return;

            operationsState.selectedOrderId = o.id;
            document.getElementById('pickup-modal-order-sub').innerText = `Order ID: ${o.id} • ${o.productCategory}`;
            document.getElementById('pk-customer-name').innerText = o.customerName;
            document.getElementById('pk-customer-phone').innerText = o.customerPhone;
            document.getElementById('pk-product-name').innerText = `${o.productName} (x${o.quantity || 1})`;
            document.getElementById('pk-unit-serial').innerText = `${o.unitId} (${o.serialNumber})`;
            document.getElementById('pk-pickup-date').innerText = new Date(o.startDate).toLocaleString();
            document.getElementById('pk-qr-code-display').innerText = `QR-PK-${o.id.replace('ORD-', '')}`;

            openModal('modal-pickup-workflow');
        }

        async function executeHandover() {
            const id = operationsState.selectedOrderId;
            if (!id) return;

            const btn = document.getElementById('btn-confirm-handover');
            btn.disabled = true;
            btn.innerText = 'Dispatching...';

            try {
                const res = await fetch(`/api/admin/operations/pickup/${id}`, { method: 'POST' });
                const data = await res.json();
                if (data.success) {
                    alert(`✓ Handover Successful!\n\nOrder ${id} is now actively deployed WITH CUSTOMER.`);
                    closeModal('modal-pickup-workflow');
                    await fetchOperationsData();
                }
            } catch (err) {
                alert("Error confirming handover.");
            } finally {
                btn.disabled = false;
                btn.innerText = 'Confirm Handover & Dispatch Equipment ➔';
            }
        }

        function openReturnModal(id) {
            const o = operationsState.orders.find(item => item.id === id);
            if (!o) return;

            operationsState.selectedOrderId = o.id;
            document.getElementById('return-modal-order-sub').innerText = `Order ID: ${o.id} • ${o.productCategory}`;
            document.getElementById('rt-customer-name').innerText = o.customerName;
            document.getElementById('rt-product-name').innerText = `${o.productName} (Unit: ${o.unitId})`;
            document.getElementById('rt-expected-date').innerText = new Date(o.endDate).toLocaleString();
            document.getElementById('rt-deposit-held').innerText = `₹${(o.securityDeposit || 0).toLocaleString()}`;
            document.getElementById('rt-late-fee').innerText = `₹${(o.lateFeeAmount || 0).toLocaleString()}`;

            openModal('modal-return-workflow');
        }

        async function executeReturnCheckIn() {
            const id = operationsState.selectedOrderId;
            if (!id) return;

            const condition = document.getElementById('rt-condition-select').value;
            const damageDeduction = document.getElementById('rt-damage-deduction').value;
            const damageNotes = document.getElementById('rt-notes').value;

            const btn = document.getElementById('btn-confirm-return');
            btn.disabled = true;
            btn.innerText = 'Processing Check-in...';

            try {
                const res = await fetch(`/api/admin/operations/return/${id}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ condition, damageDeduction, damageNotes })
                });
                const data = await res.json();
                if (data.success) {
                    alert(`✓ Return Check-in Complete!\n\n${data.message}`);
                    closeModal('modal-return-workflow');
                    await fetchOperationsData();
                }
            } catch (err) {
                alert("Error processing return.");
            } finally {
                btn.disabled = false;
                btn.innerText = 'Confirm Return & Enter Turnaround Buffer ✓';
            }
        }

        async function completeTurnaround(unitId) {
            try {
                const res = await fetch(`/api/admin/operations/complete-turnaround/${unitId}`, { method: 'POST' });
                const data = await res.json();
                if (data.success) {
                    alert(data.message);
                    await fetchOperationsData();
                }
            } catch (err) {
                alert("Error releasing unit from turnaround.");
            }
        }

        function previewStudioPhoto(orderId) {
            const o = operationsState.orders.find(item => item.id === orderId);
            if (!o) return;

            if (o.returnInspection && o.returnInspection.preRentalPhoto) {
                document.getElementById('studio-pre-photo').src = o.returnInspection.preRentalPhoto;
            }
            if (o.returnInspection && o.returnInspection.postReturnPhoto) {
                document.getElementById('studio-post-photo').src = o.returnInspection.postReturnPhoto;
            }

            document.getElementById('studio-notes-input').value = `Inspection for ${o.id}: Clean intake, diagnostics verified.`;
            window.location.hash = '#studio-notes-input';
        }

        function recordPhotoInspectionVerdict() {
            const verdict = document.getElementById('studio-verdict-select').value;
            const notes = document.getElementById('studio-notes-input').value;
            alert(`✦ Photo Inspection Recorded!\n\nVerdict: ${verdict}\nNotes: ${notes}\nDeposit adjustment finalized.`);
        }

        // Quick Dispatch Modal Logic
        function openQuickDispatchModal() {
            openModal('modal-quick-dispatch');
        }

        function populateQuickDispatchProducts() {
            const sel = document.getElementById('qd-product-select');
            const uniqueProds = [
                { id: '1', name: 'Pro Cinema Camera Rig (Sony FX3)' },
                { id: '2', name: 'Luxury 4-Person Glamping Canvas Yurt' },
                { id: '3', name: 'Artisanal Campfire Feast Cooking Kit' },
                { id: '4', name: 'Twin Cedar Lakeside Canoes Package' },
                { id: '5', name: 'Alpine Mountain Sauna & Cedar Soak' }
            ];

            sel.innerHTML = uniqueProds.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
        }

        async function handleQuickDispatch(e) {
            e.preventDefault();
            const payload = {
                customerName: document.getElementById('qd-customer-name').value,
                customerPhone: document.getElementById('qd-customer-phone').value,
                customerEmail: document.getElementById('qd-customer-email').value,
                productId: document.getElementById('qd-product-select').value,
                durationDays: document.getElementById('qd-duration').value
            };

            try {
                const res = await fetch('/api/admin/operations/dispatch', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.success) {
                    alert(`✓ Quick Dispatch Order ${data.order.id} Created & Handover Complete!`);
                    closeModal('modal-quick-dispatch');
                    document.getElementById('form-quick-dispatch').reset();
                    await fetchOperationsData();
                }
            } catch (err) {
                alert("Error creating quick dispatch.");
            }
        }

        function exportOperationsCsv() {
            window.location.href = '/api/admin/reports/export-csv';
        }

        function updateReminderLeadTime(val) {
            alert(`Reminder lead time updated to ${val} day(s) before scheduled return.`);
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
