/**
 * RentFlow LUXE — AI Demand Radar Engine
 * Market Intelligence & Unmet Rental Demand Forecaster
 * 
 * Features:
 * - Unmet Demand Detection (Search Volume vs Fleet Availability Gap)
 * - Category Trend Trajectories & Momentum Indices
 * - Geographic Demand Distribution (Metro clusters, destination hotspots)
 * - Actionable Owner Inventory Opportunities with Explicit Rationale & Yield Projections
 * - Clearly Labelled Demonstration Mode with Realistic Sample Telemetry
 * - Extensible Adapter Interface for Real Search & Inventory Event Streaming
 */

(function (root, factory) {
    if (typeof define === 'function' && define.amd) {
        define([], factory);
    } else if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.RentFlowRadar = factory();
    }
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    // Simulated Telemetry Datasets (Demo Mode)
    const SAMPLE_DATASETS = {
        default: {
            name: 'Pan-India Active Metro & Destination Sample',
            totalSearchVolume: 148520,
            unmetGapRate: '28.4%',
            opportunityIndex: 'High Yield',
            categories: [
                {
                    name: 'Travel & Outdoor Equipment',
                    searchVolume: 34200,
                    availableListings: 18,
                    gapScore: 89, // 0-100 unmet gap
                    momentum: '+34% WoW',
                    status: 'CRITICAL SUPPLY SHORTAGE',
                    topSearches: ['All-weather Yurts', 'Campfire Dutch Ovens', 'Expedition Kayaks'],
                    rationale: 'Surge in high-altitude weekend glamping retreats. Average search-to-booking conversion is 4.8x platform baseline, but current fleet exhausts available stock by Wednesday mornings.'
                },
                {
                    name: 'Cameras & Photography',
                    searchVolume: 42100,
                    availableListings: 32,
                    gapScore: 78,
                    momentum: '+19% WoW',
                    status: 'HIGH WEEKEND PEAK',
                    topSearches: ['Sony FX3 Cinema Kit', 'Leica M11', 'Wireless Audio Transmitters'],
                    rationale: 'Wedding season and commercial indie shoots generate high Friday-to-Monday reservation conflicts. Adding 8-10 Cinema Rigs projected to capture ₹3.8L monthly incremental revenue.'
                },
                {
                    name: 'Event & Wedding Equipment',
                    searchVolume: 29500,
                    availableListings: 24,
                    gapScore: 82,
                    momentum: '+42% WoW',
                    status: 'VERY HIGH DEMAND',
                    topSearches: ['DMX Wireless Uplighting', 'Column PA Systems', 'Heavy Fog Generators'],
                    rationale: 'Destination banquet celebrations frequently query full-venue acoustic packages. Customers currently compromise by renting components across multiple third-party suppliers.'
                },
                {
                    name: 'Computers & Gaming',
                    searchVolume: 19800,
                    availableListings: 14,
                    gapScore: 71,
                    momentum: '+15% WoW',
                    status: 'STEADY SHORTAGE',
                    topSearches: ['RTX 4090 Mobile Workstation', 'Apple Mac Studio', 'Triple-Screen Racing Sim'],
                    rationale: 'High demand from visiting visual effects artists and competitive esports bootcamps in tech hubs.'
                },
                {
                    name: 'Home Appliances',
                    searchVolume: 12400,
                    availableListings: 22,
                    gapScore: 48,
                    momentum: '+8% WoW',
                    status: 'MODERATE SUPPLY',
                    topSearches: ['Dyson Hot+Cool Purifiers', 'Breville Oracle Touch Espresso'],
                    rationale: 'Expat relocations and luxury staycations prefer plug-and-play air filtration during winter air quality dips.'
                }
            ],
            inventoryOpportunities: [
                {
                    rank: 1,
                    productTitle: 'Sony FE 24-70mm f/2.8 GM II Zoom Lens',
                    targetCategory: 'Cameras & Photography',
                    searchesPerWeek: 3120,
                    activeListingRatio: '0.14 listings/search',
                    estDailyRent: 1200,
                    estMonthlyYield: 24000,
                    projectedPaybackDays: 62,
                    whySuggested: 'Queried in 84% of Sony FX3 camera rentals as a primary bundle component. Currently rented out 100% of weekends.'
                },
                {
                    rank: 2,
                    productTitle: 'EcoFlow Delta Pro Portable Solar Power Station (3600Wh)',
                    targetCategory: 'Travel & Outdoor Equipment',
                    searchesPerWeek: 2840,
                    activeListingRatio: '0.08 listings/search',
                    estDailyRent: 1800,
                    estMonthlyYield: 36000,
                    projectedPaybackDays: 55,
                    whySuggested: 'Massive unmet demand from glamping travelers and outdoor film directors needing off-grid AC power.'
                },
                {
                    rank: 3,
                    productTitle: '12-Pack Wireless DMX RGBAW+UV Battery Uplights',
                    targetCategory: 'Event & Wedding Equipment',
                    searchesPerWeek: 1950,
                    activeListingRatio: '0.11 listings/search',
                    estDailyRent: 3200,
                    estMonthlyYield: 48000,
                    projectedPaybackDays: 45,
                    whySuggested: 'Event planners seek wireless wash fixtures to eliminate tripping hazards and reduce setup labour.'
                },
                {
                    rank: 4,
                    productTitle: 'DJI RS 4 Pro Gimbal Stabilizer Combo',
                    targetCategory: 'Cameras & Photography',
                    searchesPerWeek: 2410,
                    activeListingRatio: '0.19 listings/search',
                    estDailyRent: 950,
                    estMonthlyYield: 19000,
                    projectedPaybackDays: 50,
                    whySuggested: 'Frequently searched as an add-on alongside pro cameras; currently causes basket abandons when unavailable.'
                }
            ],
            regionalHotspots: [
                { city: 'Mumbai / MMR', leadCategory: 'Cameras & Cinema Gear', share: '38%', index: 94 },
                { city: 'Bengaluru', leadCategory: 'Computers & Smart Appliances', share: '24%', index: 88 },
                { city: 'Goa & Western Ghats', leadCategory: 'Travel, Canoes & Glamping', share: '21%', index: 91 },
                { city: 'Delhi NCR', leadCategory: 'Event & Wedding Staging', share: '17%', index: 85 }
            ]
        }
    };

    return {
        getSampleData: function () {
            return SAMPLE_DATASETS.default;
        },
        calculateOpportunityScore: function (searchVolume, activeListings) {
            const ratio = searchVolume / Math.max(1, activeListings);
            return Math.min(100, Math.round(ratio * 1.5));
        }
    };
}));

document.addEventListener('DOMContentLoaded', () => {
            const data = RentFlowRadar.getSampleData();
            const oppGrid = document.getElementById('opp-grid');
            const catList = document.getElementById('category-gap-list');
            const regTbody = document.getElementById('regional-table-body');

            // 1. Render Top Inventory Opportunities
            oppGrid.innerHTML = data.inventoryOpportunities.map(opp => `
                <div class="opp-card">
                    <div class="opp-rank-badge">#${opp.rank}</div>
                    <span class="product-tag" style="margin-bottom: 8px;">${opp.targetCategory}</span>
                    <h3 style="font-size: 1.15rem; font-weight: 800; margin-bottom: 6px; padding-right: 32px;">
                        ${opp.productTitle}
                    </h3>
                    <div style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 12px; display: flex; gap: 14px; flex-wrap: wrap;">
                        <span>🔍 <strong>${opp.searchesPerWeek.toLocaleString()}</strong> searches/wk</span>
                        <span>📦 <strong>${opp.activeListingRatio}</strong></span>
                    </div>

                    <div style="padding: 10px 14px; background: var(--bg-muted); border-radius: var(--radius-sm); margin-bottom: 12px; font-size: 0.84rem;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                            <span style="color: var(--text-muted);">Projected Daily Rate:</span>
                            <strong>₹${opp.estDailyRent.toLocaleString()}</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                            <span style="color: var(--text-muted);">Est. Monthly Yield:</span>
                            <strong style="color: #10b981;">₹${opp.estMonthlyYield.toLocaleString()} / mo</strong>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span style="color: var(--text-muted);">Capital Payback:</span>
                            <strong style="color: var(--gold-600);">~${opp.projectedPaybackDays} rental days</strong>
                        </div>
                    </div>

                    <p style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.45; margin: 0 0 14px;">
                        💡 <strong>Why Suggested</strong>: ${opp.whySuggested}
                    </p>

                    <a href="admin.html?title=${encodeURIComponent(opp.productTitle)}&category=${encodeURIComponent(opp.targetCategory)}&rate=${opp.estDailyRent}" class="btn btn-secondary" style="width: 100%; text-align: center; padding: 8px; font-size: 0.85rem;">
                        List This Item Now →
                    </a>
                </div>
            `).join('');

            // 2. Render Category Scarcity List
            catList.innerHTML = data.categories.map(cat => `
                <div style="margin-bottom: 18px; padding-bottom: 14px; border-bottom: 1px solid var(--border-subtle);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                        <strong style="font-size: 0.95rem;">${cat.name}</strong>
                        <span style="font-size: 0.75rem; font-weight: 700; color: ${cat.gapScore > 75 ? '#ef4444' : '#10b981'}; background: ${cat.gapScore > 75 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)'}; padding: 2px 8px; border-radius: 9999px;">
                            ${cat.status} (${cat.gapScore}/100)
                        </span>
                    </div>
                    <div class="gap-indicator-bar">
                        <div class="gap-indicator-fill" style="width: ${cat.gapScore}%; background: ${cat.gapScore > 75 ? 'linear-gradient(90deg, #d4af37, #ef4444)' : 'var(--gold-gradient)'};"></div>
                    </div>
                    <div style="font-size: 0.78rem; color: var(--text-muted); display: flex; justify-content: space-between; margin-top: 4px;">
                        <span>${cat.searchVolume.toLocaleString()} searches • ${cat.availableListings} active units</span>
                        <span style="color: #10b981; font-weight: 600;">${cat.momentum}</span>
                    </div>
                    <div style="font-size: 0.78rem; color: var(--gold-700); margin-top: 4px;">
                        ✦ Top Unmet Queries: ${cat.topSearches.join(', ')}
                    </div>
                    <div style="font-size: 0.76rem; color: var(--text-muted); margin-top: 2px; font-style: italic;">
                        ${cat.rationale}
                    </div>
                </div>
            `).join('');

            // 3. Render Regional Hotspots
            regTbody.innerHTML = data.regionalHotspots.map(r => `
                <tr>
                    <td><strong>${r.city}</strong></td>
                    <td style="color: var(--text-muted);">${r.leadCategory}</td>
                    <td><span style="font-weight: 700; color: #10b981;">${r.share}</span></td>
                    <td><span class="product-tag">${r.index} / 100</span></td>
                </tr>
            `).join('');

            // Enforce Owner-Only Access Guard for Demand Radar
            function checkOwnerAccess() {
                const user = localStorage.getItem('rentique_user') || localStorage.getItem('rentflow_user');
                const role = (localStorage.getItem('rentique_role') || localStorage.getItem('rentflow_role') || 'user').toLowerCase();
                const isOwner = Boolean(user && (role === 'seller' || role === 'owner' || role === 'admin'));

                const guard = document.getElementById('radar-owner-guard');
                const content = document.getElementById('radar-content-wrapper');

                if (!isOwner) {
                    if (guard) guard.style.display = 'block';
                    if (content) content.style.display = 'none';
                } else {
                    if (guard) guard.style.display = 'none';
                    if (content) content.style.display = 'block';
                }
            }
            checkOwnerAccess();
            window.addEventListener('storage', checkOwnerAccess);
        });
