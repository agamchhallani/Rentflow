// Global Reports State
        let reportsData = null;
        let activePeriod = '30days';
        let revenueChartInstance = null;
        let segmentChartInstance = null;
        let utilizationChartInstance = null;

        // Initialize on DOM load
        document.addEventListener('DOMContentLoaded', () => {
            initThemeToggle();
            fetchReports();
            window.addEventListener('storage', (e) => {
                if (e.key === 'rentique_owner_sync') fetchReports();
            });
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'visible') fetchReports();
            });
            if (typeof BroadcastChannel !== 'undefined') {
                const ch = new BroadcastChannel('rentique_orders');
                ch.onmessage = () => fetchReports();
            }
        });

        // Theme Toggle Support
        function initThemeToggle() {
            const btn = document.getElementById('theme-toggle');
            if (!btn) return;
            const saved = localStorage.getItem('rentflow_theme') || 'light';
            if (saved === 'dark') document.body.classList.add('dark-theme');
            btn.innerText = document.body.classList.contains('dark-theme') ? '🌙' : '☀️';

            btn.addEventListener('click', () => {
                document.body.classList.toggle('dark-theme');
                const isDark = document.body.classList.contains('dark-theme');
                btn.innerText = isDark ? '🌙' : '☀️';
                localStorage.setItem('rentflow_theme', isDark ? 'dark' : 'light');
                renderCharts(); // Re-render charts with updated theme colors
            });
        }

        // Period Selection
        function selectPeriod(period, btnEl) {
            activePeriod = period;
            document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
            if (btnEl) btnEl.classList.add('active');

            const customBox = document.getElementById('custom-date-box');
            if (period === 'custom') {
                customBox.classList.add('active');
            } else {
                customBox.classList.remove('active');
                fetchReports();
            }
        }

        function applyCustomDateRange() {
            const s = document.getElementById('custom-start-date').value;
            const e = document.getElementById('custom-end-date').value;
            if (!s || !e) {
                alert("Please select both start and end dates.");
                return;
            }
            if (new Date(s) > new Date(e)) {
                alert("Start date cannot be after end date.");
                return;
            }
            fetchReports();
        }

        function applySecondaryFilters() {
            fetchReports();
        }

        function resetAllFilters() {
            document.getElementById('filter-category').value = 'ALL';
            document.getElementById('filter-segment').value = 'ALL';
            selectPeriod('30days', document.querySelectorAll('.period-btn')[2]);
        }

        function refreshDashboardData() {
            fetchReports();
        }

        // Main Fetch Controller
        async function fetchReports() {
            const cat = document.getElementById('filter-category').value;
            const seg = document.getElementById('filter-segment').value;
            const s = document.getElementById('custom-start-date').value;
            const e = document.getElementById('custom-end-date').value;

            let url = `/api/admin/reports?period=${activePeriod}&category=${cat}&segment=${seg}`;
            if (activePeriod === 'custom') {
                url += `&startDate=${s}&endDate=${e}`;
            }

            try {
                const res = await fetch(url);
                const data = await res.json();
                if (data.success) {
                    reportsData = data;
                    renderKpiCards(data.kpis);
                    renderCharts();
                    renderMostRentedTable(data.mostRented);
                    renderUtilizationSection(data.utilizationData);
                    renderTopCustomersTable(data.topCustomers);
                    renderOperationsHub(data.operationsSummary);
                }
            } catch (err) {
                console.error("Error fetching reports:", err);
            }
        }

        // 1. KPI Cards
        function renderKpiCards(k) {
            if (!k) return;
            document.getElementById('kpi-revenue').innerText = '₹' + (k.totalRevenue || 0).toLocaleString();
            document.getElementById('kpi-bookings').innerText = k.totalBookings || 0;
            document.getElementById('kpi-active').innerText = k.activeRentals || 0;
            document.getElementById('kpi-utilization').innerText = (k.utilization || 0) + '%';
            document.getElementById('kpi-avg-val').innerText = '₹' + (k.avgRentalValue || 0).toLocaleString();
            document.getElementById('kpi-overdue').innerText = k.overdueRentals || 0;

            if (k.trends) {
                document.getElementById('kpi-revenue-trend').innerText = k.trends.revenue.value + ' ↑';
                document.getElementById('kpi-bookings-trend').innerText = k.trends.bookings.value + ' ↑';
                document.getElementById('kpi-active-trend').innerText = k.trends.active.value + ' ↑';
                document.getElementById('kpi-util-trend').innerText = k.trends.utilization.value + ' ↑';
                document.getElementById('kpi-avg-trend').innerText = k.trends.avgValue.value + ' ↑';
                document.getElementById('kpi-overdue-trend').innerText = k.trends.overdue.value + ' ↓';
            }
        }

        // 2. High-Precision Chart.js Visualizations
        function renderCharts() {
            if (!reportsData) return;
            const isDark = document.body.classList.contains('dark-theme');
            const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)';
            const textColor = isDark ? '#e7e5e4' : '#44403c';

            // Chart 1: Revenue Trends Line Chart
            const ctxRev = document.getElementById('revenueTrendChart');
            if (ctxRev) {
                if (revenueChartInstance) revenueChartInstance.destroy();
                
                const series = reportsData.revenueTrendSeries || {
                    labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'],
                    currentPeriod: [12000, 15000, 11000, 14000, 18000, 16000, 22000],
                    previousPeriod: [10000, 12000, 9500, 11500, 15000, 13000, 19000]
                };

                revenueChartInstance = new Chart(ctxRev, {
                    type: 'line',
                    data: {
                        labels: series.labels,
                        datasets: [
                            {
                                label: 'Selected Period (₹)',
                                data: series.currentPeriod,
                                borderColor: '#d4af37',
                                backgroundColor: 'rgba(212, 175, 55, 0.12)',
                                fill: true,
                                tension: 0.35,
                                borderWidth: 2.5,
                                pointBackgroundColor: '#d4af37',
                                pointBorderColor: '#ffffff',
                                pointHoverRadius: 6
                            },
                            {
                                label: 'Previous Baseline (₹)',
                                data: series.previousPeriod,
                                borderColor: 'rgba(168, 162, 158, 0.65)',
                                borderDash: [5, 5],
                                fill: false,
                                tension: 0.35,
                                borderWidth: 1.8,
                                pointRadius: 2
                            }
                        ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        interaction: { intersect: false, mode: 'index' },
                        plugins: {
                            legend: {
                                labels: { color: textColor, font: { family: 'Plus Jakarta Sans', size: 11 } }
                            },
                            tooltip: {
                                callbacks: {
                                    label: function(c) {
                                        return `${c.dataset.label}: ₹${c.parsed.y.toLocaleString()}`;
                                    }
                                }
                            }
                        },
                        scales: {
                            x: {
                                grid: { color: gridColor },
                                ticks: { color: textColor, font: { family: 'Plus Jakarta Sans', size: 10 } }
                            },
                            y: {
                                grid: { color: gridColor },
                                ticks: {
                                    color: textColor,
                                    font: { family: 'Plus Jakarta Sans', size: 10 },
                                    callback: v => '₹' + v.toLocaleString()
                                }
                            }
                        }
                    }
                });
            }

            // Chart 2: Customer Segment Doughnut
            const ctxSeg = document.getElementById('segmentDonutChart');
            if (ctxSeg) {
                if (segmentChartInstance) segmentChartInstance.destroy();
                const segs = reportsData.revenueBreakdown ? reportsData.revenueBreakdown.bySegment : {
                    'VIP Luxe Member': 59620,
                    'Corporate Client': 23600,
                    'Standard Retail': 12000
                };

                segmentChartInstance = new Chart(ctxSeg, {
                    type: 'doughnut',
                    data: {
                        labels: Object.keys(segs),
                        datasets: [{
                            data: Object.values(segs),
                            backgroundColor: ['#d4af37', '#3b82f6', '#94a3b8'],
                            borderWidth: 2,
                            borderColor: isDark ? '#1a1612' : '#ffffff'
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                position: 'bottom',
                                labels: { color: textColor, font: { family: 'Plus Jakarta Sans', size: 11 }, padding: 12 }
                            },
                            tooltip: {
                                callbacks: {
                                    label: function(c) {
                                        return ` ${c.label}: ₹${c.parsed.toLocaleString()}`;
                                    }
                                }
                            }
                        },
                        cutout: '68%'
                    }
                });
            }

            // Chart 3: Fleet Status Doughnut
            const ctxUtil = document.getElementById('utilizationDonutChart');
            if (ctxUtil) {
                if (utilizationChartInstance) utilizationChartInstance.destroy();
                const u = reportsData.utilizationData || {
                    availableUnits: 27,
                    rentedUnits: 2,
                    maintenanceUnits: 3
                };

                utilizationChartInstance = new Chart(ctxUtil, {
                    type: 'doughnut',
                    data: {
                        labels: ['Available', 'With Customer', 'Maintenance'],
                        datasets: [{
                            data: [u.availableUnits || 27, u.rentedUnits || 2, u.maintenanceUnits || 3],
                            backgroundColor: ['#10b981', '#3b82f6', '#f59e0b'],
                            borderWidth: 2,
                            borderColor: isDark ? '#1a1612' : '#ffffff'
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: { display: false },
                            tooltip: {
                                callbacks: {
                                    label: function(c) {
                                        return ` ${c.label}: ${c.parsed} units`;
                                    }
                                }
                            }
                        },
                        cutout: '72%'
                    }
                });
            }
        }

        // 3. Most Rented Table
        function renderMostRentedTable(list) {
            const tbody = document.getElementById('most-rented-table-body');
            if (!list || list.length === 0) {
                tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 30px; color: var(--text-muted);">No rental bookings match the selected filters.</td></tr>`;
                return;
            }

            tbody.innerHTML = list.map(item => {
                const rankClass = item.rank === 1 ? 'top-1' : item.rank === 2 ? 'top-2' : item.rank === 3 ? 'top-3' : '';
                return `
                    <tr>
                        <td style="text-align: center;">
                            <span class="rank-badge ${rankClass}">#${item.rank}</span>
                        </td>
                        <td>
                            <div class="product-cell">
                                <img src="${item.imageUrl || 'https://cdn.21st.dev/assets/mirror/31/31ee902b46038d690f949a8be82c4b5673d554eac7456974c04950d78b4efe3d.jpg'}" alt="${item.name}" class="product-thumb">
                                <div>
                                    <div style="font-weight: 700; color: var(--text-main);">${item.name}</div>
                                    <div style="font-size: 0.74rem; color: var(--text-muted);">ID: PRD-00${item.id}</div>
                                </div>
                            </div>
                        </td>
                        <td>
                            <span class="badge-pill badge-std">${item.category}</span>
                        </td>
                        <td style="text-align: center; font-weight: 700;">
                            ${item.bookings} orders
                        </td>
                        <td style="text-align: center; color: var(--text-muted);">
                            ${item.rentalDays} days
                        </td>
                        <td style="text-align: right; font-weight: 800; color: var(--gold-700);">
                            ₹${item.revenue.toLocaleString()}
                        </td>
                        <td style="text-align: center;">
                            <span class="badge-pill" style="background: rgba(16, 185, 129, 0.12); color: #10b981;">
                                ● Active Catalog
                            </span>
                        </td>
                    </tr>
                `;
            }).join('');
        }

        // 4. Utilization Section
        function renderUtilizationSection(u) {
            if (!u) return;
            document.getElementById('util-count-available').innerText = `${u.availableUnits || 0} units`;
            document.getElementById('util-count-rented').innerText = `${u.rentedUnits || 0} units`;
            document.getElementById('util-count-maintenance').innerText = `${u.maintenanceUnits || 0} units`;

            const catList = document.getElementById('category-utilization-list');
            if (!u.categoryBreakdown) return;

            catList.innerHTML = Object.values(u.categoryBreakdown).map(cat => {
                return `
                    <div>
                        <div style="display: flex; justify-content: space-between; font-size: 0.82rem; margin-bottom: 2px;">
                            <span style="font-weight: 600;">${cat.category}</span>
                            <strong>${cat.utilization}% (${cat.rentedUnits}/${cat.totalUnits} active)</strong>
                        </div>
                        <div class="util-bar-bg">
                            <div class="util-bar-fill" style="width: ${cat.utilization}%;"></div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // 5. Top Customers Table
        function renderTopCustomersTable(list) {
            const tbody = document.getElementById('top-customers-table-body');
            if (!list || list.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 30px; color: var(--text-muted);">No client activity recorded in this period.</td></tr>`;
                return;
            }

            tbody.innerHTML = list.map(c => {
                const segBadge = c.segment === 'VIP Luxe Member' ? 'badge-vip' : c.segment === 'Corporate Client' ? 'badge-corp' : 'badge-std';
                return `
                    <tr>
                        <td style="font-weight: 700;">
                            ${c.name}
                        </td>
                        <td>
                            <span class="badge-pill ${segBadge}">${c.segment}</span>
                        </td>
                        <td style="text-align: center; font-weight: 700;">
                            ${c.bookings} bookings
                        </td>
                        <td>
                            <span style="font-size: 0.8rem; color: var(--text-muted);">${c.favoriteCategory}</span>
                        </td>
                        <td style="text-align: right; font-weight: 800; color: var(--gold-700);">
                            ₹${c.totalSpend.toLocaleString()}
                        </td>
                        <td style="text-align: center;">
                            <span class="badge-pill" style="background: rgba(212, 175, 55, 0.12); color: var(--gold-700);">
                                Verified Client
                            </span>
                        </td>
                    </tr>
                `;
            }).join('');
        }

        function sortCustomers(field) {
            if (!reportsData || !reportsData.topCustomers) return;
            const sorted = [...reportsData.topCustomers];
            if (field === 'spend') {
                sorted.sort((a, b) => b.totalSpend - a.totalSpend);
            } else {
                sorted.sort((a, b) => b.bookings - a.bookings);
            }
            renderTopCustomersTable(sorted);
        }

        // 6. Operations Hub
        function renderOperationsHub(ops) {
            if (!ops) return;
            document.getElementById('ops-completed').innerText = ops.completedRentals || 0;
            document.getElementById('ops-active').innerText = ops.activeRentals || 0;
            document.getElementById('ops-returns').innerText = ops.upcomingReturns || 0;
            document.getElementById('ops-overdue').innerText = ops.overdueRentals || 0;
            document.getElementById('ops-deposits').innerText = '₹' + (ops.totalDepositsHeld || 0).toLocaleString();
            document.getElementById('ops-pending').innerText = '₹' + (ops.totalPendingBalance || 0).toLocaleString();
        }

        // 7. Export Handlers
        function openExportModal() {
            document.getElementById('modal-export').classList.add('active');
        }

        function closeExportModal() {
            document.getElementById('modal-export').classList.remove('active');
        }

        function downloadCsvExport() {
            const cat = document.getElementById('filter-category').value;
            const seg = document.getElementById('filter-segment').value;
            window.location.href = `/api/admin/reports/export-csv?category=${cat}&segment=${seg}`;
            closeExportModal();
        }

        function downloadJsonExport() {
            if (!reportsData) return;
            const blob = new Blob([JSON.stringify(reportsData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `rentflow-analytics-${activePeriod}-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
            closeExportModal();
        }

        function printExecutiveReport() {
            closeExportModal();
            setTimeout(() => {
                window.print();
            }, 300);
        }
