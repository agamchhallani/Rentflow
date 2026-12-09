/**
 * RentFlow LUXE — AI Rental Basket Builder Engine
 * Natural Language Requirement Bundling & Dynamic Optimization
 * 
 * Capabilities:
 * - Natural Language Requirement Parser (Keywords, Intent, Budget, Duration, Headcount)
 * - Intelligent Bundle Generator matching RentFlowCatalog
 * - "Why Each Item Was Selected" transparent rationale
 * - Separate Rental Cost vs Refundable Security Deposit calculation
 * - Budget Overrun Detector & Lower-Cost Alternative Recommender
 * - Manual Basket Modification: Add, Remove, Qty, Dates, Item Swaps
 * - Seamless Integration with RentFlowCatalog Cart & Checkout Flow
 */

(function (root, factory) {
    if (typeof define === 'function' && define.amd) {
        define(['./rentflow-catalog'], factory);
    } else if (typeof module === 'object' && module.exports) {
        module.exports = factory(require('./rentflow-catalog'));
    } else {
        root.RentFlowBasketBuilder = factory(root.RentFlowCatalog);
    }
}(typeof self !== 'undefined' ? self : this, function (RentFlowCatalog) {
    'use strict';

    // Preset Scenarios for Instant Demonstration
    const PRESETS = [
        {
            title: '🎉 Birthday & Private Celebration',
            prompt: 'I am organizing a birthday party for 50 people. I need chairs, tables, party lighting, and high-output sound speakers. My total budget is ₹15,000.',
            budget: 15000,
            durationDays: 1,
            categoryHint: 'event-wedding'
        },
        {
            title: '🏢 Student Hostel Move-In Essentials',
            prompt: 'I am moving into a student hostel for the semester. Suggest essential furniture, air purifier, and study workstation for one month within ₹8,000.',
            budget: 8000,
            durationDays: 30,
            categoryHint: 'furniture'
        },
        {
            title: '🏕️ 4-Person Alpine Camping Expedition',
            prompt: 'Weekend wilderness camping for 4 people. Need weatherproof yurt tent, campfire cast-iron cooking feast, and lakeside canoes for 3 days under ₹16,000.',
            budget: 16000,
            durationDays: 3,
            categoryHint: 'travel-outdoor'
        },
        {
            title: '🎬 Indie 4K Commercial Film Production',
            prompt: 'I need a professional full-frame 4K cinema camera rig with wireless audio and venue laser projector for a 3-day brand film shoot within ₹25,000.',
            budget: 25000,
            durationDays: 3,
            categoryHint: 'cameras'
        }
    ];

    // Parser for natural language requirements
    function parseRequirement(text, explicitBudget, explicitDays) {
        const isObj = typeof text === 'object' && text !== null;
        const textStr = isObj ? `${text.customNotes || ''} ${text.eventCategory || ''}` : (typeof text === 'string' ? text : '');
        const lower = textStr.toLowerCase();

        // 1. Extract Budget (e.g. ₹15,000, 15000, 8k, etc.)
        let budget = isObj && text.budget ? Number(text.budget) : (explicitBudget ? Number(explicitBudget) : null);
        if (!budget) {
            const rupeeMatch = lower.match(/(?:₹|rs\.?|inr|budget\s*(?:of|is|:)?\s*(?:₹|rs\.?)?)\s*([0-9,]+)(?:\s*(k|lac|lakh))?/i);
            if (rupeeMatch) {
                let num = parseFloat(rupeeMatch[1].replace(/,/g, ''));
                if (rupeeMatch[2] && rupeeMatch[2].toLowerCase() === 'k') num *= 1000;
                if (rupeeMatch[2] && (rupeeMatch[2].toLowerCase() === 'lac' || rupeeMatch[2].toLowerCase() === 'lakh')) num *= 100000;
                budget = num;
            } else {
                // Fallback: look for raw 4-6 digit numbers
                const rawNum = lower.match(/\b([1-9][0-9]{3,6})\b/);
                if (rawNum) budget = parseFloat(rawNum[1]);
            }
        }
        if (!budget || isNaN(budget) || budget <= 0) budget = 15000; // sensible default

        // 2. Extract Duration in Days
        let days = isObj && text.durationDays ? Number(text.durationDays) : (explicitDays ? Number(explicitDays) : null);
        if (!days) {
            const monthMatch = lower.match(/(\d+)\s*month/);
            const weekMatch = lower.match(/(\d+)\s*week/);
            const dayMatch = lower.match(/(\d+)\s*day/);
            const weekendMatch = lower.includes('weekend');

            if (monthMatch) days = parseInt(monthMatch[1], 10) * 30;
            else if (weekMatch) days = parseInt(weekMatch[1], 10) * 7;
            else if (dayMatch) days = parseInt(dayMatch[1], 10);
            else if (weekendMatch) days = 3;
            else days = 3; // default 3 days
        }
        if (days < 1) days = 1;

        // 3. Extract People Count
        let people = isObj && text.attendees ? Number(text.attendees) : null;
        if (!people) {
            const peopleMatch = lower.match(/(\d+)\s*(?:people|guests|persons|adults)/);
            if (peopleMatch) people = parseInt(peopleMatch[1], 10);
        }

        return {
            originalText: textStr,
            budget,
            days,
            people
        };
    }

    // Bundle Generation Logic
    function generateBasket(requirementText, explicitBudget, explicitDays) {
        const parsed = parseRequirement(requirementText, explicitBudget, explicitDays);
        const allProducts = RentFlowCatalog ? RentFlowCatalog.rawProducts : [];
        const isObj = typeof requirementText === 'object' && requirementText !== null;
        const textStr = isObj ? `${requirementText.customNotes || ''} ${requirementText.eventCategory || ''}` : (typeof requirementText === 'string' ? requirementText : '');
        const lower = textStr.toLowerCase();

        const selectedItems = [];

        // Category & keyword matching rules
        const rules = [
            // Wedding / Event / Birthday
            {
                keywords: ['party', 'birthday', 'wedding', 'event', 'speaker', 'sound', 'audio', 'mic'],
                productId: 'EVT-01',
                qty: 1,
                reason: 'High-output 4,000W column audio system with 4 wireless mics covers banquet speeches and background music.'
            },
            {
                keywords: ['party', 'birthday', 'wedding', 'event', 'light', 'lighting', 'uplight', 'decor'],
                productId: 'EVT-02',
                qty: 1,
                reason: '12-piece wireless DMX uplighting package produces warm ambient glow and transforms venue aesthetics.'
            },
            {
                keywords: ['chair', 'table', 'furniture', 'dining', 'banquet', 'people', 'seat'],
                productId: 'FURN-02',
                qty: Math.max(1, Math.min(3, Math.ceil((parsed.people || 16) / 8))),
                reason: 'Solid Burma teak 8-seater dining suites provide elegant VIP seating for guests.'
            },
            {
                keywords: ['projector', 'screen', 'slideshow', 'film', 'screening', 'video'],
                productId: 'PRJ-01',
                qty: 1,
                reason: 'Ultra Short Throw 4K laser projector casts brilliant 120" celebration montage videos without casting shadows.'
            },

            // Camping / Outdoor
            {
                keywords: ['camp', 'camping', 'glamping', 'tent', 'yurt', 'outdoor', 'mountain', 'wilderness'],
                productId: '2',
                qty: Math.max(1, Math.ceil((parsed.people || 4) / 4)),
                reason: '4-person luxury canvas yurt with stove flue jack ensures comfortable 4-season shelter.'
            },
            {
                keywords: ['camp', 'camping', 'cooking', 'bbq', 'grill', 'food', 'fire', 'feast'],
                productId: '3',
                qty: 1,
                reason: 'Cast-iron dutch oven & tripod kit allows gourmet campfire meals without relying on restaurants.'
            },
            {
                keywords: ['canoe', 'boat', 'lake', 'water', 'kayak', 'paddle'],
                productId: '4',
                qty: 1,
                reason: 'Handcrafted 16ft twin cedar canoes provide tranquil lake exploration with safety vests included.'
            },

            // Camera / Filmmaking
            {
                keywords: ['camera', 'film', 'video', 'shoot', 'sony', 'fx3', 'photo', 'commercial', '4k'],
                productId: '1',
                qty: 1,
                reason: 'Full-frame Sony FX3 cinema line camera rig with 24-70mm GM lens delivers 4K 120p professional quality.'
            },
            {
                keywords: ['drone', 'aerial', 'dji', 'inspire', 'overhead'],
                productId: 'ELEC-02',
                qty: 1,
                reason: 'Full-frame 8K cinema drone captures high-production-value establishing shots.'
            },

            // Student / Hostel / Workstation
            {
                keywords: ['hostel', 'student', 'apartment', 'sofa', 'couch', 'lounge', 'living'],
                productId: 'FURN-01',
                qty: 1,
                reason: 'Reconfigurable modular velvet lounge offers multi-functional seating and study daybed.'
            },
            {
                keywords: ['hostel', 'student', 'air', 'purifier', 'dyson', 'heater'],
                productId: 'APP-01',
                qty: 1,
                reason: '3-in-1 HEPA H13 air purifier and oscillating heater keeps compact dorms healthy and comfortable.'
            },
            {
                keywords: ['laptop', 'pc', 'computer', 'workstation', 'gaming', 'edit', 'study'],
                productId: 'COMP-01',
                qty: 1,
                reason: 'Razer Blade 18 workstation with RTX 4090 handles heavy 3D CAD, programming, and gaming.'
            },
            {
                keywords: ['coffee', 'espresso', 'breville', 'breakfast', 'kitchen'],
                productId: 'APP-02',
                qty: 1,
                reason: 'Automated touch-screen espresso workstation ensures barista-quality coffee on demand.'
            }
        ];

        // Match items
        const matchedProductIds = new Set();
        for (const rule of rules) {
            if (matchedProductIds.has(rule.productId)) continue;
            const matches = rule.keywords.some(kw => lower.includes(kw));
            if (matches) {
                const prod = allProducts.find(p => p.id === rule.productId);
                if (prod) {
                    matchedProductIds.add(rule.productId);
                    selectedItems.push({
                        productId: prod.id,
                        name: prod.name,
                        category: prod.category,
                        imageUrl: prod.imageUrl,
                        dailyRate: prod.dailyRate || prod.price,
                        securityDeposit: prod.securityDeposit || 0,
                        quantity: rule.qty,
                        selectionReason: rule.reason,
                        isAiSuggested: true
                    });
                }
            }
        }

        // Fallback default bundle if query was too vague
        if (selectedItems.length === 0) {
            const fallbackIds = ['1', '2', 'APP-01'];
            for (const fId of fallbackIds) {
                const prod = allProducts.find(p => p.id === fId);
                if (prod) {
                    selectedItems.push({
                        productId: prod.id,
                        name: prod.name,
                        category: prod.category,
                        imageUrl: prod.imageUrl,
                        dailyRate: prod.dailyRate || prod.price,
                        securityDeposit: prod.securityDeposit || 0,
                        quantity: 1,
                        selectionReason: 'Recommended versatile luxury asset based on platform demand.',
                        isAiSuggested: true
                    });
                }
            }
        }

        return recalculateBasket(selectedItems, parsed.days, parsed.budget);
    }

    // Recalculates costs, discounts, deposits, and checks for budget overrun
    function recalculateBasket(items, durationDays, budgetTarget) {
        const days = Math.max(1, Number(durationDays) || 1);
        const budget = Number(budgetTarget) || 0;
        const discountTier = RentFlowCatalog ? RentFlowCatalog.getDurationDiscount(days) : { discountPercent: 0, label: 'Standard' };

        let totalBaseRent = 0;
        let totalSecurityDeposit = 0;

        const evaluatedItems = items.map(item => {
            const qty = Math.max(1, Number(item.quantity) || 1);
            const daily = Number(item.dailyRate) || 0;
            const deposit = Number(item.securityDeposit) || 0;

            const baseItemRent = daily * days * qty;
            const itemDiscount = Math.round(baseItemRent * (discountTier.discountPercent / 100));
            const netItemRent = baseItemRent - itemDiscount;
            const itemDeposit = deposit * qty;

            totalBaseRent += netItemRent;
            totalSecurityDeposit += itemDeposit;

            return {
                ...item,
                quantity: qty,
                baseItemRent,
                itemDiscount,
                netItemRent,
                itemDeposit,
                lineTotal: netItemRent + itemDeposit
            };
        });

        const estimatedTotal = totalBaseRent + totalSecurityDeposit;
        const rentalOnlyCost = totalBaseRent;
        const isOverBudget = budget > 0 && rentalOnlyCost > budget;
        const budgetVariance = rentalOnlyCost - budget;

        // Find alternatives if over budget
        const suggestedAlternatives = [];
        if (isOverBudget) {
            evaluatedItems.forEach(item => {
                if (item.netItemRent > budget * 0.4) {
                    suggestedAlternatives.push({
                        originalId: item.productId,
                        originalName: item.name,
                        message: `Item accounts for ₹${item.netItemRent.toLocaleString()} (${Math.round((item.netItemRent / rentalOnlyCost) * 100)}% of rental cost). Consider lowering quantity to 1 or replacing with compact alternative.`
                    });
                }
            });
        }

        return {
            items: evaluatedItems,
            durationDays: days,
            budget,
            discountTier,
            totalBaseRent,
            totalSecurityDeposit,
            rentalOnlyCost,
            estimatedTotal,
            isOverBudget,
            budgetVariance,
            suggestedAlternatives
        };
    }

    return {
        presets: PRESETS,
        parseRequirement,
        generateBasket,
        recalculateBasket
    };
}));

document.addEventListener('DOMContentLoaded', () => {
            const presetShelf = document.getElementById('preset-shelf');
            const reqInput = document.getElementById('requirement-input');
            const budgetInput = document.getElementById('budget-input');
            const durationInput = document.getElementById('duration-input');
            const btnGenerate = document.getElementById('btn-generate-basket');
            const itemsList = document.getElementById('basket-items-list');
            const manualSelect = document.getElementById('manual-add-select');
            const btnManualAdd = document.getElementById('btn-manual-add');
            const budgetBanner = document.getElementById('budget-banner');
            const tierBadgeContainer = document.getElementById('tier-badge-container');
            const btnAddToCart = document.getElementById('btn-add-to-cart');
            const btnCheckoutNow = document.getElementById('btn-checkout-now');

            let currentBasket = null;

            // 1. Populate Presets
            RentFlowBasketBuilder.presets.forEach((p, idx) => {
                const btn = document.createElement('button');
                btn.className = `preset-chip ${idx === 0 ? 'active' : ''}`;
                btn.innerText = p.title;
                btn.addEventListener('click', () => {
                    document.querySelectorAll('.preset-chip').forEach(c => c.classList.remove('active'));
                    btn.classList.add('active');
                    reqInput.value = p.prompt;
                    budgetInput.value = p.budget;
                    durationInput.value = p.durationDays;
                    runGeneration();
                });
                presetShelf.appendChild(btn);
            });

            // 2. Populate Manual Add Dropdown with Catalog Items
            RentFlowCatalog.rawProducts.forEach(prod => {
                const opt = document.createElement('option');
                opt.value = prod.id;
                opt.innerText = `${prod.name} (₹${(prod.dailyRate || prod.price).toLocaleString()}/day)`;
                manualSelect.appendChild(opt);
            });

            // 3. Generation Trigger
            btnGenerate.addEventListener('click', runGeneration);

            function runGeneration() {
                const text = reqInput.value.trim();
                const budget = Number(budgetInput.value) || 15000;
                const days = Number(durationInput.value) || 1;

                currentBasket = RentFlowBasketBuilder.generateBasket(text, budget, days);
                renderBasket();
            }

            // 4. Render Basket View
            function renderBasket() {
                if (!currentBasket) return;

                // Duration Discount Badge
                const disc = currentBasket.discountTier;
                tierBadgeContainer.innerHTML = `
                    <span class="product-tag" style="background: var(--gold-gradient); color: #1a1612; font-weight: 700;">
                        ✦ ${disc.label} (${disc.discountPercent}% Off)
                    </span>
                `;

                // Budget Alert Banner
                if (currentBasket.isOverBudget) {
                    budgetBanner.className = 'budget-alert overrun';
                    budgetBanner.innerHTML = `
                        <span>⚠️</span>
                        <div>
                            <strong>Estimated Budget Overrun:</strong> Rental cost (₹${currentBasket.rentalOnlyCost.toLocaleString()}) exceeds target by ₹${currentBasket.budgetVariance.toLocaleString()}.
                            ${currentBasket.suggestedAlternatives.length > 0 ? `<br><span style="font-size: 0.8rem; font-weight: 500;">💡 Suggestion: ${currentBasket.suggestedAlternatives[0].message}</span>` : ''}
                        </div>
                    `;
                } else {
                    const remaining = currentBasket.budget - currentBasket.rentalOnlyCost;
                    budgetBanner.className = 'budget-alert within';
                    budgetBanner.innerHTML = `
                        <span>✓</span>
                        <div>
                            <strong>Within Budget Target:</strong> ₹${currentBasket.rentalOnlyCost.toLocaleString()} allocated out of ₹${currentBasket.budget.toLocaleString()} target (₹${remaining.toLocaleString()} surplus available).
                        </div>
                    `;
                }

                // Render Items
                itemsList.innerHTML = currentBasket.items.map((item, idx) => `
                    <div class="basket-item">
                        <img src="${item.imageUrl}" alt="${item.name}" class="basket-item-img" onerror="this.src='https://cdn.21st.dev/assets/mirror/31/31ee902b46038d690f949a8be82c4b5673d554eac7456974c04950d78b4efe3d.jpg'">
                        <div class="basket-item-info">
                            <div class="basket-item-title">${item.name}</div>
                            <div class="basket-item-reason">✦ ${item.selectionReason || 'Selected for requirement synergy'}</div>
                            <div style="font-size: 0.82rem; color: var(--text-muted); display: flex; gap: 14px; flex-wrap: wrap;">
                                <span>Rate: ₹${item.dailyRate.toLocaleString()}/day</span>
                                <span>Deposit: ₹${(item.securityDeposit || 0).toLocaleString()}</span>
                                <span>Line Total: <strong style="color: var(--text-main);">₹${item.netItemRent.toLocaleString()}</strong></span>
                            </div>
                        </div>
                        <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 8px;">
                            <div class="qty-control">
                                <button type="button" class="qty-btn" onclick="window.changeItemQty(${idx}, -1)">−</button>
                                <span style="font-size: 0.85rem; font-weight: 700; min-width: 16px; text-align: center;">${item.quantity}</span>
                                <button type="button" class="qty-btn" onclick="window.changeItemQty(${idx}, 1)">+</button>
                            </div>
                            <button type="button" onclick="window.removeItem(${idx})" style="background: none; border: none; color: #ef4444; font-size: 0.78rem; font-weight: 700; cursor: pointer;">
                                Remove ✕
                            </button>
                        </div>
                    </div>
                `).join('');

                // Summary Numbers
                document.getElementById('summary-base').innerText = `₹${(currentBasket.rentalOnlyCost + (currentBasket.items.reduce((acc, i) => acc + i.itemDiscount, 0))).toLocaleString()}`;
                document.getElementById('summary-discount-label').innerText = `${currentBasket.discountTier.discountPercent}% Off`;
                document.getElementById('summary-discount').innerText = `-₹${currentBasket.items.reduce((acc, i) => acc + i.itemDiscount, 0).toLocaleString()}`;
                document.getElementById('summary-net-rent').innerText = `₹${currentBasket.rentalOnlyCost.toLocaleString()}`;
                document.getElementById('summary-deposit').innerText = `₹${currentBasket.totalSecurityDeposit.toLocaleString()}`;
                document.getElementById('summary-grand-total').innerText = `₹${currentBasket.estimatedTotal.toLocaleString()}`;
            }

            // Item Modifications
            window.changeItemQty = (idx, delta) => {
                if (!currentBasket || !currentBasket.items[idx]) return;
                currentBasket.items[idx].quantity = Math.max(1, currentBasket.items[idx].quantity + delta);
                currentBasket = RentFlowBasketBuilder.recalculateBasket(currentBasket.items, currentBasket.durationDays, currentBasket.budget);
                renderBasket();
            };

            window.removeItem = (idx) => {
                if (!currentBasket) return;
                currentBasket.items.splice(idx, 1);
                currentBasket = RentFlowBasketBuilder.recalculateBasket(currentBasket.items, currentBasket.durationDays, currentBasket.budget);
                renderBasket();
            };

            // Manual Add from Dropdown
            btnManualAdd.addEventListener('click', () => {
                const prodId = manualSelect.value;
                const prod = RentFlowCatalog.rawProducts.find(p => p.id === prodId);
                if (!prod || !currentBasket) return;

                const existing = currentBasket.items.find(i => i.productId === prod.id);
                if (existing) {
                    existing.quantity += 1;
                } else {
                    currentBasket.items.push({
                        productId: prod.id,
                        name: prod.name,
                        category: prod.category,
                        imageUrl: prod.imageUrl,
                        dailyRate: prod.dailyRate || prod.price,
                        securityDeposit: prod.securityDeposit || 0,
                        quantity: 1,
                        selectionReason: 'Manually added to equipment suite',
                        isAiSuggested: false
                    });
                }
                currentBasket = RentFlowBasketBuilder.recalculateBasket(currentBasket.items, currentBasket.durationDays, currentBasket.budget);
                renderBasket();
            });

            // Duration change updates calculation
            durationInput.addEventListener('change', () => {
                if (!currentBasket) return;
                const days = Math.max(1, Number(durationInput.value) || 1);
                currentBasket = RentFlowBasketBuilder.recalculateBasket(currentBasket.items, days, currentBasket.budget);
                renderBasket();
            });

            // Budget change updates alert
            budgetInput.addEventListener('change', () => {
                if (!currentBasket) return;
                const budget = Number(budgetInput.value) || 15000;
                currentBasket = RentFlowBasketBuilder.recalculateBasket(currentBasket.items, currentBasket.durationDays, budget);
                renderBasket();
            });

            // Add all items to cart
            btnAddToCart.addEventListener('click', () => {
                if (!currentBasket || currentBasket.items.length === 0) return alert('Your basket is empty.');
                currentBasket.items.forEach(item => {
                    RentFlowCatalog.addToCart(item);
                });
                alert(`✨ Successfully added ${currentBasket.items.length} equipment items to your unified Rentique cart!`);
                const cart = RentFlowCatalog.getCart();
                document.getElementById('cart-count').innerText = cart.length;
            });

            // Proceed to Checkout
            btnCheckoutNow.addEventListener('click', () => {
                if (!currentBasket || currentBasket.items.length === 0) return alert('Your basket is empty.');
                currentBasket.items.forEach(item => {
                    RentFlowCatalog.addToCart(item);
                });
                window.location.href = 'checkout.html';
            });

            // Initialize default state
            reqInput.value = RentFlowBasketBuilder.presets[0].prompt;
            budgetInput.value = RentFlowBasketBuilder.presets[0].budget;
            durationInput.value = RentFlowBasketBuilder.presets[0].durationDays;
            runGeneration();
        });
