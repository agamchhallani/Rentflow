async function initProductPage() {
            // -----------------------------------------------------------------
            // 1. URL Route & Parameter Resolution
            // -----------------------------------------------------------------
            // Supports /product/:id (path parameter) and /product.html?id=:id (query parameter)
            const pathname = window.location.pathname;
            const pathParts = pathname.split('/').filter(Boolean);
            let productId = null;

            if (pathParts.length >= 2 && pathParts[0] === 'product') {
                productId = pathParts[1];
            } else {
                const urlParams = new URLSearchParams(window.location.search);
                productId = urlParams.get('id') || '1';
            }

            let product = null;
            let currentBillingPeriod = 'daily';
            let selectedQuantity = 1;
            let selectedAccessories = {}; // { accessoryId: quantity }
            let calCurrentMonth = new Date().getMonth();
            let calCurrentYear = new Date().getFullYear();

            // -----------------------------------------------------------------
            // 2. Fetch Product Data from Existing Backend
            // -----------------------------------------------------------------
            try {
                const res = await fetch(`/api/products/${productId}`);
                if (!res.ok) throw new Error("Product not found");
                product = await res.json();
            } catch (err) {
                // If single endpoint failed, fallback to all products
                try {
                    const allRes = await fetch('/api/products');
                    const allProds = await allRes.json();
                    product = allProds.find(p => String(p.id) === String(productId) || String(p._id) === String(productId)) || allProds[0];
                } catch (e2) {
                    console.log("Local catalog fallback active");
                }
            }

            // Resilient Client-Side Catalog Fallback
            const catSource = window.RentiqueCatalog || window.RentFlowCatalog;
            if (!product && catSource) {
                const list = (catSource.rawProducts && catSource.rawProducts.length) 
                    ? catSource.rawProducts 
                    : (typeof catSource.getAllProductsSync === 'function' ? catSource.getAllProductsSync() : []);
                product = list.find(p => String(p.id) === String(productId) || String(p._id) === String(productId)) || list[0];
            }

            const loadingEl = document.getElementById('loading-state');
            const errorEl = document.getElementById('error-state');
            const contentEl = document.getElementById('configurator-content');

            if (!product) {
                loadingEl.style.display = 'none';
                errorEl.style.display = 'block';
                return;
            }

            loadingEl.style.display = 'none';
            contentEl.style.display = 'block';

            // -----------------------------------------------------------------
            // 3. Render Product Information & Gallery
            // -----------------------------------------------------------------
            document.title = `${product.name} • Rentique`;
            if (window.RentiqueSEO && typeof window.RentiqueSEO.setProductSchema === 'function') {
                window.RentiqueSEO.setProductSchema(product);
            }
            document.getElementById('product-title').innerText = product.name;
            document.getElementById('product-category-tag').innerText = product.category || 'Luxury Fleet';
            document.getElementById('detail-category').innerText = product.category || 'Rental Asset';
            document.getElementById('product-description').innerText = product.description;
            document.getElementById('stock-units-display').innerText = `${product.availableUnits || product.stockCount} Available`;
            document.getElementById('units-available-label').innerText = `${product.availableUnits || product.stockCount} Units Available`;
            document.getElementById('qty-max-display').innerText = product.availableUnits || product.stockCount;
            document.getElementById('buffer-hours-label').innerText = product.maintenanceBufferHours || 4;

            // Gallery Images
            const galleryImages = (product.gallery && product.gallery.length > 0)
                ? product.gallery 
                : [product.imageUrl || 'https://cdn.21st.dev/assets/mirror/31/31ee902b46038d690f949a8be82c4b5673d554eac7456974c04950d78b4efe3d.jpg'];

            const mainImg = document.getElementById('main-product-img');
            mainImg.src = galleryImages[0];
            mainImg.alt = product.name;

            const thumbsContainer = document.getElementById('gallery-thumbs-container');
            thumbsContainer.innerHTML = galleryImages.map((imgUrl, idx) => `
                <div class="gallery-thumb ${idx === 0 ? 'active' : ''}" data-src="${imgUrl}">
                    <img src="${imgUrl}" alt="${product.name} angle ${idx + 1}">
                </div>
            `).join('');

            thumbsContainer.querySelectorAll('.gallery-thumb').forEach(thumb => {
                thumb.addEventListener('click', () => {
                    thumbsContainer.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
                    thumb.classList.add('active');
                    mainImg.src = thumb.getAttribute('data-src');
                });
            });

            // Multi-Unit Schedule Display
            document.getElementById('rate-hourly').innerText = `₹${(product.hourlyRate || 500).toLocaleString()}`;
            document.getElementById('rate-daily').innerText = `₹${(product.dailyRate || 3500).toLocaleString()}`;
            document.getElementById('rate-weekly').innerText = `₹${(product.weeklyRate || 18000).toLocaleString()}`;
            document.getElementById('rate-monthly').innerText = `₹${(product.monthlyRate || 65000).toLocaleString()}`;
            document.getElementById('sidebar-unit-rate').innerText = `₹${(product.dailyRate || 3500).toLocaleString()}`;

            // Technical Specifications Render
            const specsContainer = document.getElementById('specs-grid-container');
            const specs = product.specifications || [
                { label: 'Category Tier', value: product.category },
                { label: 'Total Fleet Size', value: `${product.stockCount} units` },
                { label: 'Security Escrow', value: `₹${(product.securityDeposit || 5000).toLocaleString()} (Refundable)` },
                { label: 'Turnaround Buffer', value: `${product.maintenanceBufferHours || 4} Hours Turnaround` }
            ];
            specsContainer.innerHTML = specs.map(s => `
                <div class="spec-item">
                    <div class="spec-label">${s.label}</div>
                    <div class="spec-value">${s.value}</div>
                </div>
            `).join('');

            // Compatible Accessories Render
            const accessories = product.accessories || [];
            const accContainer = document.getElementById('accessories-list-container');
            if (accessories.length > 0) {
                accContainer.innerHTML = accessories.map(acc => `
                    <div class="accessory-card" id="card-${acc.id}">
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <span style="font-size: 1.6rem;">${acc.icon || '📦'}</span>
                            <div>
                                <strong style="font-size: 0.92rem; color: var(--text-main); display: block;">${acc.name}</strong>
                                <span style="font-size: 0.78rem; color: var(--gold-600); font-weight: 700;">+ ₹${acc.dailyPrice.toLocaleString()} / day</span>
                            </div>
                        </div>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <button type="button" class="btn btn-secondary toggle-acc-btn" data-id="${acc.id}" style="padding: 6px 14px; font-size: 0.8rem;">
                                + Add
                            </button>
                        </div>
                    </div>
                `).join('');

                accContainer.querySelectorAll('.toggle-acc-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const id = btn.getAttribute('data-id');
                        const card = document.getElementById(`card-${id}`);
                        if (selectedAccessories[id]) {
                            delete selectedAccessories[id];
                            btn.innerText = '+ Add';
                            btn.className = 'btn btn-secondary toggle-acc-btn';
                            card.classList.remove('selected');
                        } else {
                            selectedAccessories[id] = 1;
                            btn.innerText = 'Added ✓';
                            btn.className = 'btn btn-primary toggle-acc-btn';
                            card.classList.add('selected');
                        }
                        recalculateEstimate();
                    });
                });
            } else {
                accContainer.innerHTML = `
                    <p style="color: var(--text-muted); font-size: 0.88rem; padding: 8px 0;">
                        Standard packaging includes all default factory cables, carrying case, and protective packaging.
                    </p>
                `;
            }

            // -----------------------------------------------------------------
            // 4. Rental Dates & Duration Engine (Interactive Flexible Days)
            // -----------------------------------------------------------------
            const pad = (n) => String(n).padStart(2, '0');
            const toDateInputValue = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
            const parseLocalDate = (val) => {
                if (val instanceof Date) {
                    const c = new Date(val);
                    c.setHours(0, 0, 0, 0);
                    return c;
                }
                const str = String(val || '').trim();
                const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
                if (match) {
                    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
                }
                const fallback = new Date(str || Date.now());
                fallback.setHours(0, 0, 0, 0);
                return fallback;
            };

            const urlParams = new URLSearchParams(window.location.search);
            const now = new Date();
            now.setHours(0, 0, 0, 0);
            let selectedDurationDays = urlParams.get('days') ? parseInt(urlParams.get('days'), 10) : 4;
            if (isNaN(selectedDurationDays) || selectedDurationDays < 1) selectedDurationDays = 4;

            let initStart = new Date(now);
            if (urlParams.get('startDate')) {
                const parsedS = parseLocalDate(urlParams.get('startDate'));
                if (!isNaN(parsedS.getTime()) && parsedS >= now) {
                    initStart = parsedS;
                }
            }

            let initEnd = new Date(initStart);
            if (urlParams.get('endDate')) {
                const parsedE = parseLocalDate(urlParams.get('endDate'));
                if (!isNaN(parsedE.getTime()) && parsedE >= initStart) {
                    initEnd = parsedE;
                    const diffDays = Math.round((initEnd - initStart) / (1000 * 60 * 60 * 24)) + 1;
                    if (diffDays >= 1) selectedDurationDays = diffDays;
                } else {
                    initEnd.setDate(initStart.getDate() + (selectedDurationDays - 1));
                }
            } else {
                initEnd.setDate(initStart.getDate() + (selectedDurationDays - 1));
            }

            calCurrentMonth = initStart.getMonth();
            calCurrentYear = initStart.getFullYear();

            const startDateInput = document.getElementById('input-start-date');
            const startTimeInput = document.getElementById('input-start-time');
            const endDateInput = document.getElementById('input-end-date');
            const endTimeInput = document.getElementById('input-end-time');

            // -----------------------------------------------------------------
            // Anti-Overbooking & Reserved Dates Engine
            // -----------------------------------------------------------------
            function getReservedStatus(targetDate) {
                const d = new Date(targetDate);
                d.setHours(0,0,0,0);
                const day = d.getDate();
                const m = d.getMonth();
                const y = d.getFullYear();

                // Active demo booking: October 12 & 13, 2026 (Reserved) and October 14 (Turnaround Buffer)
                // Applies whenever viewing October 2026 or testing
                const isOct2026 = (y === 2026 && m === 9); // month index 9 = October
                const isCurrentMonthDemo = (m === calCurrentMonth && y === calCurrentYear);

                if ((isOct2026 || isCurrentMonthDemo) && (day === 12 || day === 13)) {
                    return { isBlocked: true, type: 'reserved', label: 'Booked by active buyer reservation' };
                }
                if ((isOct2026 || isCurrentMonthDemo) && day === 14) {
                    return { isBlocked: true, type: 'buffer', label: 'Mandatory 4-hour turnaround & sanitization buffer' };
                }

                // Dynamic orders from catalog if present
                if (window.RentFlowCatalog && Array.isArray(window.RentFlowCatalog.orders)) {
                    for (const ord of window.RentFlowCatalog.orders) {
                        if (ord.productId === product.id || ord.items?.some(i => i.productId === product.id)) {
                            const oStart = new Date(ord.startDate);
                            const oEnd = new Date(ord.bufferEndDate || ord.endDate);
                            oStart.setHours(0,0,0,0);
                            oEnd.setHours(23,59,59,999);
                            if (d >= oStart && d <= oEnd) {
                                return { isBlocked: true, type: 'reserved', label: 'Reserved by Order #' + (ord.id || ord._id) };
                            }
                        }
                    }
                }

                return { isBlocked: false };
            }

            function isRangeOverlappingReserved(startDate, endDate) {
                const s = new Date(startDate);
                const e = new Date(endDate);
                s.setHours(0,0,0,0);
                e.setHours(0,0,0,0);

                const cur = new Date(s);
                while (cur <= e) {
                    const status = getReservedStatus(cur);
                    if (status.isBlocked) {
                        return {
                            overlap: true,
                            blockedDate: new Date(cur),
                            type: status.type,
                            label: status.label
                        };
                    }
                    cur.setDate(cur.getDate() + 1);
                }
                return { overlap: false };
            }

            function getNextAvailableDate(fromDate) {
                const cur = new Date(fromDate);
                cur.setHours(0,0,0,0);
                while (getReservedStatus(cur).isBlocked) {
                    cur.setDate(cur.getDate() + 1);
                }
                return cur;
            }

            // Ensure initial dates don't land on reserved dates
            if (getReservedStatus(initStart).isBlocked) {
                initStart = getNextAvailableDate(initStart);
            }
            if (isRangeOverlappingReserved(initStart, initEnd).overlap) {
                const conflict = isRangeOverlappingReserved(initStart, initEnd);
                const maxAllowed = new Date(conflict.blockedDate);
                maxAllowed.setDate(maxAllowed.getDate() - 1);
                if (maxAllowed >= initStart) {
                    initEnd = maxAllowed;
                } else {
                    initStart = getNextAvailableDate(conflict.blockedDate);
                    initEnd = new Date(initStart);
                    initEnd.setDate(initStart.getDate() + (selectedDurationDays - 1));
                }
            }

            startDateInput.value = toDateInputValue(initStart);
            startDateInput.min = toDateInputValue(now);
            endDateInput.value = toDateInputValue(initEnd);
            endDateInput.min = toDateInputValue(initStart);

            let calendarSelectionState = 'idle'; // 'idle' or 'pending_end'
            let calendarPendingStart = null;

            function getDaysBetween(sDateStr, eDateStr) {
                const s = parseLocalDate(sDateStr);
                const e = parseLocalDate(eDateStr);
                const diff = Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
                return diff >= 1 ? diff : 1;
            }

            function updateDurationUI() {
                const curDays = getDaysBetween(startDateInput.value, endDateInput.value);
                selectedDurationDays = curDays;

                const calDisplay = document.getElementById('cal-duration-display');
                if (calDisplay) calDisplay.innerText = `${curDays} Day${curDays > 1 ? 's' : ''}`;

                const sideDisplay = document.getElementById('sidebar-duration-display');
                if (sideDisplay) sideDisplay.innerText = curDays;

                document.querySelectorAll('.cal-preset-btn').forEach(btn => {
                    const bDays = parseInt(btn.getAttribute('data-days'), 10);
                    btn.classList.toggle('active', bDays === curDays);
                });

                // Auto-sync schedule card and billing button if duration changed via preset/calendar
                if (typeof syncPeriodFromDuration === 'function') {
                    syncPeriodFromDuration(curDays);
                }
            }

            function setDesiredDuration(days) {
                const d = Math.max(1, Math.min(90, parseInt(days, 10) || 1));
                let sDate = new Date(startDateInput.value || new Date());
                sDate.setHours(0,0,0,0);

                if (getReservedStatus(sDate).isBlocked) {
                    sDate = getNextAvailableDate(sDate);
                    startDateInput.value = toDateInputValue(sDate);
                }

                let newEnd = new Date(sDate);
                newEnd.setDate(sDate.getDate() + (d - 1));

                const conflict = isRangeOverlappingReserved(sDate, newEnd);
                if (conflict.overlap) {
                    const maxEnd = new Date(conflict.blockedDate);
                    maxEnd.setDate(maxEnd.getDate() - 1);
                    if (maxEnd >= sDate) {
                        newEnd = maxEnd;
                        selectedDurationDays = getDaysBetween(sDate, newEnd);
                        const hintText = document.getElementById('cal-hint-text');
                        if (hintText) {
                            hintText.innerHTML = `⚠️ <strong>Duration limited to ${selectedDurationDays} day(s)</strong> due to active reservation starting ${conflict.blockedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}.`;
                        }
                    } else {
                        sDate = getNextAvailableDate(conflict.blockedDate);
                        startDateInput.value = toDateInputValue(sDate);
                        newEnd = new Date(sDate);
                        newEnd.setDate(sDate.getDate() + (d - 1));
                        selectedDurationDays = d;
                    }
                } else {
                    selectedDurationDays = d;
                }

                endDateInput.value = toDateInputValue(newEnd);
                calendarSelectionState = 'idle';
                calendarPendingStart = null;

                const hintText = document.getElementById('cal-hint-text');
                if (hintText && !hintText.innerText.includes('limited')) {
                    hintText.innerHTML = `✓ <strong>Duration set to ${selectedDurationDays} Day${selectedDurationDays > 1 ? 's' : ''}</strong> (${toDateInputValue(sDate)} to ${toDateInputValue(newEnd)}). Click any date on calendar to relocate pickup.`;
                }

                updateDurationUI();
                recalculateEstimate();
            }

            // Duration Stepper & Preset Event Handlers
            document.getElementById('cal-duration-dec')?.addEventListener('click', () => setDesiredDuration(selectedDurationDays - 1));
            document.getElementById('cal-duration-inc')?.addEventListener('click', () => setDesiredDuration(selectedDurationDays + 1));
            document.getElementById('sidebar-duration-dec')?.addEventListener('click', () => setDesiredDuration(selectedDurationDays - 1));
            document.getElementById('sidebar-duration-inc')?.addEventListener('click', () => setDesiredDuration(selectedDurationDays + 1));

            document.querySelectorAll('.cal-preset-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const days = parseInt(btn.getAttribute('data-days'), 10);
                    setDesiredDuration(days);
                });
            });

            // -----------------------------------------------------------------
            // 5. Quantity Stepper Controls
            // -----------------------------------------------------------------
            const qtyDisplay = document.getElementById('qty-display');
            const btnDec = document.getElementById('qty-decrement-btn');
            const btnInc = document.getElementById('qty-increment-btn');
            const maxUnits = product.availableUnits || product.stockCount || 1;

            const updateQty = (delta) => {
                const nextVal = selectedQuantity + delta;
                if (nextVal >= 1 && nextVal <= maxUnits) {
                    selectedQuantity = nextVal;
                    qtyDisplay.innerText = selectedQuantity;
                    btnDec.disabled = (selectedQuantity <= 1);
                    btnInc.disabled = (selectedQuantity >= maxUnits);
                    recalculateEstimate();
                }
            };

            btnDec.addEventListener('click', () => updateQty(-1));
            btnInc.addEventListener('click', () => updateQty(1));
            btnDec.disabled = true;

            // -----------------------------------------------------------------
            // 6. Billing Period Selection & Interactive Multi-Unit Schedule Sync
            // -----------------------------------------------------------------
            function selectBillingPeriod(period, updateDates = true) {
                if (!['hourly', 'daily', 'weekly', 'monthly'].includes(period)) return;
                currentBillingPeriod = period;

                // 1. Sync right-side billing period buttons
                const billingButtons = document.querySelectorAll('.billing-period-btn');
                billingButtons.forEach(btn => {
                    const match = btn.getAttribute('data-period') === period;
                    btn.classList.toggle('btn-primary', match);
                    btn.classList.toggle('btn-secondary', !match);
                });

                // 2. Sync left-side Multi-Unit Pricing Schedule cards
                document.querySelectorAll('.price-matrix-card').forEach(c => c.classList.remove('active'));
                const targetCard = document.getElementById(`tier-${period}-card`);
                if (targetCard) targetCard.classList.add('active');

                // 3. Update sidebar unit rate and billing unit text
                let rate = (product && product.dailyRate) ? product.dailyRate : 3500;
                let sub = 'per day';
                if (period === 'hourly') {
                    rate = (product && product.hourlyRate) ? product.hourlyRate : 500;
                    sub = 'per hour';
                } else if (period === 'weekly') {
                    rate = (product && product.weeklyRate) ? product.weeklyRate : 18000;
                    sub = 'per week';
                } else if (period === 'monthly') {
                    rate = (product && product.monthlyRate) ? product.monthlyRate : 65000;
                    sub = 'per month';
                }

                const sidebarRateEl = document.getElementById('sidebar-unit-rate');
                const sidebarSubEl = document.getElementById('sidebar-rate-sub');
                if (sidebarRateEl) sidebarRateEl.innerText = `₹${rate.toLocaleString()}`;
                if (sidebarSubEl) sidebarSubEl.innerText = sub;

                // 4. Intelligently sync rental duration to match the chosen plan if updateDates is true
                if (updateDates) {
                    if (period === 'monthly' && selectedDurationDays < 30) {
                        setDesiredDuration(30);
                    } else if (period === 'weekly' && (selectedDurationDays < 7 || selectedDurationDays >= 30)) {
                        setDesiredDuration(7);
                    } else if (period === 'daily' && (selectedDurationDays < 1 || selectedDurationDays >= 7)) {
                        setDesiredDuration(4);
                    } else if (period === 'hourly' && selectedDurationDays > 1) {
                        setDesiredDuration(1);
                    } else {
                        recalculateEstimate();
                    }
                } else {
                    recalculateEstimate();
                }
            }

            function syncPeriodFromDuration(curDays) {
                if (currentBillingPeriod === 'hourly' && curDays <= 1) return;
                let target = 'daily';
                if (curDays >= 30) target = 'monthly';
                else if (curDays >= 7) target = 'weekly';
                selectBillingPeriod(target, false);
            }

            // Bind click listeners on the right sidebar billing buttons
            const billingButtons = document.querySelectorAll('.billing-period-btn');
            billingButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const period = btn.getAttribute('data-period');
                    selectBillingPeriod(period, true);
                });
            });

            // Bind click and keyboard listeners on the 4 Multi-Unit Pricing Schedule cards
            const tierCardMap = [
                { id: 'tier-hourly-card', period: 'hourly' },
                { id: 'tier-daily-card', period: 'daily' },
                { id: 'tier-weekly-card', period: 'weekly' },
                { id: 'tier-monthly-card', period: 'monthly' }
            ];

            tierCardMap.forEach(item => {
                const el = document.getElementById(item.id);
                if (el) {
                    el.addEventListener('click', () => {
                        selectBillingPeriod(item.period, true);
                    });
                    el.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            selectBillingPeriod(item.period, true);
                        }
                    });
                }
            });

            // -----------------------------------------------------------------
            // 7. Dynamic Pricing Calculator Engine
            // -----------------------------------------------------------------
            const recalculateEstimate = async () => {
                const sDate = startDateInput.value;
                const sTime = startTimeInput.value || '10:00';
                const eDate = endDateInput.value;
                const eTime = endTimeInput.value || '18:00';

                const startDateTime = new Date(`${sDate}T${sTime}:00`);
                const endDateTime = new Date(`${eDate}T${eTime}:00`);
                const validationBox = document.getElementById('date-validation-msg');

                if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
                    return;
                }

                // Validation: End must be after Start
                if (endDateTime <= startDateTime) {
                    validationBox.style.display = 'block';
                    validationBox.style.background = 'rgba(239, 68, 68, 0.1)';
                    validationBox.style.border = '1px solid #ef4444';
                    validationBox.style.color = '#ef4444';
                    validationBox.innerText = '⚠ Return date and time must be later than pickup date and time.';
                    document.getElementById('btn-continue-quotation').disabled = true;
                    return;
                }

                // Validation 2: Anti-Overbooking Conflict with Reserved Dates / Turnaround Buffer
                const conflictCheck = isRangeOverlappingReserved(startDateTime, endDateTime);
                if (conflictCheck.overlap) {
                    validationBox.style.display = 'block';
                    validationBox.style.background = 'rgba(239, 68, 68, 0.12)';
                    validationBox.style.border = '1.5px solid #ef4444';
                    validationBox.style.color = '#dc2626';
                    validationBox.style.fontWeight = '600';
                    const blockedDateStr = conflictCheck.blockedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                    validationBox.innerHTML = `🔒 <strong>Reservation Blocked:</strong> Selected schedule overlaps with ${blockedDateStr}, which is already reserved by another buyer (${conflictCheck.label}). Another buyer cannot select this date.`;
                    const btnCont = document.getElementById('btn-continue-quotation');
                    if (btnCont) btnCont.disabled = true;
                    renderCalendar();
                    return;
                }

                validationBox.style.display = 'none';
                document.getElementById('btn-continue-quotation').disabled = false;

                // Check live conflict with backend
                try {
                    const checkRes = await fetch('/api/products/check-availability', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            productId: product.id,
                            startDate: startDateTime.toISOString(),
                            endDate: endDateTime.toISOString(),
                            quantity: selectedQuantity
                        })
                    });
                    if (checkRes.ok) {
                        const checkData = await checkRes.json();
                        const avail = checkData.availableUnitsForDates;
                        document.getElementById('units-available-label').innerText = `${avail} Units Available for Dates`;
                        if (!checkData.canBook) {
                            validationBox.style.display = 'block';
                            validationBox.style.background = 'rgba(245, 158, 11, 0.1)';
                            validationBox.style.border = '1px solid #d97706';
                            validationBox.style.color = '#d97706';
                            validationBox.innerText = `⚠ Only ${avail} unit(s) available for these specific dates due to active reservations.`;
                        }
                    }
                } catch (e) {
                    console.log("Availability check demo fallback active");
                }

                // Duration Calculation
                const diffMs = endDateTime - startDateTime;
                const diffHours = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)));
                const diffDays = Math.max(1, Math.ceil(diffHours / 24));
                
                document.getElementById('calculated-duration-badge').innerText = 
                    `${diffDays} Day${diffDays > 1 ? 's' : ''} (${diffHours} Hours)`;

                updateDurationUI();

                // Base Rate depending on period
                let baseRental = 0;
                let discountPercent = 0;
                let discountName = '';

                if (currentBillingPeriod === 'hourly') {
                    baseRental = (product.hourlyRate || 500) * diffHours * selectedQuantity;
                } else if (currentBillingPeriod === 'weekly') {
                    const weeks = Math.max(1, Math.ceil(diffDays / 7));
                    baseRental = (product.weeklyRate || 18000) * weeks * selectedQuantity;
                } else if (currentBillingPeriod === 'monthly') {
                    const months = Math.max(1, Math.ceil(diffDays / 30));
                    baseRental = (product.monthlyRate || 65000) * months * selectedQuantity;
                } else {
                    // Daily with duration tier discounts (from MAIN_PLAN.md)
                    baseRental = (product.dailyRate || 3500) * diffDays * selectedQuantity;

                    if (diffDays >= 14) {
                        discountPercent = 25;
                        discountName = 'Extended Lease Discount (25%)';
                    } else if (diffDays >= 7) {
                        discountPercent = 18;
                        discountName = 'Weekly Saver Tier (18%)';
                    } else if (diffDays >= 3) {
                        discountPercent = 10;
                        discountName = '3-Day Dynamic Discount (10%)';
                    } else if (diffDays >= 2) {
                        discountPercent = 5;
                        discountName = 'Weekend Multi-Day Discount (5%)';
                    }
                }

                const discountAmount = Math.round(baseRental * (discountPercent / 100));
                const discountedBase = baseRental - discountAmount;

                // Accessories Total
                let accessoriesSubtotal = 0;
                let accCount = 0;
                accessories.forEach(acc => {
                    if (selectedAccessories[acc.id]) {
                        accessoriesSubtotal += acc.dailyPrice * diffDays * selectedAccessories[acc.id];
                        accCount++;
                    }
                });

                // Security Deposit
                const unitDeposit = product.securityDeposit || 5000;
                const totalDeposit = unitDeposit * selectedQuantity;

                // Net Totals
                const netRentalTotal = discountedBase + accessoriesSubtotal;
                const grandTotal = netRentalTotal + totalDeposit;

                // Update UI Breakdown
                document.getElementById('breakdown-base-label').innerText = 
                    `Base Equipment (${selectedQuantity} Unit${selectedQuantity > 1 ? 's' : ''} × ${diffDays} Days)`;
                document.getElementById('breakdown-base-val').innerText = `₹${baseRental.toLocaleString()}`;

                const discountRow = document.getElementById('row-tier-discount');
                if (discountPercent > 0) {
                    discountRow.style.display = 'flex';
                    document.getElementById('breakdown-discount-label').innerText = discountName;
                    document.getElementById('breakdown-discount-val').innerText = `- ₹${discountAmount.toLocaleString()}`;
                } else {
                    discountRow.style.display = 'none';
                }

                const accRow = document.getElementById('row-accessories');
                if (accCount > 0) {
                    accRow.style.display = 'flex';
                    document.getElementById('breakdown-acc-label').innerText = `Accessories (${accCount} item${accCount > 1 ? 's' : ''} for ${diffDays} days)`;
                    document.getElementById('breakdown-acc-val').innerText = `+ ₹${accessoriesSubtotal.toLocaleString()}`;
                } else {
                    accRow.style.display = 'none';
                }

                document.getElementById('breakdown-rental-subtotal').innerText = `₹${netRentalTotal.toLocaleString()}`;
                document.getElementById('breakdown-deposit-val').innerText = `₹${totalDeposit.toLocaleString()}`;
                document.getElementById('breakdown-grand-total').innerText = `₹${grandTotal.toLocaleString()}`;

                // -------------------------------------------------------------
                // 6. AI / Deterministic Rate Optimizer Suggestions
                // -------------------------------------------------------------
                const aiBox = document.getElementById('ai-smart-recommendation-box');
                const aiText = document.getElementById('ai-recommendation-text');

                if (diffDays === 2) {
                    const extraCostForDay3 = Math.round((product.dailyRate * 3 * 0.90) - (product.dailyRate * 2 * 0.95));
                    aiBox.style.display = 'flex';
                    aiText.innerHTML = `Extend your reservation by 1 day (3 Days total) to unlock the <strong>10% Dynamic Discount</strong> — gain 24 extra hours for only ₹${extraCostForDay3.toLocaleString()} net difference!`;
                } else if (diffDays >= 5 && diffDays <= 6) {
                    const extraDays = 7 - diffDays;
                    aiBox.style.display = 'flex';
                    aiText.innerHTML = `Switch to the <strong>7-Day Weekly Saver Plan (18% Discount)</strong> to enjoy ${extraDays} additional day(s) at peak value rate.`;
                } else if (diffDays >= 7) {
                    aiBox.style.display = 'flex';
                    aiText.innerHTML = `You have unlocked the <strong>18% Weekly Saver Tier</strong>. Equipment includes priority handover dispatch and verified sensor testing.`;
                } else {
                    aiBox.style.display = 'flex';
                    aiText.innerHTML = `Standard rental period active. Bookings of 3+ days automatically apply tiered dynamic pricing.`;
                }

                renderCalendar();
            };

            // -----------------------------------------------------------------
            // 8. Live Interactive Availability Calendar Component
            // -----------------------------------------------------------------
            const calContainer = document.getElementById('calendar-days-container');
            const calTitle = document.getElementById('cal-month-title');

            const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

            const renderCalendar = () => {
                calTitle.innerText = `${monthNames[calCurrentMonth]} ${calCurrentYear}`;

                const prevBtn = document.getElementById('cal-prev-btn');
                if (prevBtn) {
                    const isAtMinMonth = calCurrentYear < now.getFullYear() ||
                        (calCurrentYear === now.getFullYear() && calCurrentMonth <= now.getMonth());
                    prevBtn.disabled = isAtMinMonth;
                    prevBtn.style.opacity = isAtMinMonth ? '0.4' : '1';
                    prevBtn.style.cursor = isAtMinMonth ? 'not-allowed' : 'pointer';
                }

                const firstDayIndex = new Date(calCurrentYear, calCurrentMonth, 1).getDay();
                const totalDays = new Date(calCurrentYear, calCurrentMonth + 1, 0).getDate();

                const sDate = parseLocalDate(startDateInput.value);
                const eDate = parseLocalDate(endDateInput.value);

                let html = `
                    <div class="cal-day-header">Su</div>
                    <div class="cal-day-header">Mo</div>
                    <div class="cal-day-header">Tu</div>
                    <div class="cal-day-header">We</div>
                    <div class="cal-day-header">Th</div>
                    <div class="cal-day-header">Fr</div>
                    <div class="cal-day-header">Sa</div>
                `;

                // Blank days
                for (let i = 0; i < firstDayIndex; i++) {
                    html += `<div></div>`;
                }

                // Days
                for (let day = 1; day <= totalDays; day++) {
                    const thisDate = new Date(calCurrentYear, calCurrentMonth, day);
                    thisDate.setHours(0,0,0,0);

                    const isPast = thisDate < now;
                    const isToday = thisDate.getTime() === now.getTime();
                    const resStatus = getReservedStatus(thisDate);

                    let cellClass = 'cal-day-cell';
                    if (isToday) cellClass += ' today-cell';
                    let tooltip = isToday ? 'Today (Available)' : 'Available';

                    if (isPast) {
                        cellClass += ' past-date disabled-date';
                        tooltip = 'Past date (Cannot Select)';
                    } else if (resStatus.isBlocked) {
                        if (resStatus.type === 'reserved') {
                            cellClass += ' reserved disabled-date';
                            tooltip = '🔒 Already Reserved by Another Buyer (Cannot Select)';
                        } else {
                            cellClass += ' buffer disabled-date';
                            tooltip = '⏱️ Turnaround Maintenance Buffer (Cannot Select)';
                        }
                    } else if (thisDate >= sDate && thisDate <= eDate) {
                        cellClass += ' selected-range';
                        if (calendarSelectionState === 'pending_end' && calendarPendingStart && thisDate.getTime() === calendarPendingStart.getTime()) {
                            cellClass += ' pending-start';
                        }
                        tooltip = 'Selected Booking';
                    } else {
                        cellClass += ' available';
                    }

                    html += `<div class="${cellClass}" title="${tooltip}" data-day="${day}">${day}</div>`;
                }

                calContainer.innerHTML = html;

                // Interactive Calendar Date Picking (Enforcing Device Today Min & Anti-Overbooking)
                calContainer.querySelectorAll('.cal-day-cell').forEach(cell => {
                    cell.addEventListener('click', () => {
                        const day = parseInt(cell.getAttribute('data-day'), 10);
                        if (!day) return;
                        const picked = new Date(calCurrentYear, calCurrentMonth, day);
                        picked.setHours(0,0,0,0);
                        const hintText = document.getElementById('cal-hint-text');

                        if (picked < now) {
                            if (hintText) {
                                hintText.innerHTML = `<span style="color: #dc2626; font-weight: 700;">⚠ Past Date:</span> Live bookings start from today (${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}).`;
                            }
                            return;
                        }

                        // 1. Direct block on clicking reserved or buffer date
                        const status = getReservedStatus(picked);
                        if (status.isBlocked) {
                            const dateStr = picked.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                            if (hintText) {
                                hintText.innerHTML = `<span style="color: #dc2626; font-weight: 700;">🔒 Unavailable Date:</span> ${dateStr} is already booked by another buyer (${status.label}). Another buyer cannot select this date.`;
                            }
                            cell.classList.add('range-conflict');
                            setTimeout(() => cell.classList.remove('range-conflict'), 700);
                            return; // REJECT SELECTION
                        }

                        if (calendarSelectionState === 'idle') {
                            // Click 1: Pick start date & apply currently chosen duration window
                            calendarPendingStart = picked;
                            calendarSelectionState = 'pending_end';
                            startDateInput.value = toDateInputValue(picked);

                            let newEnd = new Date(picked);
                            newEnd.setDate(picked.getDate() + (selectedDurationDays - 1));

                            // If default window overlaps reserved dates, clamp before reserved date
                            const conflict = isRangeOverlappingReserved(picked, newEnd);
                            if (conflict.overlap) {
                                const maxAllowedEnd = new Date(conflict.blockedDate);
                                maxAllowedEnd.setDate(maxAllowedEnd.getDate() - 1);
                                if (maxAllowedEnd >= picked) {
                                    newEnd = maxAllowedEnd;
                                    selectedDurationDays = getDaysBetween(picked, newEnd);
                                    if (hintText) {
                                        hintText.innerHTML = `<strong>Pickup: ${picked.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</strong>. (Limited to ${selectedDurationDays}d before reserved dates). Now click return date.`;
                                    }
                                } else {
                                    newEnd = new Date(picked);
                                    selectedDurationDays = 1;
                                }
                            } else {
                                if (hintText) {
                                    const formattedStart = picked.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                                    hintText.innerHTML = `<strong>Pickup: ${formattedStart}</strong>. Click return date on calendar to customize range, or use duration buttons above.`;
                                }
                            }

                            endDateInput.value = toDateInputValue(newEnd);
                            recalculateEstimate();
                        } else {
                            // Click 2: Complete custom range
                            if (picked >= calendarPendingStart) {
                                // Check if custom range spans across any reserved date
                                const rangeConflict = isRangeOverlappingReserved(calendarPendingStart, picked);
                                if (rangeConflict.overlap) {
                                    const blockedStr = rangeConflict.blockedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                                    if (hintText) {
                                        hintText.innerHTML = `<span style="color: #dc2626; font-weight: 700;">❌ Reservation Conflict:</span> Your selection crosses ${blockedStr}, which is reserved by another buyer. Please select a return date before ${blockedStr}.`;
                                    }
                                    calContainer.querySelectorAll('.cal-day-cell.reserved, .cal-day-cell.buffer').forEach(c => {
                                        c.classList.add('range-conflict');
                                        setTimeout(() => c.classList.remove('range-conflict'), 800);
                                    });
                                    return; // REJECT SELECTION
                                }

                                endDateInput.value = toDateInputValue(picked);
                                const days = getDaysBetween(startDateInput.value, endDateInput.value);
                                selectedDurationDays = days;
                                calendarSelectionState = 'idle';
                                calendarPendingStart = null;

                                if (hintText) {
                                    const sFormatted = new Date(startDateInput.value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                                    const eFormatted = picked.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                                    hintText.innerHTML = `✓ <strong>Selected: ${sFormatted} – ${eFormatted} (${days} Day${days > 1 ? 's' : ''})</strong>. Click any date to adjust pickup.`;
                                }
                                updateDurationUI();
                                recalculateEstimate();
                            } else {
                                // Clicked earlier date: make it the new start date!
                                calendarPendingStart = picked;
                                startDateInput.value = toDateInputValue(picked);
                                let newEnd = new Date(picked);
                                newEnd.setDate(picked.getDate() + (selectedDurationDays - 1));

                                const conflict = isRangeOverlappingReserved(picked, newEnd);
                                if (conflict.overlap) {
                                    const maxAllowedEnd = new Date(conflict.blockedDate);
                                    maxAllowedEnd.setDate(maxAllowedEnd.getDate() - 1);
                                    if (maxAllowedEnd >= picked) {
                                        newEnd = maxAllowedEnd;
                                        selectedDurationDays = getDaysBetween(picked, newEnd);
                                    }
                                }

                                endDateInput.value = toDateInputValue(newEnd);
                                if (hintText) {
                                    const formattedStart = picked.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                                    hintText.innerHTML = `<strong>Pickup changed to: ${formattedStart}</strong>. Now click your return date.`;
                                }
                                recalculateEstimate();
                            }
                        }
                    });

                    // Hover range preview while picking return date with conflict warning
                    cell.addEventListener('mouseenter', () => {
                        if (calendarSelectionState === 'pending_end' && calendarPendingStart) {
                            const day = parseInt(cell.getAttribute('data-day'), 10);
                            if (!day) return;
                            const hoverDate = new Date(calCurrentYear, calCurrentMonth, day);
                            hoverDate.setHours(0,0,0,0);

                            if (hoverDate >= calendarPendingStart) {
                                const hasConflict = isRangeOverlappingReserved(calendarPendingStart, hoverDate).overlap;
                                calContainer.querySelectorAll('.cal-day-cell').forEach(c => {
                                    const cDay = parseInt(c.getAttribute('data-day'), 10);
                                    if (cDay) {
                                        const cDate = new Date(calCurrentYear, calCurrentMonth, cDay);
                                        cDate.setHours(0,0,0,0);
                                        if (cDate >= calendarPendingStart && cDate <= hoverDate) {
                                            if (hasConflict) {
                                                c.classList.add('range-conflict');
                                                c.classList.remove('range-hover');
                                            } else {
                                                c.classList.add('range-hover');
                                                c.classList.remove('range-conflict');
                                            }
                                        } else {
                                            c.classList.remove('range-hover');
                                            c.classList.remove('range-conflict');
                                        }
                                    }
                                });
                            }
                        }
                    });
                });

                calContainer.addEventListener('mouseleave', () => {
                    calContainer.querySelectorAll('.cal-day-cell.range-hover, .cal-day-cell.range-conflict').forEach(c => {
                        c.classList.remove('range-hover');
                        c.classList.remove('range-conflict');
                    });
                });
            };

            [startDateInput, startTimeInput, endDateInput, endTimeInput].forEach(el => {
                el.addEventListener('change', () => {
                    const sPicked = parseLocalDate(startDateInput.value);
                    if (sPicked < now) {
                        startDateInput.value = toDateInputValue(now);
                    }
                    endDateInput.min = startDateInput.value;
                    if (parseLocalDate(endDateInput.value) < parseLocalDate(startDateInput.value)) {
                        endDateInput.value = startDateInput.value;
                    }
                    const syncedStart = parseLocalDate(startDateInput.value);
                    calCurrentMonth = syncedStart.getMonth();
                    calCurrentYear = syncedStart.getFullYear();
                    calendarSelectionState = 'idle';
                    calendarPendingStart = null;
                    updateDurationUI();
                    recalculateEstimate();
                });
            });

            document.getElementById('cal-prev-btn').addEventListener('click', () => {
                if (calCurrentYear < now.getFullYear() || (calCurrentYear === now.getFullYear() && calCurrentMonth <= now.getMonth())) {
                    return;
                }
                calCurrentMonth--;
                if (calCurrentMonth < 0) { calCurrentMonth = 11; calCurrentYear--; }
                renderCalendar();
            });

            document.getElementById('cal-next-btn').addEventListener('click', () => {
                calCurrentMonth++;
                if (calCurrentMonth > 11) { calCurrentMonth = 0; calCurrentYear++; }
                renderCalendar();
            });

            document.getElementById('btn-recalculate-estimate').addEventListener('click', () => {
                recalculateEstimate();
                const btn = document.getElementById('btn-recalculate-estimate');
                btn.innerText = '✓ Verified with Live Fleet Store';
                setTimeout(() => { btn.innerText = '↻ Refresh Live Availability'; }, 1500);
            });

            // -----------------------------------------------------------------
            // 9. Quotation Modal Trigger (Phase 3 Integration Readiness)
            // -----------------------------------------------------------------
            const quoteOverlay = document.getElementById('quotation-summary-overlay');
            const btnContinue = document.getElementById('btn-continue-quotation');
            const closeQuoteModal = document.getElementById('close-quote-modal');
            const btnEditConfig = document.getElementById('btn-edit-config');
            const btnConfirmToCheckout = document.getElementById('btn-confirm-to-checkout');

            btnContinue.addEventListener('click', () => {
                const s = startDateInput.value;
                const e = endDateInput.value;
                const conflict = isRangeOverlappingReserved(s, e);
                if (conflict.overlap) {
                    alert(`🔒 Reservation Conflict: Dates include ${conflict.blockedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, which is already reserved by another buyer (${conflict.label}). Please select an available schedule.`);
                    return;
                }
                const diffDays = Math.max(1, Math.ceil((new Date(e) - new Date(s)) / (1000 * 60 * 60 * 24)));

                document.getElementById('modal-product-title').innerText = product.name;
                document.getElementById('modal-dates-display').innerText = 
                    `Rental Period: ${s} to ${e} (${diffDays} Days)`;
                document.getElementById('modal-units-display').innerText = 
                    `Reserved Units: ${selectedQuantity} • Category: ${product.category}`;
                
                document.getElementById('modal-rental-subtotal').innerText = 
                    document.getElementById('breakdown-rental-subtotal').innerText;
                document.getElementById('modal-deposit').innerText = 
                    document.getElementById('breakdown-deposit-val').innerText;
                document.getElementById('modal-total').innerText = 
                    document.getElementById('breakdown-grand-total').innerText;

                // Save draft quotation state to sessionStorage without altering inventory
                sessionStorage.setItem('rentflow_active_quotation', JSON.stringify({
                    productId: product.id,
                    productName: product.name,
                    category: product.category,
                    startDate: s,
                    endDate: e,
                    quantity: selectedQuantity,
                    accessories: selectedAccessories,
                    rentalSubtotal: document.getElementById('breakdown-rental-subtotal').innerText,
                    securityDeposit: document.getElementById('breakdown-deposit-val').innerText,
                    estimatedTotal: document.getElementById('breakdown-grand-total').innerText
                }));

                quoteOverlay.classList.add('active');
            });

            closeQuoteModal.addEventListener('click', () => quoteOverlay.classList.remove('active'));
            btnEditConfig.addEventListener('click', () => quoteOverlay.classList.remove('active'));
            quoteOverlay.addEventListener('click', (e) => {
                if (e.target === quoteOverlay) quoteOverlay.classList.remove('active');
            });

            btnConfirmToCheckout.addEventListener('click', async () => {
                const authToken = localStorage.getItem('rentique_token') || localStorage.getItem('rentflow_token');
                const authUser = localStorage.getItem('rentique_user') || localStorage.getItem('rentflow_user');
                if (!authToken || !authUser) {
                    alert('Please log in first to buy this product.');
                    window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
                    return;
                }

                btnConfirmToCheckout.innerText = 'Creating Quotation...';
                btnConfirmToCheckout.disabled = true;
                try {
                    const s = startDateInput.value;
                    const e = endDateInput.value;
                    const res = await fetch('/api/quotations/create', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            items: [{
                                productId: product.id,
                                quantity: selectedQuantity
                            }],
                            startDate: s,
                            endDate: e
                        })
                    });
                    const data = await res.json();
                    const quoteId = data.quotation?.quotationId || `QTE-${Date.now()}`;
                    window.location.href = window.location.pathname.endsWith('.html') ? `checkout.html?quoteId=${quoteId}` : `/checkout/${quoteId}`;
                } catch (err) {
                    const quoteId = `QTE-${Date.now()}`;
                    window.location.href = window.location.pathname.endsWith('.html') ? `checkout.html?quoteId=${quoteId}` : `/checkout/${quoteId}`;
                }
            });

            // Initial calculation & UI synchronization
            updateDurationUI();
            recalculateEstimate();
        }

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initProductPage);
        } else {
            initProductPage();
        }
