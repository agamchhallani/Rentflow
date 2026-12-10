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

// Table, filter, Gantt calendar, modal CRUD, and CSV export handlers live in:
// /js/owner/inventory-table.js, /js/owner/inventory-gantt.js, /js/owner/inventory-modals.js

if (typeof window !== 'undefined' && window.RentiqueOwnerSync) {
    window.RentiqueOwnerSync.onOrderUpdate(async function () {
        if (typeof fetchInventoryData === 'function') await fetchInventoryData();
        if (typeof fetchCalendarData === 'function') await fetchCalendarData();
    });
}

