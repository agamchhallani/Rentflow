/* ==========================================================================
   Rentique • Shared Core Client Logic (Auth Modal, Navbar, Theme Toggle)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Prevent double initialization
    if (window.RentiqueScriptInitialized) return;
    window.RentiqueScriptInitialized = true;

    // -------------------------------------------------------------------------
    // 1. Dynamic Auth Modal Injection (Rentique Gold Edition)
    // -------------------------------------------------------------------------
    const modalHTML = `
        <div id="auth-overlay" class="modal-overlay">
            <div class="auth-modal" style="text-align: center;">
                <div style="display: flex; justify-content: center; align-items: center; margin-bottom: 12px;">
                    <img src="/images/rentique-logo.jpg" alt="Rentique" class="brand-logo-img" style="height: 52px; width: auto; border-radius: 10px; border: 1.5px solid var(--gold-500, #d4af37); background: #ffffff; padding: 3px; box-shadow: 0 2px 12px rgba(212, 175, 55, 0.22);">
                </div>
                <div class="brand-tagline" style="font-size: 0.68rem; letter-spacing: 0.18em; color: var(--gold-600); margin-bottom: 16px;">THE CURATED SHARING NETWORK</div>

                <div class="role-toggle-container">
                    <div class="role-toggle-slider" id="role-slider"></div>
                    <button type="button" class="role-btn active" id="btn-user">Renter</button>
                    <button type="button" class="role-btn" id="btn-seller">Owner / Partner</button>
                </div>
                
                <h2 id="auth-title" style="margin-bottom: 8px; font-size: 1.65rem; font-family: var(--font-serif); font-weight: 700; letter-spacing: -0.01em;">Log in to Rentique</h2>
                <p id="auth-subtitle" style="color: var(--text-muted); margin-bottom: 24px; font-size: 0.92rem;">Enter your email address to receive an instant OTP.</p>
                
                <!-- Step 1: Login -->
                <div id="auth-step-1">
                    <input type="email" class="auth-input" id="auth-identifier" placeholder="Email Address (e.g., member@rentique.com)" autocomplete="username">
                    <button type="button" class="btn btn-primary" style="width: 100%; padding: 12px; font-size: 1rem; margin-top: 6px;" id="login-continue">Continue →</button>
                    <p style="margin-top: 18px; font-size: 0.88rem; color: var(--text-muted);">
                        New here? <span id="switch-to-signup" style="color: var(--gold-600); cursor: pointer; font-weight: 700; text-decoration: underline;">Create an account</span>
                    </p>
                </div>

                <!-- Step 1b: Sign-up Flow -->
                <div id="auth-signup" style="display: none;">
                    <input type="text" class="auth-input" id="auth-name" placeholder="Full Legal Name" autocomplete="name">
                    <input type="email" class="auth-input" id="auth-new-identifier" placeholder="Email Address (e.g., member@rentique.com)" autocomplete="email">
                    <button type="button" class="btn btn-primary" style="width: 100%; padding: 12px; font-size: 1rem; margin-top: 6px;" id="signup-continue">Send Verification Code →</button>
                    <p style="margin-top: 18px; font-size: 0.88rem; color: var(--text-muted);">
                        Already have an account? <span id="switch-to-login" style="color: var(--gold-600); cursor: pointer; font-weight: 700; text-decoration: underline;">Log in</span>
                    </p>
                </div>

                <!-- Step 2: OTP Verification -->
                <div id="auth-step-2" style="display: none;">
                    <div id="otp-helper-container" style="display: none;" class="otp-helper-card">
                        <div>
                            <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Email OTP Verification</div>
                            <div class="otp-helper-code" id="otp-code-preview">123456</div>
                        </div>
                        <button type="button" class="otp-autofill-btn" id="btn-autofill-otp">Auto-Fill Code</button>
                    </div>

                    <p style="color: #10b981; margin-bottom: 10px; font-size: 0.88rem; font-weight: 600;">✦ OTP dispatched to your registered address!</p>
                    <div id="otp-expiry-timer" style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 10px;">Expires in 10:00</div>
                    <input type="text" class="auth-input" id="auth-otp" placeholder="Enter 6-digit OTP" maxlength="6" inputmode="numeric" style="text-align: center; letter-spacing: 4px; font-size: 1.2rem; font-weight: 700;">
                    <div id="auth-otp-feedback" style="display: none; font-size: 0.8rem; color: #ef4444; margin: 4px 0 8px;"></div>
                    <button type="button" class="btn btn-primary" style="width: 100%; padding: 12px; font-size: 1rem; margin-top: 8px;" id="login-submit">Verify & Login</button>
                    
                    <p style="margin-top: 15px; font-size: 0.85rem; color: var(--text-muted);">
                        Didn't receive code? <span id="resend-otp-btn" style="color: var(--gold-600); cursor: pointer; font-weight: 600; text-decoration: underline;">Resend</span>
                    </p>
                </div>

                <p style="margin-top: 22px; font-size: 0.88rem; color: var(--text-muted); cursor: pointer;" id="close-modal">Cancel</p>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    const authOverlay = document.getElementById('auth-overlay');
    const step1 = document.getElementById('auth-step-1');
    const step2 = document.getElementById('auth-step-2');
    const signupStep = document.getElementById('auth-signup');
    const authTitle = document.getElementById('auth-title');
    const authSubtitle = document.getElementById('auth-subtitle');
    const otpHelperContainer = document.getElementById('otp-helper-container');
    const otpCodePreview = document.getElementById('otp-code-preview');
    const btnAutofillOtp = document.getElementById('btn-autofill-otp');

    // -------------------------------------------------------------------------
    // 2. Role Toggle Logic (User vs Seller sliding pill)
    // -------------------------------------------------------------------------
    const btnUser = document.getElementById('btn-user');
    const btnSeller = document.getElementById('btn-seller');
    const roleSlider = document.getElementById('role-slider');
    let currentRole = localStorage.getItem('rentflow_role') || 'user';

    const setRole = (role) => {
        currentRole = role;
        if (role === 'seller') {
            roleSlider.style.transform = 'translateX(100%)';
            btnSeller.classList.add('active');
            btnUser.classList.remove('active');
            authTitle.innerText = 'Partner Portal Access';
            authSubtitle.innerText = 'Manage inventory, verify returns, and review payout invoices.';
        } else {
            roleSlider.style.transform = 'translateX(0)';
            btnUser.classList.add('active');
            btnSeller.classList.remove('active');
            authTitle.innerText = 'Log in to Rentique';
            authSubtitle.innerText = 'Enter your email address to receive an instant OTP.';
        }
    };

    if (btnUser) btnUser.addEventListener('click', () => setRole('user'));
    if (btnSeller) btnSeller.addEventListener('click', () => setRole('seller'));

    // -------------------------------------------------------------------------
    // 3. User Profile State in Navbar & Owner Portal Role Guard
    // -------------------------------------------------------------------------
    const updateNavbarAuthStatus = () => {
        const user = localStorage.getItem('rentique_user') || localStorage.getItem('rentflow_user');
        const userName = localStorage.getItem('rentique_user_name') || (user ? user.split('@')[0] : 'Member');
        const role = (localStorage.getItem('rentique_role') || localStorage.getItem('rentflow_role') || 'user').toLowerCase();
        const isOwner = Boolean(user && (role === 'seller' || role === 'owner' || role === 'admin'));

        // Synchronize auth and owner classes on html and body for immediate CSS activation
        if (user) {
            document.documentElement.classList.add('is-authenticated', 'user-logged-in');
            document.body.classList.add('is-authenticated', 'user-logged-in');
        } else {
            document.documentElement.classList.remove('is-authenticated', 'user-logged-in');
            document.body.classList.remove('is-authenticated', 'user-logged-in');
        }

        if (isOwner) {
            document.documentElement.classList.add('is-owner');
            document.body.classList.add('is-owner');
        } else {
            document.documentElement.classList.remove('is-owner');
            document.body.classList.remove('is-owner');
        }

        // Toggle Owner-Only items in all navbar links ("Demand Radar", "Owner Portal", "Operations")
        document.querySelectorAll('.nav-links li').forEach(li => {
            const link = li.querySelector('a');
            if (!link) return;
            const href = (link.getAttribute('href') || '').toLowerCase();
            const text = link.innerText.trim().toLowerCase();

            // Operations, Demand Radar, and Owner Portal are strictly for owner/seller after login
            if (href.includes('dashboard') || text.includes('owner portal') ||
                href.includes('demand-radar') || text.includes('demand radar') ||
                href.includes('admin') || text.includes('operations')) {
                li.classList.add('nav-owner-only');
                li.style.display = isOwner ? 'inline-block' : 'none';
            }
        });

        // Globally guarantee all login/signup buttons are completely removed and hidden when logged in
        document.querySelectorAll('#navbar-login-btn, #navbar-signup-btn').forEach(btn => {
            if (user) {
                btn.style.setProperty('display', 'none', 'important');
                btn.classList.add('hidden');
                btn.remove();
            } else {
                btn.style.removeProperty('display');
                btn.classList.remove('hidden');
            }
        });

        // Update nav-actions buttons & user profile menu
        document.querySelectorAll('.nav-actions').forEach(nav => {
            const authBtns = Array.from(nav.querySelectorAll('button, a')).filter(b =>
                b.id === 'navbar-login-btn' || b.id === 'navbar-signup-btn' ||
                b.innerText.trim() === 'Log in' || b.innerText.trim() === 'Sign in' || b.innerText.trim() === 'Sign up'
            );

            // Remove any pre-existing profile menu to re-render cleanly
            const existingMenu = nav.querySelector('#nav-user-menu-container');
            if (existingMenu) existingMenu.remove();

            if (!user) {
                // User is logged out -> Show Log in and Sign up buttons
                authBtns.forEach(b => {
                    b.style.removeProperty('display');
                    b.classList.remove('hidden');
                });
            } else {
                // User is logged in -> Remove Log in / Sign up buttons
                authBtns.forEach(b => {
                    b.style.setProperty('display', 'none', 'important');
                    b.classList.add('hidden');
                    b.remove();
                });

                const esc = window.RentiqueEscapeHtml || (v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'));
                const safeFirstLetter = esc((userName.charAt(0) || user.charAt(0) || 'U').toUpperCase());
                const shortName = userName.length > 14 ? userName.substring(0, 12) + '...' : userName;
                const roleLabel = (role === 'seller' || role === 'owner') ? 'Owner' : (role === 'admin' ? 'Admin' : 'Renter');
                const isDark = document.body.classList.contains('dark-theme');

                const profileMenuHTML = `
                    <div class="user-profile-menu-container" id="nav-user-menu-container">
                        <button type="button" class="user-profile-btn" id="nav-user-profile-btn" aria-haspopup="true" aria-expanded="false" title="Account profile & options">
                            <div class="user-avatar-circle">${safeFirstLetter}</div>
                            <div style="display: flex; flex-direction: column; text-align: left; line-height: 1.15;">
                                <span style="font-size: 0.82rem; font-weight: 700; color: var(--text-main);">${esc(shortName)}</span>
                                <span class="user-badge-role" style="font-size: 0.68rem; color: var(--gold-600); font-weight: 700; letter-spacing: 0.03em;">${esc(roleLabel)}</span>
                            </div>
                            <span style="font-size: 0.72rem; color: var(--gold-600); margin-left: 2px;">▾</span>
                        </button>

                        <div class="user-profile-dropdown" id="nav-profile-dropdown">
                            <!-- User Account Details -->
                            <div style="padding: 12px 18px 10px; border-bottom: 1px solid var(--border-color, rgba(197, 161, 90, 0.25)); margin-bottom: 6px;">
                                <div style="font-size: 0.9rem; font-weight: 800; color: var(--text-main); line-height: 1.2;">${esc(userName)}</div>
                                <div style="font-size: 0.76rem; color: var(--text-muted); word-break: break-all; margin-top: 2px;">${esc(user)}</div>
                                <div style="margin-top: 6px; display: inline-flex; align-items: center; gap: 4px; font-size: 0.68rem; font-weight: 800; padding: 2px 8px; border-radius: 12px; background: rgba(212,175,55,0.15); color: var(--gold-600); text-transform: uppercase;">
                                    ${isOwner ? '👑 Verified Fleet Partner' : '✦ Curated Member'}
                                </div>
                            </div>

                            <!-- Options List -->
                            <div style="padding: 4px 0;">
                                <!-- 1. Theme Toggle Option (Working) -->
                                <button type="button" class="profile-menu-item" id="menu-btn-theme" title="Toggle Light and Dark Theme">
                                    <span style="display: flex; align-items: center; gap: 10px;">
                                        <span id="menu-theme-icon" style="font-size: 1.05rem;">${isDark ? '🌙' : '☀️'}</span>
                                        <span>Theme Mode</span>
                                    </span>
                                    <span id="menu-theme-badge" style="font-size: 0.72rem; font-weight: 700; color: var(--gold-600); background: rgba(212,175,55,0.12); padding: 2px 8px; border-radius: 10px;">${isDark ? 'Dark' : 'Light'}</span>
                                </button>

                                <!-- 2. Analysis Option (Working) -->
                                <a href="${isOwner ? 'demand-radar.html' : 'my-rentals.html'}" class="profile-menu-item" id="menu-btn-analysis" title="${isOwner ? 'AI Demand Radar & Market Analysis' : 'My Rentals & Usage Analytics'}">
                                    <span style="display: flex; align-items: center; gap: 10px;">
                                        <span style="font-size: 1.05rem;">📊</span>
                                        <span>${isOwner ? 'Analysis (Demand Radar)' : 'Analysis & Rentals'}</span>
                                    </span>
                                    <span style="font-size: 0.72rem; color: var(--gold-600); font-weight: 700;">View ↗</span>
                                </a>

                                ${isOwner ? `
                                <!-- 3. Owner Fleet Portal (Working for Owner) -->
                                <a href="dashboard.html" class="profile-menu-item" id="menu-btn-owner-portal" title="Manage listed equipment, returns & payouts">
                                    <span style="display: flex; align-items: center; gap: 10px;">
                                        <span style="font-size: 1.05rem;">👑</span>
                                        <span>Owner Portal</span>
                                    </span>
                                    <span style="font-size: 0.72rem; color: var(--gold-600); font-weight: 700;">Manage ↗</span>
                                </a>

                                <!-- 3b. Seller & Fleet Console (Owner & Admin) -->
                                <a href="admin.html" class="profile-menu-item" id="menu-btn-admin-console" title="Seller & Fleet Management Console">
                                    <span style="display: flex; align-items: center; gap: 10px;">
                                        <span style="font-size: 1.05rem;">🚚</span>
                                        <span>Seller & Fleet Hub</span>
                                    </span>
                                    <span style="font-size: 0.72rem; color: var(--gold-600); font-weight: 700;">Console ↗</span>
                                </a>

                                <!-- 3c. Executive Financial Reports (Working for Owner) -->
                                <a href="admin-reports.html" class="profile-menu-item" id="menu-btn-reports" title="Executive Financial & Payout Reports">
                                    <span style="display: flex; align-items: center; gap: 10px;">
                                        <span style="font-size: 1.05rem;">📈</span>
                                        <span>Executive Reports</span>
                                    </span>
                                    <span style="font-size: 0.72rem; color: var(--gold-600); font-weight: 700;">Reports ↗</span>
                                </a>
                                ` : `
                                <!-- 3d. List Item Opportunity for Renter -->
                                <a href="list-item.html" class="profile-menu-item" id="menu-btn-list-item" title="Monetize equipment as an owner">
                                    <span style="display: flex; align-items: center; gap: 10px;">
                                        <span style="font-size: 1.05rem;">✨</span>
                                        <span>Become an Owner</span>
                                    </span>
                                    <span style="font-size: 0.72rem; color: var(--gold-600); font-weight: 700;">Start +</span>
                                </a>
                                `}

                                <div style="height: 1px; background: var(--border-color, rgba(197, 161, 90, 0.25)); margin: 6px 0;"></div>

                                <!-- 4. Logout Option (Working) -->
                                <button type="button" class="profile-menu-item logout-item" id="menu-btn-logout" title="Sign out of Rentique">
                                    <span style="display: flex; align-items: center; gap: 10px;">
                                        <span style="font-size: 1.05rem;">🚪</span>
                                        <span>Log out</span>
                                    </span>
                                    <span style="font-size: 0.72rem; font-weight: 700;">Sign out</span>
                                </button>
                            </div>
                        </div>
                    </div>
                `;

                nav.insertAdjacentHTML('beforeend', profileMenuHTML);

                // Setup Dropdown Interactive Listeners
                const profileBtn = nav.querySelector('#nav-user-profile-btn');
                const dropdownMenu = nav.querySelector('#nav-profile-dropdown');
                const themeBtn = nav.querySelector('#menu-btn-theme');
                const logoutBtn = nav.querySelector('#menu-btn-logout');

                if (profileBtn && dropdownMenu) {
                    profileBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const isOpen = dropdownMenu.classList.contains('open');
                        dropdownMenu.classList.toggle('open', !isOpen);
                        profileBtn.classList.toggle('active', !isOpen);
                    });
                }

                // Theme Toggle from Dropdown
                if (themeBtn) {
                    themeBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        document.body.classList.toggle('dark-theme');
                        const isNowDark = document.body.classList.contains('dark-theme');
                        localStorage.setItem('rentique_theme', isNowDark ? 'dark' : 'light');
                        localStorage.setItem('rentflow_theme', isNowDark ? 'dark' : 'light');

                        // Update dropdown theme item
                        const icon = document.getElementById('menu-theme-icon');
                        const badge = document.getElementById('menu-theme-badge');
                        if (icon) icon.innerText = isNowDark ? '🌙' : '☀️';
                        if (badge) badge.innerText = isNowDark ? 'Dark' : 'Light';

                        // Update main navbar theme button if present
                        const mainThemeBtn = document.getElementById('theme-toggle');
                        if (mainThemeBtn) mainThemeBtn.innerText = isNowDark ? '🌙' : '☀️';
                    });
                }

                // Logout Handler
                if (logoutBtn) {
                    logoutBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        localStorage.removeItem('rentique_user');
                        localStorage.removeItem('rentique_user_name');
                        localStorage.removeItem('rentique_role');
                        localStorage.removeItem('rentique_token');
                        localStorage.removeItem('rentique_avatar');
                        localStorage.removeItem('rentflow_user');
                        localStorage.removeItem('rentflow_role');
                        localStorage.removeItem('rentflow_token');

                        // Reset owner styling
                        document.documentElement.classList.remove('is-owner');
                        document.body.classList.remove('is-owner');

                        // Re-run navbar update
                        updateNavbarAuthStatus();

                        // If user is currently on an owner-only or restricted page, redirect to index
                        const currentPath = window.location.pathname.toLowerCase();
                        if (currentPath.includes('dashboard') || currentPath.includes('demand-radar') || currentPath.includes('admin')) {
                            window.location.href = 'index.html';
                        } else {
                            window.location.reload();
                        }
                    });
                }
            }
        });
    };

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#nav-user-menu-container')) {
            document.querySelectorAll('#nav-profile-dropdown').forEach(dd => dd.classList.remove('open'));
            document.querySelectorAll('#nav-user-profile-btn').forEach(b => b.classList.remove('active'));
        }
    });

    updateNavbarAuthStatus();

    // -------------------------------------------------------------------------
    // 4. Modal Open & Close Triggers
    // -------------------------------------------------------------------------
    const openModal = () => {
        if (step1) step1.style.display = 'block';
        if (step2) step2.style.display = 'none';
        if (signupStep) signupStep.style.display = 'none';
        setRole(currentRole);
        if (authOverlay) authOverlay.classList.add('active');
    };

    // Only intercept specific triggers with data-open-auth-modal="true" or #bento-test-auth
    document.querySelectorAll('[data-open-auth-modal="true"], #bento-test-auth').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const user = localStorage.getItem('rentique_user') || localStorage.getItem('rentflow_user');
            if (!user) {
                e.preventDefault();
                openModal();
            }
        });
    });

    const swSignup = document.getElementById('switch-to-signup');
    if (swSignup) {
        swSignup.addEventListener('click', () => {
            if (step1) step1.style.display = 'none';
            if (signupStep) signupStep.style.display = 'block';
            if (authTitle) authTitle.innerText = 'Create an Account';
            if (authSubtitle) authSubtitle.innerText = 'Join Rentique to rent curated equipment and earn as an owner.';
        });
    }

    const swLogin = document.getElementById('switch-to-login');
    if (swLogin) {
        swLogin.addEventListener('click', () => {
            if (signupStep) signupStep.style.display = 'none';
            if (step1) step1.style.display = 'block';
            setRole(currentRole);
        });
    }

    const closeMod = document.getElementById('close-modal');
    if (closeMod) {
        closeMod.addEventListener('click', () => {
            if (authOverlay) authOverlay.classList.remove('active');
        });
    }

    if (authOverlay) {
        authOverlay.addEventListener('click', (e) => {
            if (e.target === authOverlay) {
                authOverlay.classList.remove('active');
            }
        });
    }

    // -------------------------------------------------------------------------
    // 5. OTP Dispatch & Verification
    // -------------------------------------------------------------------------
    let lastGeneratedOtp = '';

    const handleSendOtp = async (identifier) => {
        try {
            const res = await fetch('/api/auth/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier })
            });
            const data = await res.json();

            if (!res.ok || !data.success) {
                alert(data.message || 'Failed to dispatch OTP. Please check your identifier.');
                return;
            }

            lastGeneratedOtp = data.mockDelivery || data.otpPreview || '';
            if (step1) step1.style.display = 'none';
            if (signupStep) signupStep.style.display = 'none';
            if (step2) step2.style.display = 'block';

            // Show test OTP helper only when preview/simulated code is provided
            if (otpHelperContainer && otpCodePreview) {
                if (lastGeneratedOtp) {
                    otpCodePreview.innerText = lastGeneratedOtp;
                    otpHelperContainer.style.display = 'flex';
                } else {
                    otpHelperContainer.style.display = 'none';
                }
            }

            const fb = document.getElementById('auth-otp-feedback');
            if (fb) fb.style.display = 'none';

            // Live OTP expiry countdown
            const expiryEl = document.getElementById('otp-expiry-timer');
            let remainingSec = Number(data.expiresInSeconds || 600);
            if (window._rentiqueOtpExpiryTimer) clearInterval(window._rentiqueOtpExpiryTimer);
            const renderExpiry = () => {
                if (!expiryEl) return;
                const mins = String(Math.floor(remainingSec / 60)).padStart(2, '0');
                const secs = String(remainingSec % 60).padStart(2, '0');
                expiryEl.innerText = remainingSec > 0 ? `Expires in ${mins}:${secs}` : 'Code expired — please resend';
            };
            renderExpiry();
            window._rentiqueOtpExpiryTimer = setInterval(() => {
                remainingSec = Math.max(0, remainingSec - 1);
                renderExpiry();
                if (remainingSec <= 0) clearInterval(window._rentiqueOtpExpiryTimer);
            }, 1000);

            // 30s Resend Cooldown
            const rBtn = document.getElementById('resend-otp-btn');
            if (rBtn) {
                let cd = 30;
                if (window._rentiqueResendTimer) clearInterval(window._rentiqueResendTimer);
                rBtn.style.pointerEvents = 'none';
                rBtn.style.opacity = '0.5';
                rBtn.innerText = `Resend (${cd}s)`;
                window._rentiqueResendTimer = setInterval(() => {
                    cd--;
                    if (cd <= 0) {
                        clearInterval(window._rentiqueResendTimer);
                        rBtn.style.pointerEvents = 'auto';
                        rBtn.style.opacity = '1';
                        rBtn.innerText = 'Resend';
                    } else {
                        rBtn.innerText = `Resend (${cd}s)`;
                    }
                }, 1000);
            }

            // Focus OTP field
            const otpInput = document.getElementById('auth-otp');
            if (otpInput) otpInput.focus();
        } catch (err) {
            alert("Connection error. Make sure server is active.");
        }
    };

    const loginCont = document.getElementById('login-continue');
    if (loginCont) {
        loginCont.addEventListener('click', () => {
            const idInput = document.getElementById('auth-identifier');
            const val = idInput ? idInput.value.trim() : '';
            if (val.includes('@') && val.includes('.')) {
                handleSendOtp(val);
            } else {
                alert("Please enter a valid email address.");
            }
        });
    }

    const signupCont = document.getElementById('signup-continue');
    if (signupCont) {
        signupCont.addEventListener('click', () => {
            const newIdInput = document.getElementById('auth-new-identifier');
            const nameInput = document.getElementById('auth-name');
            const idInput = document.getElementById('auth-identifier');
            const val = newIdInput ? newIdInput.value.trim() : '';
            const name = nameInput ? nameInput.value.trim() : '';
            if (val.includes('@') && val.includes('.') && name.length >= 2) {
                if (idInput) idInput.value = val;
                handleSendOtp(val);
            } else {
                alert("Please provide both your name and a valid email address.");
            }
        });
    }

    if (btnAutofillOtp) {
        btnAutofillOtp.addEventListener('click', () => {
            if (lastGeneratedOtp) {
                const otpInput = document.getElementById('auth-otp');
                if (otpInput) otpInput.value = lastGeneratedOtp;
            }
        });
    }

    const resendBtn = document.getElementById('resend-otp-btn');
    if (resendBtn) {
        resendBtn.addEventListener('click', () => {
            const idInput = document.getElementById('auth-identifier');
            const val = idInput ? idInput.value.trim() : '';
            if (val) {
                handleSendOtp(val);
            }
        });
    }

    const loginSub = document.getElementById('login-submit');
    if (loginSub) {
        loginSub.addEventListener('click', async () => {
            const idInput = document.getElementById('auth-identifier');
            const otpInput = document.getElementById('auth-otp');
            const identifier = idInput ? idInput.value.trim() : '';
            const otp = otpInput ? otpInput.value.trim() : '';

            if (!otp) {
                alert("Please enter the 6-digit OTP.");
                return;
            }

            try {
                const res = await fetch('/api/auth/verify-otp', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ identifier, otp })
                });

                if (res.ok) {
                    const data = await res.json();
                    authOverlay.classList.remove('active');
                    if (data.token) {
                        localStorage.setItem('rentique_token', data.token);
                        localStorage.setItem('rentflow_token', data.token);
                    }
                    const userEmail = data.user?.email || identifier;
                    const userName = data.user?.name || userEmail.split('@')[0];
                    localStorage.setItem('rentique_user', userEmail);
                    localStorage.setItem('rentique_user_name', userName);
                    localStorage.setItem('rentique_role', currentRole);
                    localStorage.setItem('rentique_verified', String(Boolean(data.verification?.isEmailVerified ?? true)));
                    localStorage.setItem('rentflow_user', userEmail);
                    localStorage.setItem('rentflow_role', currentRole);
                    if (window._rentiqueOtpExpiryTimer) clearInterval(window._rentiqueOtpExpiryTimer);
                    if (window._rentiqueResendTimer) clearInterval(window._rentiqueResendTimer);
                    updateNavbarAuthStatus();

                    // Clear fields
                    document.getElementById('auth-otp').value = '';
                    document.getElementById('auth-identifier').value = '';

                    // Subtle feedback
                    setTimeout(() => {
                        alert(`Welcome to Rentique, ${identifier}! You are logged in as a ${currentRole.toUpperCase()}.`);
                    }, 100);
                } else {
                    const err = await res.json();
                    const fb = document.getElementById('auth-otp-feedback');
                    if (fb) {
                        fb.innerText = err.message || 'Invalid OTP';
                        fb.style.display = 'block';
                    } else {
                        alert(`Authentication failed: ${err.message || 'Invalid OTP'}`);
                    }
                }
            } catch (err) {
                alert("Error communicating with server.");
            }
        });
    }

    // -------------------------------------------------------------------------
    // 6. Theme Toggle (Warm Ivory Default <-> Obsidian & Gold)
    // -------------------------------------------------------------------------
    const themeToggleBtn = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('rentique_theme') || localStorage.getItem('rentflow_theme');

    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        if (themeToggleBtn) themeToggleBtn.innerText = '🌙';
    } else {
        document.body.classList.remove('dark-theme');
        if (themeToggleBtn) themeToggleBtn.innerText = '☀️';
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('dark-theme');
            const isDark = document.body.classList.contains('dark-theme');
            themeToggleBtn.innerText = isDark ? '🌙' : '☀️';
            localStorage.setItem('rentique_theme', isDark ? 'dark' : 'light');
            localStorage.setItem('rentflow_theme', isDark ? 'dark' : 'light');
        });
    }

    // -------------------------------------------------------------------------
    // 10. Navbar Glass Scroll Elevation
    // -------------------------------------------------------------------------
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (navbar) {
            if (window.scrollY > 40) {
                navbar.style.background = 'var(--navbar-bg-scrolled)';
                navbar.style.boxShadow = 'var(--shadow-md)';
            } else {
                navbar.style.background = 'var(--navbar-bg)';
                navbar.style.boxShadow = 'none';
            }
        }
    });
});

window.RentiqueEscapeHtml = window.RentiqueEscapeHtml || function (value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
};

window.RentiqueSafeUrl = window.RentiqueSafeUrl || function (url, fallback) {
    const raw = String(url || '').trim();
    if (!raw) return fallback || '';
    if (/^(https?:\/\/|\/|\.\/|\.\.\/|assets\/|images\/)/i.test(raw)) return raw;
    return fallback || '';
};
