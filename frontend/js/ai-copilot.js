/**
 * RentFlow Unified Rental Management & GenAI Platform
 * AI Rental Copilot • Neural Gear Concierge (Client-Side Intelligence Engine)
 * 
 * Features:
 * - Deterministic Natural Language Understanding (NLU) matching engine
 * - 6 Core Demonstration Prompts + Keyword/Intent Extractor
 * - Contextual Awareness (Product Configurator, Checkout, Reports, Storefront)
 * - Interactive Product Recommendation Cards & Comparison Sheets
 * - Floating Launcher FAB with Smooth Micro-Transitions
 * - Strict adherence to White & Gold Luxury Design System (21st.dev Tokens)
 * - 100% Client-Side • Zero Backend or Paid API Key Requirements
 */

(function () {
    'use strict';

    // Prevent double initialization
    if (window.RentFlowCopilotInitialized) return;
    window.RentFlowCopilotInitialized = true;

    // =========================================================================
    // 1. CENTRALIZED PRODUCT CATALOG & MORE DATA (Managed by more_data.py)
    // =========================================================================
    // <MORE_DATA_START>
    const MOCK_CATALOG = [
        {
            id: '1',
            name: 'Pro Cinema Camera Rig (Sony FX3)',
            category: 'Cinema & Video',
            dailyRate: 3500,
            securityDeposit: 5000,
            stockCount: 4,
            availableUnits: 3,
            imageUrl: 'https://cdn.21st.dev/assets/mirror/31/31ee902b46038d690f949a8be82c4b5673d554eac7456974c04950d78b4efe3d.jpg',
            shortDesc: 'Full-frame 4K 120p cinema camera with XLR audio handle, Tilta cage & V-mount power.',
            productUrl: '/product/1',
            accessories: [
                'Dual 160GB CFexpress Type A High-Speed Cards',
                'Hollyland Mars 400S Wireless HDMI Video Transmitter',
                'Tilta Mirage Matte Box with Variable ND Filters',
                'Sennheiser MKH-416 Shotgun Microphone Kit'
            ]
        },
        {
            id: '2',
            name: 'Luxury 4-Person Glamping Canvas Yurt',
            category: 'Tents & Glamping',
            dailyRate: 4800,
            securityDeposit: 3000,
            stockCount: 3,
            availableUnits: 2,
            imageUrl: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80',
            shortDesc: '5-meter all-weather waterproof treated canvas yurt with stove flue jack & groundsheet.',
            productUrl: '/product/2',
            accessories: [
                'Portable Cast-Iron Wood Burning Tent Stove',
                'Warm Solar Ambient Fairy String Lighting Pack',
                'Dual Inflatable Luxury Queen Camp Mattresses',
                'Heavy-Duty Anodized Ground Stakes & Guy Ropes'
            ]
        },
        {
            id: '3',
            name: 'Artisanal Campfire Feast Cooking Kit',
            category: 'Outdoor Cooking',
            dailyRate: 2200,
            securityDeposit: 1500,
            stockCount: 6,
            availableUnits: 5,
            imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
            shortDesc: 'Pre-seasoned cast iron dutch oven, tripod hanging grill & chef campfire knives.',
            productUrl: '/product/3',
            accessories: [
                'Hardwood Lump Charcoal & Fire Starter Pack',
                'Heavy-Duty 45L Roto-Molded Ice Cooler',
                'Enamelware Camping Coffee Percolator'
            ]
        },
        {
            id: '4',
            name: 'Twin Cedar Lakeside Canoes Package',
            category: 'Water Sports',
            dailyRate: 5600,
            securityDeposit: 4000,
            stockCount: 2,
            availableUnits: 1,
            imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80',
            shortDesc: 'Pair of hand-crafted 16ft cedar strip canoes with ash paddles, vests & vehicle rack.',
            productUrl: '/product/4',
            accessories: [
                'Waterproof 30L Submersible Dry Bag Backpacks',
                'Vehicle Universal Roof Rack Cushion Pads',
                'Action Camera Swivel Gunwale Mounts'
            ]
        },
        {
            id: '5',
            name: 'Alpine Mountain Sauna & Cedar Soak',
            category: 'Wellness & Spa',
            dailyRate: 6400,
            securityDeposit: 6000,
            stockCount: 2,
            availableUnits: 1,
            imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80',
            shortDesc: 'Mobile wood-fired red cedar barrel sauna with Harvia stove, volcanic stones & plunge tub.',
            productUrl: '/product/5',
            accessories: [
                'Nordic Pine & Eucalyptus Essential Sauna Oils',
                'Traditional Carved Cedar Ladle & Bucket',
                'Brass Precision Thermo-Hygrometer Gauge'
            ]
        },
        {
            id: 'PRJ-01',
            name: 'Laser Cinema 4K Venue Projector (Optoma CinemaX)',
            category: 'Event AV Logistics',
            dailyRate: 4200,
            securityDeposit: 6000,
            stockCount: 3,
            availableUnits: 2,
            imageUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80',
            shortDesc: 'Ultra Short Throw 4K UHD laser projector with 3,000 ANSI lumens & NuForce soundbar.',
            productUrl: '/products.html?q=projector',
            lumens: '3,000 ANSI Lumens',
            resolution: '4K UHD (3840 x 2160)',
            throwRatio: 'Ultra Short Throw (0.25:1)',
            bestFor: 'College Fests, Audits, Bright Indoor Auditoriums'
        },
        {
            id: 'PRJ-02',
            name: 'Pro Portable Cinema Beam Projector (Anker Nebula Cosmos)',
            category: 'Event AV Logistics',
            dailyRate: 2400,
            securityDeposit: 3000,
            stockCount: 5,
            availableUnits: 4,
            imageUrl: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=800&q=80',
            shortDesc: 'Compact 1080p smart projector with 900 ANSI lumens, autofocus & built-in speakers.',
            productUrl: '/products.html?q=projector',
            lumens: '900 ANSI Lumens',
            resolution: 'Full HD 1080p',
            throwRatio: 'Standard Throw (1.2:1)',
            bestFor: 'Outdoor Glamping Nights, Student Hostels, Evening Film Screenings'
        }
    ];
    const COPILOT_CATEGORIES = [];
    const COPILOT_OCCASIONS = [];
    const COPILOT_POLICIES = {};
    const COPILOT_KNOWLEDGE_FAQS = [];
    // <MORE_DATA_END>

    // =========================================================================
    // 2. STYLESHEET INJECTION (Scoped strictly to .copilot-* to preserve UI)
    // =========================================================================
    const COPILOT_CSS = `
        /* Copilot Floating Launcher FAB */
        .copilot-launcher-fab {
            position: fixed;
            bottom: 24px;
            right: 24px;
            background: var(--gold-gradient, linear-gradient(135deg, #d4af37 0%, #f3e5ab 50%, #aa7c11 100%));
            color: #1a1612;
            padding: 12px 20px;
            border-radius: 9999px;
            font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
            font-size: 0.88rem;
            font-weight: 700;
            cursor: pointer;
            box-shadow: 0 8px 24px rgba(212, 175, 55, 0.45);
            z-index: 99999;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
            user-select: none;
            border: 1px solid rgba(255, 255, 255, 0.4);
        }

        .copilot-launcher-fab:hover {
            transform: translateY(-2px) scale(1.02);
            box-shadow: 0 12px 30px rgba(212, 175, 55, 0.6);
        }

        .copilot-sparkle-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: #10b981;
            box-shadow: 0 0 8px #10b981;
            animation: copilotPulse 2s infinite;
        }

        @keyframes copilotPulse {
            0% { transform: scale(0.95); opacity: 0.85; }
            50% { transform: scale(1.25); opacity: 1; }
            100% { transform: scale(0.95); opacity: 0.85; }
        }

        /* Copilot Floating Panel */
        .copilot-panel {
            position: fixed;
            bottom: 84px;
            right: 24px;
            width: 410px;
            max-width: calc(100vw - 32px);
            height: 600px;
            max-height: calc(100vh - 100px);
            background: var(--bg-surface, #ffffff);
            border: 1px solid var(--border-color, #e7e5e4);
            border-radius: 20px;
            box-shadow: 0 20px 48px -10px rgba(26, 22, 18, 0.25), 0 0 0 1px rgba(212, 175, 55, 0.15);
            display: none;
            flex-direction: column;
            z-index: 99999;
            overflow: hidden;
            font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
            animation: copilotSlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }

        body.dark-theme .copilot-panel {
            background: #14120e;
            border-color: rgba(212, 175, 55, 0.25);
            box-shadow: 0 24px 56px -10px rgba(0, 0, 0, 0.7);
        }

        .copilot-panel.active {
            display: flex;
        }

        @keyframes copilotSlideUp {
            from { opacity: 0; transform: translateY(16px) scale(0.97); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }

        /* Header */
        .copilot-header {
            padding: 14px 18px;
            background: linear-gradient(135deg, rgba(212, 175, 55, 0.08) 0%, rgba(212, 175, 55, 0.02) 100%);
            border-bottom: 1px solid var(--border-color, #e7e5e4);
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        body.dark-theme .copilot-header {
            border-bottom-color: rgba(255, 255, 255, 0.08);
            background: rgba(255, 255, 255, 0.02);
        }

        .copilot-brand-title {
            font-size: 0.95rem;
            font-weight: 800;
            color: var(--text-main, #1c1917);
            display: flex;
            align-items: center;
            gap: 8px;
        }
        body.dark-theme .copilot-brand-title { color: #f5f5f4; }

        .copilot-brand-name {
            font-family: var(--font-serif, 'Playfair Display', Georgia, serif);
            font-size: 1.2rem;
            font-weight: 700;
            letter-spacing: -0.02em;
            color: var(--text-main, #1c1917);
        }
        body.dark-theme .copilot-brand-name { color: #f5f5f4; }

        .copilot-context-badge {
            font-size: 0.68rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            color: var(--gold-700, #93751c);
            background: rgba(212, 175, 55, 0.12);
            padding: 2px 7px;
            border-radius: 9999px;
            border: 1px solid rgba(212, 175, 55, 0.25);
        }
        body.dark-theme .copilot-context-badge { color: #f3e5ab; }

        .copilot-header-actions {
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .copilot-icon-btn {
            background: transparent;
            border: none;
            width: 28px;
            height: 28px;
            border-radius: 8px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            color: var(--text-muted, #78716c);
            cursor: pointer;
            font-size: 0.9rem;
            transition: all 0.2s ease;
        }

        .copilot-icon-btn:hover {
            background: var(--bg-muted, #f7f5f0);
            color: var(--text-main, #1c1917);
        }
        body.dark-theme .copilot-icon-btn:hover {
            background: rgba(255, 255, 255, 0.08);
            color: #ffffff;
        }

        /* Conversation Body */
        .copilot-body {
            flex: 1;
            padding: 16px;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 14px;
            scroll-behavior: smooth;
        }

        /* Message Bubbles */
        .copilot-msg-row {
            display: flex;
            flex-direction: column;
            max-width: 88%;
        }

        .copilot-msg-row.user {
            align-self: flex-end;
            align-items: flex-end;
        }

        .copilot-msg-row.ai {
            align-self: flex-start;
            align-items: flex-start;
        }

        .copilot-msg {
            padding: 10px 14px;
            border-radius: 14px;
            font-size: 0.88rem;
            line-height: 1.5;
            word-break: break-word;
        }

        .copilot-msg-user {
            background: var(--gold-gradient, linear-gradient(135deg, #d4af37 0%, #f3e5ab 50%, #aa7c11 100%));
            color: #1a1612;
            font-weight: 600;
            border-bottom-right-radius: 4px;
            box-shadow: 0 2px 6px rgba(212, 175, 55, 0.25);
        }

        .copilot-msg-ai {
            background: var(--bg-muted, #f7f5f0);
            border: 1px solid var(--border-color, #e7e5e4);
            color: var(--text-main, #1c1917);
            border-bottom-left-radius: 4px;
        }
        body.dark-theme .copilot-msg-ai {
            background: rgba(255, 255, 255, 0.04);
            border-color: rgba(255, 255, 255, 0.08);
            color: #e7e5e4;
        }

        .copilot-meta-stamp {
            font-size: 0.68rem;
            color: var(--text-muted, #a8a29e);
            margin-top: 4px;
            padding: 0 4px;
        }

        /* Recommendation Product Card in Chat */
        .copilot-product-card {
            background: var(--bg-surface, #ffffff);
            border: 1px solid var(--border-color, #e7e5e4);
            border-radius: 12px;
            overflow: hidden;
            margin-top: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
            transition: all 0.2s ease;
        }
        body.dark-theme .copilot-product-card {
            background: #181510;
            border-color: rgba(212, 175, 55, 0.2);
        }

        .copilot-product-card:hover {
            border-color: #d4af37;
            transform: translateY(-2px);
        }

        .copilot-card-img {
            width: 100%;
            height: 120px;
            object-fit: cover;
            border-bottom: 1px solid var(--border-color, #e7e5e4);
        }

        .copilot-card-content {
            padding: 10px 12px;
        }

        .copilot-card-title {
            font-size: 0.88rem;
            font-weight: 700;
            color: var(--text-main, #1c1917);
            margin-bottom: 4px;
        }
        body.dark-theme .copilot-card-title { color: #f5f5f4; }

        .copilot-card-desc {
            font-size: 0.76rem;
            color: var(--text-muted, #78716c);
            margin-bottom: 8px;
            line-height: 1.4;
        }

        .copilot-card-footer {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-top: 8px;
            border-top: 1px solid var(--border-color, #e7e5e4);
            gap: 6px;
        }
        body.dark-theme .copilot-card-footer {
            border-top-color: rgba(255, 255, 255, 0.08);
        }

        .copilot-card-price {
            font-size: 0.95rem;
            font-weight: 800;
            color: var(--gold-700, #93751c);
        }
        body.dark-theme .copilot-card-price { color: #e5c158; }

        .copilot-card-action-btn {
            background: var(--gold-gradient, linear-gradient(135deg, #d4af37 0%, #f3e5ab 50%, #aa7c11 100%));
            color: #1a1612;
            border: none;
            padding: 6px 11px;
            border-radius: 9999px;
            font-size: 0.74rem;
            font-weight: 700;
            cursor: pointer;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 4px;
            transition: transform 0.15s ease;
        }
        .copilot-card-action-btn:hover { transform: translateY(-1px); }
        .copilot-card-action-btn:disabled { opacity: 0.6; cursor: wait; }

        .copilot-card-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            margin-top: 8px;
        }

        .copilot-card-avail-btn {
            background: rgba(16, 185, 129, 0.12);
            color: #059669;
            border: 1px solid rgba(16, 185, 129, 0.35);
            padding: 5px 10px;
            border-radius: 9999px;
            font-size: 0.73rem;
            font-weight: 700;
            cursor: pointer;
        }
        body.dark-theme .copilot-card-avail-btn { color: #34d399; }

        .copilot-card-view-btn {
            background: var(--bg-muted, #f7f5f0);
            color: var(--text-main, #1c1917);
            border: 1px solid var(--border-color, #e7e5e4);
            padding: 5px 9px;
            border-radius: 9999px;
            font-size: 0.72rem;
            font-weight: 600;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
        }
        body.dark-theme .copilot-card-view-btn {
            background: rgba(255, 255, 255, 0.06);
            color: #d6d3d1;
            border-color: rgba(255, 255, 255, 0.12);
        }

        .copilot-avail-box {
            display: none;
            margin-top: 8px;
            padding: 8px 10px;
            border-radius: 10px;
            background: var(--bg-muted, #f7f5f0);
            border: 1px solid var(--border-color, #e7e5e4);
            font-size: 0.74rem;
        }
        body.dark-theme .copilot-avail-box {
            background: rgba(255, 255, 255, 0.04);
            border-color: rgba(255, 255, 255, 0.1);
        }
        .copilot-avail-box.open { display: block; }

        .copilot-avail-dates {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 6px;
            margin: 6px 0;
        }
        .copilot-avail-dates input {
            width: 100%;
            padding: 4px 6px;
            border-radius: 6px;
            border: 1px solid var(--border-color, #d6d3d1);
            background: var(--bg-surface, #ffffff);
            color: var(--text-main, #1c1917);
            font-size: 0.72rem;
            font-family: inherit;
        }
        body.dark-theme .copilot-avail-dates input {
            background: #14120e;
            color: #f5f5f4;
            border-color: rgba(255, 255, 255, 0.15);
        }
        .copilot-avail-result {
            margin-top: 6px;
            font-weight: 600;
            line-height: 1.35;
        }

        .copilot-btn-direct-book {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: #ffffff;
            border: none;
            padding: 6px 12px;
            border-radius: 9999px;
            font-size: 0.74rem;
            font-weight: 700;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 4px;
            transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .copilot-btn-direct-book:hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 10px rgba(16, 185, 129, 0.35);
        }
        .copilot-btn-direct-book:disabled { opacity: 0.6; cursor: wait; }

        .copilot-book-box {
            display: none;
            margin-top: 8px;
            padding: 10px;
            border-radius: 10px;
            background: rgba(16, 185, 129, 0.06);
            border: 1px solid rgba(16, 185, 129, 0.28);
            font-size: 0.74rem;
        }
        body.dark-theme .copilot-book-box {
            background: rgba(16, 185, 129, 0.08);
            border-color: rgba(16, 185, 129, 0.3);
        }
        .copilot-book-box.open { display: block; }

        .copilot-book-summary {
            background: var(--bg-surface, #ffffff);
            border: 1px solid var(--border-color, #e7e5e4);
            border-radius: 8px;
            padding: 7px 9px;
            margin: 6px 0;
            font-size: 0.72rem;
            line-height: 1.45;
        }
        body.dark-theme .copilot-book-summary {
            background: #14120e;
            border-color: rgba(255, 255, 255, 0.1);
        }

        .copilot-book-select, .copilot-book-utr {
            width: 100%;
            padding: 5px 8px;
            border-radius: 6px;
            border: 1px solid var(--border-color, #d6d3d1);
            background: var(--bg-surface, #ffffff);
            color: var(--text-main, #1c1917);
            font-size: 0.73rem;
            font-family: inherit;
            margin: 5px 0;
        }
        body.dark-theme .copilot-book-select, body.dark-theme .copilot-book-utr {
            background: #14120e;
            color: #f5f5f4;
            border-color: rgba(255, 255, 255, 0.15);
        }

        .copilot-book-youpi-step {
            display: none;
            margin-top: 8px;
            padding: 8px;
            border-radius: 8px;
            background: var(--bg-surface, #ffffff);
            border: 1px dashed rgba(212, 175, 55, 0.5);
            text-align: center;
        }
        body.dark-theme .copilot-book-youpi-step {
            background: #14120e;
        }
        .copilot-book-youpi-step.open { display: block; }

        .copilot-book-qr svg {
            width: 118px;
            height: 118px;
            margin: 4px auto;
            display: block;
            background: #ffffff;
            padding: 4px;
            border-radius: 6px;
        }

        .copilot-book-receipt {
            display: none;
            margin-top: 8px;
            padding: 9px 10px;
            border-radius: 8px;
            background: rgba(16, 185, 129, 0.12);
            border: 1px solid rgba(16, 185, 129, 0.45);
            font-size: 0.74rem;
            line-height: 1.45;
        }
        .copilot-book-receipt.open { display: block; }

        .copilot-card-compare-btn {
            background: var(--bg-muted, #f7f5f0);
            color: var(--text-main, #1c1917);
            border: 1px solid var(--border-color, #e7e5e4);
            padding: 4px 8px;
            border-radius: 9999px;
            font-size: 0.72rem;
            font-weight: 600;
            cursor: pointer;
        }
        body.dark-theme .copilot-card-compare-btn {
            background: rgba(255, 255, 255, 0.06);
            color: #d6d3d1;
            border-color: rgba(255, 255, 255, 0.1);
        }

        /* Comparison Table in Chat */
        .copilot-compare-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.74rem;
            margin-top: 8px;
            background: var(--bg-surface, #ffffff);
            border: 1px solid var(--border-color, #e7e5e4);
            border-radius: 8px;
            overflow: hidden;
        }
        body.dark-theme .copilot-compare-table {
            background: #181510;
            border-color: rgba(255, 255, 255, 0.08);
        }

        .copilot-compare-table th, .copilot-compare-table td {
            padding: 7px 9px;
            border-bottom: 1px solid var(--border-color, #e7e5e4);
            text-align: left;
        }
        body.dark-theme .copilot-compare-table th, body.dark-theme .copilot-compare-table td {
            border-bottom-color: rgba(255, 255, 255, 0.06);
        }

        .copilot-compare-table th {
            background: rgba(212, 175, 55, 0.08);
            font-weight: 700;
            color: var(--gold-700, #93751c);
        }
        body.dark-theme .copilot-compare-table th { color: #e5c158; }

        /* Typing Indicator Animation */
        .copilot-typing {
            display: none;
            align-items: center;
            gap: 4px;
            padding: 8px 14px;
            background: var(--bg-muted, #f7f5f0);
            border: 1px solid var(--border-color, #e7e5e4);
            border-radius: 14px;
            width: fit-content;
            margin-bottom: 8px;
        }
        body.dark-theme .copilot-typing {
            background: rgba(255, 255, 255, 0.04);
            border-color: rgba(255, 255, 255, 0.08);
        }

        .copilot-typing.active {
            display: flex;
        }

        .copilot-typing-dot {
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: #d4af37;
            animation: copilotBounce 1.4s infinite ease-in-out both;
        }

        .copilot-typing-dot:nth-child(1) { animation-delay: -0.32s; }
        .copilot-typing-dot:nth-child(2) { animation-delay: -0.16s; }

        @keyframes copilotBounce {
            0%, 80%, 100% { transform: scale(0); opacity: 0.4; }
            40% { transform: scale(1); opacity: 1; }
        }

        /* Suggested Prompts Shelf */
        .copilot-prompts-shelf {
            padding: 8px 14px;
            border-top: 1px solid var(--border-color, #e7e5e4);
            background: rgba(212, 175, 55, 0.03);
            display: flex;
            gap: 6px;
            overflow-x: auto;
            white-space: nowrap;
            scrollbar-width: none;
        }
        .copilot-prompts-shelf::-webkit-scrollbar { display: none; }

        .copilot-prompt-chip {
            background: var(--bg-surface, #ffffff);
            border: 1px solid var(--border-color, #e7e5e4);
            color: var(--text-main, #44403c);
            padding: 5px 11px;
            border-radius: 9999px;
            font-size: 0.74rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s ease;
            display: inline-flex;
            align-items: center;
            gap: 5px;
            flex-shrink: 0;
        }
        body.dark-theme .copilot-prompt-chip {
            background: #181510;
            border-color: rgba(255, 255, 255, 0.1);
            color: #d6d3d1;
        }

        .copilot-prompt-chip:hover {
            border-color: #d4af37;
            background: rgba(212, 175, 55, 0.08);
            transform: translateY(-1px);
        }

        /* Input Bar */
        .copilot-input-area {
            padding: 12px 14px;
            border-top: 1px solid var(--border-color, #e7e5e4);
            display: flex;
            align-items: center;
            gap: 8px;
            background: var(--bg-surface, #ffffff);
        }
        body.dark-theme .copilot-input-area {
            background: #14120e;
            border-top-color: rgba(255, 255, 255, 0.08);
        }

        .copilot-input {
            flex: 1;
            padding: 9px 14px;
            border-radius: 9999px;
            border: 1px solid var(--border-color, #e7e5e4);
            background: var(--bg-muted, #f7f5f0);
            color: var(--text-main, #1c1917);
            font-family: inherit;
            font-size: 0.85rem;
            outline: none;
            transition: border-color 0.2s ease;
        }
        body.dark-theme .copilot-input {
            background: rgba(255, 255, 255, 0.04);
            border-color: rgba(255, 255, 255, 0.1);
            color: #f5f5f4;
        }

        .copilot-input:focus {
            border-color: #d4af37;
            box-shadow: 0 0 0 2px rgba(212, 175, 55, 0.2);
        }

        .copilot-send-btn {
            background: var(--gold-gradient, linear-gradient(135deg, #d4af37 0%, #f3e5ab 50%, #aa7c11 100%));
            color: #1a1612;
            border: none;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            font-size: 0.95rem;
            transition: all 0.2s ease;
            flex-shrink: 0;
        }

        .copilot-send-btn:disabled {
            opacity: 0.45;
            cursor: not-allowed;
            transform: none !important;
            box-shadow: none !important;
        }

        .copilot-send-btn:not(:disabled):hover {
            transform: scale(1.08);
            box-shadow: 0 4px 12px rgba(212, 175, 55, 0.4);
        }

        /* Disclaimer Footer */
        .copilot-disclaimer {
            font-size: 0.65rem;
            text-align: center;
            color: var(--text-muted, #a8a29e);
            padding: 4px 12px 8px;
            background: var(--bg-surface, #ffffff);
        }
        body.dark-theme .copilot-disclaimer {
            background: #14120e;
        }
    `;

    // Inject Scoped Stylesheet
    const styleEl = document.createElement('style');
    styleEl.id = 'rentflow-copilot-styles';
    styleEl.innerHTML = COPILOT_CSS;
    document.head.appendChild(styleEl);

    // =========================================================================
    // 3. CONTEXT DETECTION ENGINE
    // =========================================================================
    function detectPageContext() {
        const path = window.location.pathname.toLowerCase();
        
        if (path.includes('/product/')) {
            const prodId = path.split('/product/')[1]?.split('/')[0]?.split('?')[0];
            const matchedProd = MOCK_CATALOG.find(p => p.id === prodId) || MOCK_CATALOG[0];
            return {
                type: 'PRODUCT_CONFIGURATOR',
                badge: '✦ Product Configurator',
                product: matchedProd,
                defaultGreeting: `Hello! You are exploring the **${matchedProd.name}**. I can recommend matching accessories, review rental durations, or calculate your deposit hold. How can I assist?`,
                chips: [
                    'Suggest accessories for this product.',
                    'Show me a rental price breakdown.',
                    'Help me choose the right rental duration.'
                ]
            };
        } else if (path.includes('/checkout')) {
            return {
                type: 'CHECKOUT_ADVISOR',
                badge: '✦ Checkout Advisor',
                defaultGreeting: `Welcome to checkout! I'm here to explain your quotation breakdown, refundable security deposit protection, and payment options.`,
                chips: [
                    'Show me a rental price breakdown.',
                    'Help me choose the right rental duration.',
                    'How does the damage deposit work?'
                ]
            };
        } else if (path.includes('/admin/reports')) {
            return {
                type: 'EXECUTIVE_REPORTS',
                badge: '✦ Executive Intelligence',
                defaultGreeting: `Depot Staff Intelligence Copilot active. I can analyze equipment utilization, revenue yield, and overdue alert status from available records.`,
                chips: [
                    'What is our current equipment utilization?',
                    'Which equipment is generating the highest revenue?',
                    'Show me a rental price breakdown.'
                ]
            };
        } else if (path.includes('/admin/operations')) {
            return {
                type: 'DEPOT_OPERATIONS',
                badge: '✦ Depot Operations',
                defaultGreeting: `Operations Copilot ready. I can assist in verifying handover checklists, calculating overdue late fees, and turnaround buffers.`,
                chips: [
                    'Show me a rental price breakdown.',
                    'Help me choose the right rental duration.',
                    'Recommend equipment for a college fest.'
                ]
            };
        } else {
            // General Storefront or Other Pages
            return {
                type: 'STOREFRONT_CONCIERGE',
                badge: '✦ AI Rental Concierge',
                defaultGreeting: `Welcome to Rentique. I can recommend camera kits, event setups, student essentials, and calculate duration discounts. What can I help you find today?`,
                chips: [
                    'Direct book Sony FX3 right here.',
                    'Check availability & buy Sony FX3.',
                    'Find a professional camera for a weekend.',
                    'I need furniture for a student hostel.',
                    'Suggest event equipment for a wedding.',
                    'Find a laptop within my budget.',
                    'I need camping equipment for three days.'
                ]
            };
        }
    }

    // Helper to get active catalog (merges live RentFlowCatalog with enriched MOCK_CATALOG)
    function getActiveCatalog() {
        const merged = new Map();
        MOCK_CATALOG.forEach(p => merged.set(String(p.id), p));
        if (window.RentFlowCatalog && Array.isArray(window.RentFlowCatalog.rawProducts)) {
            window.RentFlowCatalog.rawProducts.forEach(p => merged.set(String(p.id), { ...(merged.get(String(p.id)) || {}), ...p }));
        }
        return Array.from(merged.values());
    }

    function formatReadableDate(isoStr) {
        if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return isoStr || '';
        const [y, m, d] = isoStr.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    function getDefaultDates(days = 3) {
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        const end = new Date(start);
        end.setDate(start.getDate() + Math.max(1, days - 1));
        const pad2 = (n) => String(n).padStart(2, '0');
        const fmt = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
        const todayStr = fmt(start);
        return { today: todayStr, startDate: todayStr, endDate: fmt(end), durationDays: days };
    }

    function getProductDetailUrl(p) {
        const isHtml = window.location.pathname.endsWith('.html');
        return isHtml ? `product.html?id=${encodeURIComponent(p.id)}` : `/product/${encodeURIComponent(p.id)}`;
    }

    async function checkProductAvailability(product, startDate, endDate) {
        try {
            const url = `/api/products/${encodeURIComponent(product.id)}/availability?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}&quantity=1`;
            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                return {
                    available: Boolean(data.available),
                    availableCount: data.availableCount ?? data.availableUnits ?? 1,
                    bufferHours: data.bufferHours || product.maintenanceBufferHours || 4
                };
            }
        } catch (e) { }

        const avail = product.availableUnits !== undefined ? product.availableUnits : (product.stockCount || 1);
        return {
            available: avail > 0,
            availableCount: avail,
            bufferHours: product.maintenanceBufferHours || 4
        };
    }

    function getCopilotAuth() {
        const authToken = localStorage.getItem('rentique_token') || localStorage.getItem('rentflow_token') || '';
        const authUserRaw = localStorage.getItem('rentique_user') || localStorage.getItem('rentflow_user') || '';
        let authUser = null;
        if (authUserRaw) {
            try { authUser = JSON.parse(authUserRaw); } catch (e) { authUser = { email: 'customer@rentique.com', name: 'Customer' }; }
        }
        return { authToken, authUser, isLoggedIn: Boolean(authToken && authUser) };
    }

    function computeBookingPricing(product, opts = {}) {
        const defaults = getDefaultDates(3);
        const startDate = opts.startDate || defaults.startDate;
        const endDate = opts.endDate || defaults.endDate;
        const sMs = new Date(startDate).getTime();
        const eMs = new Date(endDate).getTime();
        const diffDays = Number.isFinite(sMs) && Number.isFinite(eMs) && eMs >= sMs
            ? Math.max(1, Math.round((eMs - sMs) / 86400000) + 1)
            : 3;

        const dailyRate = Number(product.dailyRate ?? product.price ?? 3500);
        const deposit = Number(product.securityDeposit ?? 5000);
        let subtotal = dailyRate * diffDays;
        let discount = diffDays >= 14 ? Math.round(subtotal * 0.25)
            : (diffDays >= 7 ? Math.round(subtotal * 0.18)
                : (diffDays >= 3 ? Math.round(subtotal * 0.10) : 0));
        let totalPayable = Math.max(0, subtotal - discount) + deposit;

        if (window.RentiqueCatalog && typeof window.RentiqueCatalog.calculateQuotation === 'function') {
            const q = window.RentiqueCatalog.calculateQuotation(product, diffDays, 1);
            if (q) {
                subtotal = q.baseSubtotal;
                discount = q.discountAmount;
                totalPayable = q.estimatedTotal;
            }
        }

        const payMode = opts.paymentMode || 'FULL_UPFRONT';
        const isZeroDemo = payMode === 'ZERO_DEMO';
        const apiOption = payMode === 'DEPOSIT_ESCROW' ? 'DEPOSIT_ESCROW' : 'FULL_UPFRONT';
        const chargeAmount = isZeroDemo ? 0 : (apiOption === 'DEPOSIT_ESCROW' ? deposit : totalPayable);

        return {
            startDate,
            endDate,
            diffDays,
            dailyRate,
            subtotal,
            discount,
            deposit,
            totalPayable,
            payMode,
            apiOption,
            isZeroDemo,
            chargeAmount
        };
    }

    async function createCopilotQuotation(product, pricing) {
        let quoteId = `QTE-AI-${Date.now().toString(36).toUpperCase()}`;
        let subtotal = pricing.subtotal;
        let discount = pricing.discount;
        let totalPayable = pricing.totalPayable;

        try {
            const { authToken } = getCopilotAuth();
            const res = await fetch('/api/quotations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
                },
                body: JSON.stringify({
                    productId: String(product.id || product._id),
                    startDate: pricing.startDate,
                    endDate: pricing.endDate,
                    quantity: 1
                })
            });
            if (res.ok) {
                const data = await res.json();
                if (data.quotationId) quoteId = data.quotationId;
                if (data.pricing) {
                    subtotal = data.pricing.subtotal ?? subtotal;
                    discount = data.pricing.totalDiscounts ?? discount;
                    totalPayable = data.pricing.totalPayable ?? totalPayable;
                }
            }
        } catch (e) { }

        const quotationObj = {
            quotationId: quoteId,
            quotationNumber: quoteId,
            productId: product.id || product._id,
            productName: product.name,
            category: product.category || 'Rental Fleet',
            startDate: pricing.startDate,
            endDate: pricing.endDate,
            durationDays: pricing.diffDays,
            quantity: 1,
            items: [{ productId: product.id || product._id, productName: product.name, quantity: 1 }],
            subtotal,
            segmentDiscount: discount,
            securityDeposit: pricing.deposit,
            totalPayable
        };

        try {
            sessionStorage.setItem('rentflow_active_quotation', JSON.stringify(quotationObj));
        } catch (e) { }

        return quotationObj;
    }

    async function buyProductDirectly(product, opts = {}) {
        const { isLoggedIn } = getCopilotAuth();
        const pricing = computeBookingPricing(product, opts);
        const quotationObj = await createCopilotQuotation(product, pricing);
        const quoteId = quotationObj.quotationId;

        const checkoutBase = window.location.pathname.endsWith('.html')
            ? `/checkout.html?quoteId=${encodeURIComponent(quoteId)}`
            : `/checkout/${encodeURIComponent(quoteId)}`;

        if (!isLoggedIn) {
            alert('Please log in first to buy this product.');
            window.location.href = `/login.html?redirect=${encodeURIComponent(checkoutBase)}`;
            return;
        }

        window.location.href = checkoutBase;
    }

    // =========================================================================
    // 4. DETERMINISTIC NLU RESPONSE GENERATOR (Demo Mode Adapter)
    // =========================================================================
    function generateCopilotResponse(query, context) {
        const q = query.toLowerCase().trim();
        const catalog = getActiveCatalog();

        const findProd = (id) => catalog.find(p => p.id === String(id)) || catalog[0];

        // Availability, Direct Booking & Direct Buy Queries
        if (q.includes('availab') || q.includes('in stock') || q.includes('buy ') || q.includes('book') || q.includes('reserve')) {
            const words = q.split(/\s+/).filter(w => w.length > 2 && !['check', 'availability', 'available', 'direct', 'directly', 'buy', 'book', 'booking', 'reserve', 'right', 'here', 'now', 'for', 'the', 'and', 'can'].includes(w));
            const matched = catalog.filter(p => {
                const text = `${p.name || ''} ${p.category || ''} ${p.shortDesc || ''}`.toLowerCase();
                return words.some(w => text.includes(w));
            });
            const picks = (matched.length > 0 ? matched : [catalog[0]]).slice(0, 2);
            const isDirectBook = /direct|book|reserve/i.test(q);
            return {
                text: isDirectBook
                    ? `You can **book directly inside this chat**! Select your dates, payment option, and confirm via YouPI UPI below — or click **Checkout →** for full-page contract signing.`
                    : `You can check live dates, **Book Directly** inside this chat, or click **Checkout →** to jump straight to checkout.`,
                products: picks,
                expandBooking: isDirectBook,
                expandAvailability: !isDirectBook
            };
        }

        // 1. "Find a professional camera for a weekend."
        if (
            (q.includes('camera') && (q.includes('weekend') || q.includes('professional') || q.includes('3 day') || q.includes('three'))) ||
            q.includes('find a professional camera')
        ) {
            const cam = findProd('1');
            return {
                text: `Here is our premier camera recommendation for your weekend production!
\n**${cam.name}** is calibrated for 4K 120p high frame-rate recording with dual native ISO.
\n• **Standard Rate**: ₹${cam.dailyRate.toLocaleString()} / day
• **Weekend Special (3 Days)**: With our **10% Multi-Day Discount**, your base rental comes to **₹3,150/day** (₹9,450 for the weekend).
• **Security Deposit**: ₹${(cam.securityDeposit || 5000).toLocaleString()} (100% refundable escrow).
• **Included Kit**: Full Tilta cage, top audio handle, 4x V-mount batteries, and 24-70mm f/2.8 GM zoom lens.`,
                products: [cam]
            };
        }

        // 2. "I need furniture for a student hostel."
        if (
            (q.includes('furniture') && (q.includes('hostel') || q.includes('student'))) ||
            q.includes('student hostel')
        ) {
            const lounge = findProd('FURN-01');
            const air = findProd('APP-01');
            return {
                text: `For a student hostel or studio apartment move-in, we recommend modular, high-comfort essentials:
\n1. 🛋️ **${lounge.name}**: Modular Italian velvet modules easily configure into a study lounge, single bed, or guest seating. Monthly lease rate unlocks our **25% Extended Lease Discount**.
2. ❄️ **${air.name}**: 3-in-1 HEPA H13 air purifier and ceramic space heater ensures clean air in compact dorm rooms.
\n*Both units feature stain-resistant treatments and doorstep delivery with setup assistance.*`,
                products: [lounge, air]
            };
        }

        // 3. "Suggest event equipment for a wedding."
        if (
            q.includes('wedding') || (q.includes('event') && (q.includes('wedding') || q.includes('marriage') || q.includes('banquet')))
        ) {
            const lights = findProd('EVT-02');
            const pa = findProd('EVT-01');
            const car = findProd('VEH-01');
            return {
                text: `Here is our curated **Luxury Wedding Banquet & Staging Package**:
\n1. 💡 **${lights.name}**: 12x wireless DMX uplights provide a warm golden amber wash across floral backdrops without exposed cable hazards.
2. 🔊 **${pa.name}**: 4,000W active column array with 4 wireless Shure microphones covers speeches and wedding DJ sets with pristine acoustic clarity.
3. 🏎️ **${car.name}**: Chauffeured VIP arrival in an all-electric sports limousine.
\n*All wedding equipment includes 4-hour turnaround buffer testing and technician dispatch standby.*`,
                products: [lights, pa, car]
            };
        }

        // 4. "Find a laptop within my budget."
        if (
            (q.includes('laptop') || q.includes('computer') || q.includes('macbook') || q.includes('pc')) &&
            (q.includes('budget') || q.includes('find') || q.includes('workstation'))
        ) {
            const laptop = findProd('COMP-01');
            return {
                text: `For heavy multitasking, 4K rendering, and creative workflows, here is our flagship workstation:
\n**${laptop.name}**
• **Daily Rate**: ₹${laptop.dailyRate.toLocaleString()} / day
• **Weekly Saver (7 Days)**: Billed at **18% discount** (approx. ₹2,624/day).
• **Specifications**: 24-Core Intel i9-14900HX, NVIDIA GeForce RTX 4090 16GB, 64GB DDR5, and Calman-verified 4K screen.
• **Security Deposit**: ₹${(laptop.securityDeposit || 5000).toLocaleString()} refundable.`,
                products: [laptop]
            };
        }

        // 5. "I need camping equipment for three days."
        if (
            (q.includes('camping') || q.includes('camp') || q.includes('outdoor')) &&
            (q.includes('three') || q.includes('3') || q.includes('days') || q.includes('weekend'))
        ) {
            const yurt = findProd('2');
            const cook = findProd('3');
            return {
                text: `Here is the complete **3-Day Alpine Wilderness Expedition Package**:
\n1. 🏕️ **${yurt.name}**: All-weather treated canvas yurt with stove flue jack and stargazing roof window.
2. 🍳 **${cook.name}**: Pre-seasoned cast-iron dutch oven, swivel grill tripod, and curated spice kit.
\n• **Rental Duration**: 3 Days (Qualifies for **10% Multi-Day Discount**)
• **Estimated Base Rental**: ₹${Math.round((yurt.dailyRate + cook.dailyRate) * 3 * 0.9).toLocaleString()} (Save ₹${Math.round((yurt.dailyRate + cook.dailyRate) * 3 * 0.1).toLocaleString()})
• **Refundable Security Deposit**: ₹${((yurt.securityDeposit || 0) + (cook.securityDeposit || 0)).toLocaleString()}`,
                products: [yurt, cook]
            };
        }

        // 6. "Recommend products for a birthday party."
        if (
            q.includes('birthday') || (q.includes('party') && !q.includes('wedding'))
        ) {
            const pa = findProd('EVT-01');
            const lights = findProd('EVT-02');
            const prj = findProd('PRJ-01');
            return {
                text: `For a memorable private celebration or birthday party, here is our recommended setup:
\n1. 🔊 **${pa.name}**: Dual column array speakers with Bluetooth pairing and wireless mics for karaoke and speeches.
2. 🌈 **${lights.name}**: Wireless RGBAW+UV mood lighting to transform living spaces or backyards.
3. 📽️ **${prj.name}**: Ultra Short Throw laser projector for montage videos or gaming tournaments.
\n*Tip: Use our new **AI Rental Basket Builder** to bundle these items into a single checkout with automatic volume discounts!*`,
                products: [pa, lights, prj]
            };
        }

        // 7. General Keyword Matching
        if (q.includes('camera') || q.includes('sony') || q.includes('video') || q.includes('shoot') || q.includes('fx3')) {
            return {
                text: `I recommend our top-rated cinematography package: the **Sony FX3 Cinema Rig**! It features dual native ISO, 15+ stops of dynamic range, and active internal fan cooling for uninterrupted recording.`,
                products: [MOCK_CATALOG[0]]
            };
        }

        if (q.includes('yurt') || q.includes('tent') || q.includes('glamp') || q.includes('camp')) {
            return {
                text: `For outdoor retreats and expedition luxury, our **4-Person Glamping Canvas Yurt** is ideal! Treated with water-repellent and fire-retardant canvas, it stands up to harsh mountain conditions.`,
                products: [MOCK_CATALOG[1]]
            };
        }

        if (q.includes('cook') || q.includes('food') || q.includes('feast') || q.includes('grill') || q.includes('kitchen')) {
            return {
                text: `Check out our **Artisanal Campfire Feast Cooking Kit**! It contains seasoned cast-iron dutch ovens, suspension grill tripod, and heat-resistant split-cowhide gloves.`,
                products: [MOCK_CATALOG[2]]
            };
        }

        if (q.includes('canoe') || q.includes('boat') || q.includes('kayak') || q.includes('water') || q.includes('lake')) {
            return {
                text: `Our **Twin Cedar Lakeside Canoes Package** provides two hand-crafted 16ft cedar strip canoes with lightweight contoured ash paddles and safety flotation gear.`,
                products: [MOCK_CATALOG[3]]
            };
        }

        if (q.includes('sauna') || q.includes('spa') || q.includes('steam') || q.includes('wellness')) {
            return {
                text: `Treat your guests to the **Alpine Mountain Sauna & Cedar Soak**! A mobile red cedar barrel sauna with Harvia wood stove and therapeutic volcanic stone basket.`,
                products: [MOCK_CATALOG[4]]
            };
        }

        if (q.includes('projector') || q.includes('screen') || q.includes('display')) {
            return {
                text: `We have two high-performance projector options available in depot inventory: the ultra-high brightness **Optoma 4K Laser CinemaX** and the portable **Anker Nebula Cosmos**.`,
                products: [MOCK_CATALOG[5], MOCK_CATALOG[6]]
            };
        }

        if (q.includes('deposit') || q.includes('escrow') || q.includes('refund')) {
            return {
                text: `**Security Deposit Policy**: All deposits are held as pre-authorizations or in secure escrow. Once your gear is returned and inspected by our depot team (typically within 2 to 4 hours), 100% of the deposit is immediately credited back to your original payment method.`
            };
        }

        if (q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('help')) {
            return {
                text: `Hello! I am your **Rentique Assistant**. I can recommend cameras, outdoor glamping packages, audio gear, compare projector specifications, or calculate multi-day duration discounts. 

Try selecting one of the suggested prompts below, or type your equipment needs!`
            };
        }

        // Match extended Python-generated Knowledge FAQs & Sector Guides
        if (Array.isArray(COPILOT_KNOWLEDGE_FAQS) && COPILOT_KNOWLEDGE_FAQS.length > 0) {
            for (const faq of COPILOT_KNOWLEDGE_FAQS) {
                const hit = Array.isArray(faq.keywords) && faq.keywords.some(kw => q.includes(kw));
                if (hit) {
                    const faqProds = Array.isArray(faq.productIds) && faq.productIds.length > 0
                        ? faq.productIds.map(id => catalog.find(p => String(p.id) === String(id))).filter(Boolean)
                        : [];
                    return {
                        text: faq.answer,
                        products: faqProds.length > 0 ? faqProds.slice(0, 2) : undefined,
                        expandBooking: Boolean(faq.expandBooking)
                    };
                }
            }
        }

        // Dynamic Heuristic Response based on User Query & Catalog Matching
        const words = q.split(/\s+/).filter(w => w.length > 2);
        const matched = catalog.filter(p => {
            const nameL = (p.name || '').toLowerCase();
            const catL = (p.category || '').toLowerCase();
            const descL = (p.shortDesc || p.description || '').toLowerCase();
            return words.some(w => nameL.includes(w) || catL.includes(w) || descL.includes(w));
        });

        if (matched.length > 0) {
            const top = matched.slice(0, 2);
            return {
                text: `Based on your interest in "${query}", here are our top curated recommendations from Rentique's live depot inventory:\n\n` +
                    top.map(p => `• **${p.name}** (${p.category}): ₹${(p.dailyRate || p.price || 0).toLocaleString()}/day with 4h turnaround buffer and 100% refundable escrow deposit.`).join('\n') +
                    `\n\nWould you like me to help you schedule dates or configure a complete package with accessories?`,
                products: top
            };
        }

        return {
            text: `Regarding "${query}": Rentique maintains verified fleet across 16 categories, including Cinema Cameras, Glamping Yurts, Outdoor Cooking, Audio Systems, and Event Logistics.\n\nEvery booking comes with 10% discount for 3+ days, 18% for weekly rentals, and a mandatory 4-hour sanitization buffer. What specific milestone or date range are you planning for?`,
            products: [catalog[0], catalog[1] || catalog[0]]
        };
    }

    // =========================================================================
    // 5. DOM INJECTION & INTERFACE CONTROLLER
    // =========================================================================
    function mountCopilotInterface() {
        const context = detectPageContext();

        // 1. Create Launcher FAB
        const launcher = document.createElement('div');
        launcher.id = 'copilot-launcher';
        launcher.className = 'copilot-launcher-fab';
        launcher.setAttribute('role', 'button');
        launcher.setAttribute('aria-label', 'Open AI Rental Copilot');
        launcher.innerHTML = `
            <span class="copilot-sparkle-dot"></span>
            <span>✨ AI Copilot</span>
        `;
        document.body.appendChild(launcher);

        // 2. Create Panel
        const panel = document.createElement('div');
        panel.id = 'copilot-panel';
        panel.className = 'copilot-panel';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-labelledby', 'copilot-title');
        panel.innerHTML = `
            <!-- Copilot Header -->
            <div class="copilot-header">
                <div>
                    <div class="copilot-brand-title" id="copilot-title">
                        <span class="copilot-brand-name">Rentique</span>
                        <span class="copilot-context-badge">${context.badge}</span>
                    </div>
                </div>
                <div class="copilot-header-actions">
                    <button class="copilot-icon-btn" id="copilot-btn-clear" title="Clear conversation history">↺</button>
                    <button class="copilot-icon-btn" id="copilot-btn-close" title="Close Copilot (Esc)">✕</button>
                </div>
            </div>

            <!-- Copilot Conversation Body -->
            <div class="copilot-body" id="copilot-body">
                <!-- Welcome Message -->
                <div class="copilot-msg-row ai">
                    <div class="copilot-msg copilot-msg-ai">
                        ${formatMarkdownText(context.defaultGreeting)}
                    </div>
                    <span class="copilot-meta-stamp">✦ Neural Assistant • Demo Mode</span>
                </div>

                <!-- Animated Typing Indicator -->
                <div class="copilot-typing" id="copilot-typing">
                    <div class="copilot-typing-dot"></div>
                    <div class="copilot-typing-dot"></div>
                    <div class="copilot-typing-dot"></div>
                </div>
            </div>

            <!-- Suggested Prompt Chips Shelf -->
            <div class="copilot-prompts-shelf" id="copilot-prompts-shelf">
                ${context.chips.map(chip => `
                    <button type="button" class="copilot-prompt-chip" data-prompt="${chip}">
                        <span>✦</span> ${chip}
                    </button>
                `).join('')}
            </div>

            <!-- Input Bar -->
            <div class="copilot-input-area">
                <input type="text" id="copilot-input" class="copilot-input" placeholder="Ask about cameras, fests, projectors, pricing..." autocomplete="off">
                <button type="button" id="copilot-send-btn" class="copilot-send-btn" disabled title="Send message (Enter)">
                    ➔
                </button>
            </div>

            <!-- Sub-footer Disclaimer -->
            <div class="copilot-disclaimer">
                ✦ Demonstration Engine • Local Deterministic Intelligence Active
            </div>
        `;
        document.body.appendChild(panel);

        // Bind UI Events
        setupEventListeners(launcher, panel, context);
    }

    // =========================================================================
    // 6. EVENT HANDLERS & MESSAGE ORCHESTRATION
    // =========================================================================
    function setupEventListeners(launcher, panel, context) {
        const input = document.getElementById('copilot-input');
        const sendBtn = document.getElementById('copilot-send-btn');
        const body = document.getElementById('copilot-body');
        const clearBtn = document.getElementById('copilot-btn-clear');
        const closeBtn = document.getElementById('copilot-btn-close');
        const chipsShelf = document.getElementById('copilot-prompts-shelf');

        // Toggle Open / Close
        launcher.addEventListener('click', () => {
            const isActive = panel.classList.contains('active');
            if (isActive) {
                panel.classList.remove('active');
            } else {
                panel.classList.add('active');
                setTimeout(() => input.focus(), 150);
            }
        });

        closeBtn.addEventListener('click', () => {
            panel.classList.remove('active');
        });

        // Close on Esc key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && panel.classList.contains('active')) {
                panel.classList.remove('active');
            }
        });

        // Clear History
        clearBtn.addEventListener('click', () => {
            if (confirm("Reset Copilot conversation history?")) {
                copilotChatHistory.length = 0;
                body.innerHTML = `
                    <div class="copilot-msg-row ai">
                        <div class="copilot-msg copilot-msg-ai">
                            ${formatMarkdownText(context.defaultGreeting)}
                        </div>
                        <span class="copilot-meta-stamp">✦ Neural Assistant • Live Grounded AI</span>
                    </div>
                    <div class="copilot-typing" id="copilot-typing">
                        <div class="copilot-typing-dot"></div>
                        <div class="copilot-typing-dot"></div>
                        <div class="copilot-typing-dot"></div>
                    </div>
                `;
            }
        });

        // Input validation & send button state
        input.addEventListener('input', () => {
            const hasText = input.value.trim().length > 0;
            sendBtn.disabled = !hasText;
        });

        // Enter to send
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey && !sendBtn.disabled) {
                e.preventDefault();
                submitUserMessage();
            }
        });

        sendBtn.addEventListener('click', () => {
            if (!sendBtn.disabled) submitUserMessage();
        });

        // Prompt Chips Click Handlers
        chipsShelf.addEventListener('click', (e) => {
            const chip = e.target.closest('.copilot-prompt-chip');
            if (chip) {
                const promptText = chip.getAttribute('data-prompt');
                input.value = promptText;
                sendBtn.disabled = false;
                submitUserMessage();
            }
        });

        // Active Conversation History for multi-turn conversational grounding
        const copilotChatHistory = [];

        async function submitUserMessage() {
            const text = input.value.trim();
            if (!text) return;

            // 1. Append User Message Bubble
            appendUserMessage(text);
            copilotChatHistory.push({ role: 'user', content: text });
            input.value = '';
            sendBtn.disabled = true;

            // 2. Trigger Typing Animation
            const typingIndicator = document.getElementById('copilot-typing');
            typingIndicator.classList.add('active');
            body.scrollTop = body.scrollHeight;

            try {
                // Call real AI assistant backend endpoint
                const res = await fetch('/api/ai/assistant', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        query: text,
                        history: copilotChatHistory.slice(-8)
                    })
                });

                const data = await res.json();
                typingIndicator.classList.remove('active');

                if (res.ok && data.success && data.reply) {
                    copilotChatHistory.push({ role: 'assistant', content: data.reply });

                    // Find if any specific products match the conversation to display interactive cards
                    const catalog = getActiveCatalog();
                    const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 3);
                    const matchedProds = catalog.filter(p => {
                        const n = (p.name || '').toLowerCase();
                        const c = (p.category || '').toLowerCase();
                        return words.some(w => n.includes(w) || c.includes(w));
                    }).slice(0, 2);

                    const isDirectBookIntent = /\bdirect(ly)?\s*book\b|\bbook\b|\breserve\b/i.test(text);
                    const isAvailIntent = /availab|in stock|check dates|\bbuy\b|\bbook\b|\breserve\b/i.test(text);
                    appendAiResponse({
                        text: data.reply,
                        products: matchedProds.length > 0 ? matchedProds : (isAvailIntent ? [catalog[0]] : null),
                        expandBooking: isDirectBookIntent,
                        expandAvailability: isAvailIntent && !isDirectBookIntent,
                        source: data.source || 'gemini-3.5-flash-lite'
                    });
                } else {
                    // Fallback to contextual heuristic if backend reported issue
                    const fallback = generateCopilotResponse(text, context);
                    copilotChatHistory.push({ role: 'assistant', content: fallback.text });
                    appendAiResponse(fallback);
                }
            } catch (err) {
                console.warn('[Rentique Copilot] Server fetch failed, utilizing intelligent local concierge:', err);
                typingIndicator.classList.remove('active');
                const fallback = generateCopilotResponse(text, context);
                copilotChatHistory.push({ role: 'assistant', content: fallback.text });
                appendAiResponse(fallback);
            }
        }

        function appendUserMessage(msg) {
            const row = document.createElement('div');
            row.className = 'copilot-msg-row user';
            row.innerHTML = `
                <div class="copilot-msg copilot-msg-user">${escapeHtml(msg)}</div>
                <span class="copilot-meta-stamp">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            `;
            body.insertBefore(row, document.getElementById('copilot-typing'));
            body.scrollTop = body.scrollHeight;
        }

        function appendAiResponse(resp) {
            const row = document.createElement('div');
            row.className = 'copilot-msg-row ai';
            
            let html = `
                <div class="copilot-msg copilot-msg-ai">
                    ${formatMarkdownText(resp.text)}
            `;

            // If products are recommended, render product cards with Direct Booking + Checkout + Availability Checker
            if (resp.products && resp.products.length > 0) {
                const defDates = getDefaultDates(3);
                const authState = getCopilotAuth();
                resp.products.forEach((p, idx) => {
                    const cardUid = `cp-card-${Date.now()}-${idx}`;
                    const openBook = Boolean(resp.expandBooking && idx === 0);
                    const openAvail = Boolean(!openBook && resp.expandAvailability && idx === 0);
                    const initPricing = computeBookingPricing(p, { startDate: defDates.startDate, endDate: defDates.endDate });
                    html += `
                        <div class="copilot-product-card" id="${cardUid}" data-product-id="${escapeHtml(String(p.id))}">
                            <img src="${p.imageUrl}" alt="${escapeHtml(p.name)}" class="copilot-card-img" onerror="this.src='https://cdn.21st.dev/assets/mirror/31/31ee902b46038d690f949a8be82c4b5673d554eac7456974c04950d78b4efe3d.jpg'">
                            <div class="copilot-card-content">
                                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2px;">
                                    <div class="copilot-card-title">${escapeHtml(p.name)}</div>
                                    <span style="font-size: 0.68rem; font-weight: 700; color: #10b981; background: rgba(16, 185, 129, 0.1); padding: 1px 6px; border-radius: 9999px; white-space: nowrap;">
                                        ● ${p.availableUnits !== undefined ? p.availableUnits : (p.stockCount || 1)} in Depot
                                    </span>
                                </div>
                                <div class="copilot-card-desc">${escapeHtml(p.shortDesc || (p.description ? p.description.slice(0, 110) + '...' : 'Inspected luxury equipment available for instant reservation.'))}</div>
                                <div class="copilot-card-footer">
                                    <div class="copilot-card-price">₹${(p.dailyRate !== undefined ? p.dailyRate : (p.price || 0)).toLocaleString()} <span style="font-size: 0.72rem; font-weight: 500; color: var(--text-muted);">/ day</span></div>
                                    <a href="${getProductDetailUrl(p)}" class="copilot-card-view-btn">Details</a>
                                </div>
                                <div class="copilot-card-actions">
                                    <button type="button" class="copilot-btn-direct-book" data-card-id="${cardUid}" data-product-id="${escapeHtml(String(p.id))}">
                                        🗓️ Book Directly
                                    </button>
                                    <button type="button" class="copilot-card-action-btn copilot-btn-buy" data-card-id="${cardUid}" data-product-id="${escapeHtml(String(p.id))}">
                                        ⚡ Checkout →
                                    </button>
                                    <button type="button" class="copilot-card-avail-btn copilot-btn-avail" data-card-id="${cardUid}" data-product-id="${escapeHtml(String(p.id))}">
                                        📅 Availability
                                    </button>
                                </div>
                                <div class="copilot-book-box${openBook ? ' open' : ''}" id="${cardUid}-book">
                                    <div style="font-weight: 700; color: var(--text-main); display: flex; justify-content: space-between; align-items: center;">
                                        <span>✦ Direct Booking (<span class="copilot-book-date-label">${formatReadableDate(defDates.startDate)} → ${formatReadableDate(defDates.endDate)}</span>)</span>
                                        <span class="copilot-book-stock-badge" style="font-size: 0.68rem; color: #059669;">Checking stock...</span>
                                    </div>
                                    <div class="copilot-avail-dates">
                                        <input type="date" class="copilot-book-start" min="${defDates.today}" value="${defDates.startDate}" data-card-id="${cardUid}" data-product-id="${escapeHtml(String(p.id))}">
                                        <input type="date" class="copilot-book-end" min="${defDates.today}" value="${defDates.endDate}" data-card-id="${cardUid}" data-product-id="${escapeHtml(String(p.id))}">
                                    </div>
                                    <select class="copilot-book-paymode" data-card-id="${cardUid}" data-product-id="${escapeHtml(String(p.id))}">
                                        <option value="FULL_UPFRONT">Full Rental + Deposit (₹${initPricing.totalPayable.toLocaleString()})</option>
                                        <option value="DEPOSIT_ESCROW">Security Deposit Only (₹${initPricing.deposit.toLocaleString()})</option>
                                        <option value="ZERO_DEMO">₹0 Direct UPI Confirm (Waived Payable)</option>
                                    </select>
                                    <div class="copilot-book-summary" id="${cardUid}-book-summary">
                                        <div><strong>${initPricing.diffDays} day(s)</strong> • Rental: ₹${initPricing.subtotal.toLocaleString()}${initPricing.discount > 0 ? ` (-₹${initPricing.discount.toLocaleString()} disc.)` : ''} + Deposit: ₹${initPricing.deposit.toLocaleString()}</div>
                                        <div style="font-weight: 800; color: var(--gold-700, #93751c); margin-top: 2px;">Due Now: ₹${initPricing.chargeAmount.toLocaleString()}</div>
                                    </div>
                                    <label style="display: flex; align-items: flex-start; gap: 6px; margin: 6px 0; cursor: pointer; font-size: 0.7rem; color: var(--text-main);">
                                        <input type="checkbox" class="copilot-book-terms-chk" style="margin-top: 2px; accent-color: #10b981;">
                                        <span>I accept the <a href="/terms.html" target="_blank" style="color: #059669; text-decoration: underline;">TechMinds Terms &amp; Escrow Rules</a></span>
                                    </label>
                                    <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                                        <button type="button" class="copilot-btn-direct-book copilot-btn-start-booking" data-card-id="${cardUid}" data-product-id="${escapeHtml(String(p.id))}">
                                            ${authState.isLoggedIn ? 'Proceed to Book & Pay →' : '🔒 Log In to Book →'}
                                        </button>
                                    </div>
                                    <div class="copilot-book-youpi-step" id="${cardUid}-youpi">
                                        <div style="font-weight: 800; color: var(--text-main); font-size: 0.76rem;">YouPI-PG • Direct UPI (<span class="copilot-youpi-amt">₹0</span>)</div>
                                        <div style="font-size: 0.68rem; color: var(--text-muted);">VPA: <strong class="copilot-youpi-vpa">-</strong> • Ref: <span class="copilot-youpi-ref">-</span></div>
                                        <div class="copilot-book-qr"></div>
                                        <a href="#" class="copilot-youpi-link" style="display: inline-block; font-size: 0.7rem; color: #059669; font-weight: 700; margin-bottom: 5px; text-decoration: underline;">Open in UPI App ↗</a>
                                        <input type="text" class="copilot-book-utr" placeholder="Optional UTR / Ref (or click I Have Paid below)">
                                        <button type="button" class="copilot-btn-direct-book copilot-btn-confirm-booking" data-card-id="${cardUid}" data-product-id="${escapeHtml(String(p.id))}" style="width: 100%; justify-content: center;">
                                            ✓ I Have Paid &amp; Confirm Booking →
                                        </button>
                                    </div>
                                    <div class="copilot-book-receipt" id="${cardUid}-receipt"></div>
                                    <div class="copilot-avail-result" id="${cardUid}-book-msg"></div>
                                </div>
                                <div class="copilot-avail-box${openAvail ? ' open' : ''}" id="${cardUid}-avail">
                                    <div style="font-weight: 700; color: var(--text-main);">Dates: <span class="copilot-avail-date-label">${formatReadableDate(defDates.startDate)} → ${formatReadableDate(defDates.endDate)}</span></div>
                                    <div class="copilot-avail-dates">
                                        <input type="date" class="copilot-avail-start" min="${defDates.today}" value="${defDates.startDate}">
                                        <input type="date" class="copilot-avail-end" min="${defDates.today}" value="${defDates.endDate}">
                                    </div>
                                    <div style="display: flex; gap: 6px; align-items: center;">
                                        <button type="button" class="copilot-card-avail-btn copilot-btn-run-avail" data-card-id="${cardUid}" data-product-id="${escapeHtml(String(p.id))}">
                                            Check Dates
                                        </button>
                                        <button type="button" class="copilot-card-action-btn copilot-btn-buy" data-card-id="${cardUid}" data-product-id="${escapeHtml(String(p.id))}">
                                            Checkout →
                                        </button>
                                    </div>
                                    <div class="copilot-avail-result" id="${cardUid}-result"></div>
                                </div>
                            </div>
                        </div>
                    `;
                });
            }

            // If a comparison table is provided
            if (resp.comparison && resp.comparison.length >= 2) {
                html += `
                    <table class="copilot-compare-table">
                        <thead>
                            <tr>
                                <th>Spec</th>
                                <th>${resp.comparison[0].name.split('(')[0]}</th>
                                <th>${resp.comparison[1].name.split('(')[0]}</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong>Daily Rate</strong></td>
                                <td style="color: #d4af37; font-weight: 700;">₹${resp.comparison[0].dailyRate.toLocaleString()}</td>
                                <td style="color: #d4af37; font-weight: 700;">₹${resp.comparison[1].dailyRate.toLocaleString()}</td>
                            </tr>
                            <tr>
                                <td><strong>Lumens</strong></td>
                                <td>${resp.comparison[0].lumens}</td>
                                <td>${resp.comparison[1].lumens}</td>
                            </tr>
                            <tr>
                                <td><strong>Resolution</strong></td>
                                <td>${resp.comparison[0].resolution}</td>
                                <td>${resp.comparison[1].resolution}</td>
                            </tr>
                            <tr>
                                <td><strong>Best For</strong></td>
                                <td>${resp.comparison[0].bestFor}</td>
                                <td>${resp.comparison[1].bestFor}</td>
                            </tr>
                        </tbody>
                    </table>
                `;
            }

            html += `
                </div>
                <span class="copilot-meta-stamp">✦ Rentique • ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            `;

            row.innerHTML = html;
            body.insertBefore(row, document.getElementById('copilot-typing'));
            body.scrollTop = body.scrollHeight;

            if (resp.expandBooking) {
                const openBookBox = row.querySelector('.copilot-book-box.open');
                if (openBookBox) {
                    const cardEl = openBookBox.closest('.copilot-product-card');
                    if (cardEl) syncDirectBookingCard(cardEl);
                }
            } else if (resp.expandAvailability) {
                const autoRunBtn = row.querySelector('.copilot-btn-run-avail');
                if (autoRunBtn) autoRunBtn.click();
            }
        }

        const activeCardSessions = new Map();

        async function syncDirectBookingCard(cardEl) {
            if (!cardEl) return;
            const prodId = cardEl.getAttribute('data-product-id');
            const catalog = getActiveCatalog();
            const product = catalog.find(p => String(p.id) === String(prodId)) || catalog[0];
            if (!product) return;

            const startDate = cardEl.querySelector('.copilot-book-start')?.value;
            const endDate = cardEl.querySelector('.copilot-book-end')?.value;
            const payMode = cardEl.querySelector('.copilot-book-paymode')?.value || 'FULL_UPFRONT';
            const summaryEl = cardEl.querySelector('.copilot-book-summary');
            const dateLabelEl = cardEl.querySelector('.copilot-book-date-label');
            if (dateLabelEl && startDate && endDate) {
                dateLabelEl.innerText = `${formatReadableDate(startDate)} → ${formatReadableDate(endDate)}`;
            }
            const stockBadge = cardEl.querySelector('.copilot-book-stock-badge');
            const msgEl = cardEl.querySelector(`#${cardEl.id}-book-msg`);
            const pricing = computeBookingPricing(product, { startDate, endDate, paymentMode: payMode });

            const selectEl = cardEl.querySelector('.copilot-book-paymode');
            if (selectEl && selectEl.options.length >= 2) {
                selectEl.options[0].text = `Full Rental + Deposit (₹${pricing.totalPayable.toLocaleString()})`;
                selectEl.options[1].text = `Security Deposit Only (₹${pricing.deposit.toLocaleString()})`;
            }

            if (summaryEl) {
                summaryEl.innerHTML = `
                    <div><strong>${pricing.diffDays} day(s)</strong> • Rental: ₹${pricing.subtotal.toLocaleString()}${pricing.discount > 0 ? ` (-₹${pricing.discount.toLocaleString()} disc.)` : ''} + Deposit: ₹${pricing.deposit.toLocaleString()}</div>
                    <div style="font-weight: 800; color: var(--gold-700, #93751c); margin-top: 2px;">Due Now: ₹${pricing.chargeAmount.toLocaleString()}</div>
                `;
            }

            if (!startDate || !endDate) return;
            const todayStr = getDefaultDates(1).today;
            if (startDate < todayStr || endDate < startDate) {
                if (stockBadge) {
                    stockBadge.style.color = '#ef4444';
                    stockBadge.innerText = '⚠ Invalid dates';
                }
                if (msgEl) {
                    msgEl.style.color = '#ef4444';
                    msgEl.innerText = startDate < todayStr ? `⚠ Start date cannot be before today (${todayStr}).` : '⚠ End date must be on or after start date.';
                }
                return;
            }

            if (msgEl) msgEl.innerText = '';
            if (stockBadge) {
                stockBadge.style.color = 'var(--text-muted)';
                stockBadge.innerText = 'Checking stock...';
            }
            const avail = await checkProductAvailability(product, startDate, endDate);
            if (stockBadge) {
                stockBadge.style.color = avail.available ? '#059669' : '#ef4444';
                stockBadge.innerText = avail.available ? `✓ ${avail.availableCount} unit(s) available` : '✕ Unavailable for dates';
            }
        }

        // Update Direct Booking calculations & availability when dates/payment mode change
        body.addEventListener('change', (e) => {
            const target = e.target;
            if (target.matches('.copilot-book-start, .copilot-book-end, .copilot-book-paymode')) {
                const cardEl = target.closest('.copilot-product-card');
                syncDirectBookingCard(cardEl);
            }
        });

        // Delegated Click Handlers for Direct Booking, Direct Checkout Redirect & Availability Checks inside AI Cards
        body.addEventListener('click', async (e) => {
            const toggleDirectBtn = e.target.closest('.copilot-btn-direct-book:not(.copilot-btn-start-booking):not(.copilot-btn-confirm-booking)');
            if (toggleDirectBtn) {
                const cardId = toggleDirectBtn.getAttribute('data-card-id');
                const bookBox = document.getElementById(`${cardId}-book`);
                const availBox = document.getElementById(`${cardId}-avail`);
                if (availBox) availBox.classList.remove('open');
                if (bookBox) {
                    bookBox.classList.toggle('open');
                    if (bookBox.classList.contains('open')) {
                        syncDirectBookingCard(document.getElementById(cardId));
                    }
                }
                return;
            }

            const startBookBtn = e.target.closest('.copilot-btn-start-booking');
            if (startBookBtn) {
                const cardId = startBookBtn.getAttribute('data-card-id');
                const prodId = startBookBtn.getAttribute('data-product-id');
                const cardEl = document.getElementById(cardId);
                const msgEl = document.getElementById(`${cardId}-book-msg`);
                const youpiStep = document.getElementById(`${cardId}-youpi`);
                const catalog = getActiveCatalog();
                const product = catalog.find(p => String(p.id) === String(prodId)) || catalog[0];
                if (!cardEl || !product) return;

                const startDate = cardEl.querySelector('.copilot-book-start')?.value;
                const endDate = cardEl.querySelector('.copilot-book-end')?.value;
                const paymentMode = cardEl.querySelector('.copilot-book-paymode')?.value || 'FULL_UPFRONT';
                const termsChk = cardEl.querySelector('.copilot-book-terms-chk');
                const todayStr = getDefaultDates(1).today;

                if (!startDate || !endDate || startDate < todayStr || endDate < startDate) {
                    if (msgEl) {
                        msgEl.style.color = '#ef4444';
                        msgEl.innerText = '⚠ Please select valid booking dates (today or later).';
                    }
                    return;
                }

                const auth = getCopilotAuth();
                const pricing = computeBookingPricing(product, { startDate, endDate, paymentMode });
                const quotationObj = await createCopilotQuotation(product, pricing);

                if (!auth.isLoggedIn) {
                    if (msgEl) {
                        msgEl.style.color = '#d97706';
                        msgEl.innerText = 'Please log in first to book this product.';
                    }
                    window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
                    return;
                }

                if (termsChk && !termsChk.checked) {
                    if (msgEl) {
                        msgEl.style.color = '#ef4444';
                        msgEl.innerText = '⚠ Please accept the TechMinds Terms & Escrow Rules first.';
                    }
                    termsChk.focus();
                    return;
                }

                startBookBtn.disabled = true;
                startBookBtn.innerText = 'Checking stock & opening YouPI...';
                if (msgEl) msgEl.innerText = '';

                try {
                    const avail = await checkProductAvailability(product, startDate, endDate);
                    if (!avail.available) {
                        if (msgEl) {
                            msgEl.style.color = '#ef4444';
                            msgEl.innerText = '✕ Sorry, this item is unavailable for the selected dates.';
                        }
                        return;
                    }

                    const sessRes = await fetch('/api/payments/youpi/create-session', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${auth.authToken}`
                        },
                        body: JSON.stringify({
                            amount: pricing.chargeAmount,
                            demoMode: pricing.isZeroDemo,
                            quotationId: quotationObj.quotationId,
                            quotation: quotationObj,
                            paymentOption: pricing.apiOption,
                            customerDetails: {
                                name: auth.authUser.name || 'Customer',
                                email: auth.authUser.email || '',
                                phone: auth.authUser.phone || ''
                            }
                        })
                    });
                    const sessData = await sessRes.json();
                    if (sessRes.status === 401) {
                        window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
                        return;
                    }
                    if (!sessRes.ok || !sessData.success || !sessData.session) {
                        throw new Error(sessData.message || 'Could not initialize payment session.');
                    }

                    activeCardSessions.set(cardId, {
                        session: sessData.session,
                        quotation: quotationObj,
                        pricing
                    });

                    if (youpiStep) {
                        youpiStep.querySelector('.copilot-youpi-amt').innerText = `₹${Number(sessData.session.amount).toLocaleString()}`;
                        youpiStep.querySelector('.copilot-youpi-vpa').innerText = sessData.session.vpa;
                        youpiStep.querySelector('.copilot-youpi-ref').innerText = sessData.session.transactionRef;
                        const qrBox = youpiStep.querySelector('.copilot-book-qr');
                        if (qrBox) qrBox.innerHTML = sessData.session.qrSvg || '';
                        const linkEl = youpiStep.querySelector('.copilot-youpi-link');
                        if (linkEl) linkEl.href = sessData.session.upiUri || '#';
                        const confirmBtn = youpiStep.querySelector('.copilot-btn-confirm-booking');
                        if (confirmBtn) confirmBtn.innerText = `✓ I Have Paid ₹${Number(sessData.session.amount).toLocaleString()} & Book →`;
                        youpiStep.classList.add('open');
                        body.scrollTop = body.scrollHeight;
                    }
                } catch (err) {
                    if (msgEl) {
                        msgEl.style.color = '#ef4444';
                        msgEl.innerText = err.message || 'Unable to start direct booking.';
                    }
                } finally {
                    startBookBtn.disabled = false;
                    startBookBtn.innerText = 'Proceed to Book & Pay →';
                }
                return;
            }

            const confirmBookBtn = e.target.closest('.copilot-btn-confirm-booking');
            if (confirmBookBtn) {
                const cardId = confirmBookBtn.getAttribute('data-card-id');
                const cardEl = document.getElementById(cardId);
                const msgEl = document.getElementById(`${cardId}-book-msg`);
                const youpiStep = document.getElementById(`${cardId}-youpi`);
                const receiptEl = document.getElementById(`${cardId}-receipt`);
                const ctxData = activeCardSessions.get(cardId);
                if (!ctxData) return;

                const auth = getCopilotAuth();
                if (!auth.isLoggedIn) {
                    window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
                    return;
                }

                const utrVal = (cardEl?.querySelector('.copilot-book-utr')?.value || '').trim() || ctxData.session.transactionRef;
                confirmBookBtn.disabled = true;
                confirmBookBtn.innerText = 'Confirming Reservation...';
                if (msgEl) msgEl.innerText = '';

                try {
                    const verRes = await fetch('/api/payments/youpi/verify', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${auth.authToken}`
                        },
                        body: JSON.stringify({
                            sessionId: ctxData.session.sessionId,
                            utr: utrVal,
                            confirmPaid: true,
                            demoMode: Boolean(ctxData.session.isDemo || Number(ctxData.session.amount) === 0 || ctxData.pricing.isZeroDemo),
                            quotationId: ctxData.quotation.quotationId,
                            quotation: ctxData.quotation,
                            customerName: auth.authUser.name || 'Customer',
                            customerEmail: auth.authUser.email || '',
                            customerPhone: auth.authUser.phone || '',
                            paymentOption: ctxData.pricing.apiOption
                        })
                    });
                    const verData = await verRes.json();
                    if (verRes.status === 401) {
                        window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
                        return;
                    }
                    if (!verRes.ok || !verData.success || !verData.order) {
                        throw new Error(verData.message || 'Booking confirmation failed.');
                    }

                    try {
                        localStorage.setItem('rentique_owner_sync', JSON.stringify({ orderId: verData.order.id, ts: Date.now() }));
                        if (typeof BroadcastChannel !== 'undefined') {
                            const ch = new BroadcastChannel('rentique_orders');
                            ch.postMessage({ type: 'ORDER_CREATED', order: verData.order });
                            ch.close();
                        }
                    } catch (syncErr) { }

                    if (youpiStep) youpiStep.classList.remove('open');
                    if (receiptEl) {
                        const myRentalsUrl = window.location.pathname.endsWith('.html') ? '/my-rentals.html' : '/my-rentals';
                        receiptEl.innerHTML = `
                            <div style="font-weight: 800; color: #059669; margin-bottom: 4px;">✅ Direct Booking Confirmed!</div>
                            <div><strong>Order:</strong> ${escapeHtml(verData.order.orderNumber)} • <strong>Dates:</strong> ${escapeHtml(ctxData.pricing.startDate)} → ${escapeHtml(ctxData.pricing.endDate)}</div>
                            <div><strong>Paid:</strong> ₹${Number(verData.order.amountPaid || 0).toLocaleString()} • <strong>Pass:</strong> ${escapeHtml(verData.order.pickupDocumentId || '')}</div>
                            <div style="margin-top: 6px;">
                                <a href="${myRentalsUrl}" style="color: #059669; font-weight: 700; text-decoration: underline;">View My Rentals →</a>
                            </div>
                        `;
                        receiptEl.classList.add('open');
                        body.scrollTop = body.scrollHeight;
                    }
                } catch (err) {
                    if (msgEl) {
                        msgEl.style.color = '#ef4444';
                        msgEl.innerText = err.message || 'Could not confirm booking.';
                    }
                    confirmBookBtn.disabled = false;
                    confirmBookBtn.innerText = '✓ I Have Paid & Confirm Booking →';
                }
                return;
            }

            const buyBtn = e.target.closest('.copilot-btn-buy');
            if (buyBtn) {
                const prodId = buyBtn.getAttribute('data-product-id');
                const cardId = buyBtn.getAttribute('data-card-id');
                const catalog = getActiveCatalog();
                const product = catalog.find(p => String(p.id) === String(prodId)) || catalog[0];
                if (!product) return;

                let startDate = null;
                let endDate = null;
                if (cardId) {
                    const cardEl = document.getElementById(cardId);
                    const boxScope = buyBtn.closest('.copilot-avail-box, .copilot-book-box');
                    const sInput = boxScope
                        ? (boxScope.querySelector('.copilot-avail-start') || boxScope.querySelector('.copilot-book-start'))
                        : (cardEl?.querySelector('.copilot-book-box.open .copilot-book-start') || cardEl?.querySelector('.copilot-avail-box.open .copilot-avail-start') || cardEl?.querySelector('.copilot-avail-start'));
                    const eInput = boxScope
                        ? (boxScope.querySelector('.copilot-avail-end') || boxScope.querySelector('.copilot-book-end'))
                        : (cardEl?.querySelector('.copilot-book-box.open .copilot-book-end') || cardEl?.querySelector('.copilot-avail-box.open .copilot-avail-end') || cardEl?.querySelector('.copilot-avail-end'));
                    if (sInput?.value) startDate = sInput.value;
                    if (eInput?.value) endDate = eInput.value;
                }

                buyBtn.disabled = true;
                buyBtn.innerText = 'Opening Checkout...';
                await buyProductDirectly(product, { startDate, endDate });
                return;
            }

            const toggleAvailBtn = e.target.closest('.copilot-btn-avail');
            if (toggleAvailBtn) {
                const cardId = toggleAvailBtn.getAttribute('data-card-id');
                const availBox = document.getElementById(`${cardId}-avail`);
                const bookBox = document.getElementById(`${cardId}-book`);
                if (bookBox) bookBox.classList.remove('open');
                if (availBox) {
                    availBox.classList.toggle('open');
                    if (availBox.classList.contains('open')) {
                        const runBtn = availBox.querySelector('.copilot-btn-run-avail');
                        if (runBtn) runBtn.click();
                    }
                }
                return;
            }

            const runAvailBtn = e.target.closest('.copilot-btn-run-avail');
            if (runAvailBtn) {
                const cardId = runAvailBtn.getAttribute('data-card-id');
                const prodId = runAvailBtn.getAttribute('data-product-id');
                const cardEl = document.getElementById(cardId);
                const resultEl = document.getElementById(`${cardId}-result`);
                const startDate = cardEl?.querySelector('.copilot-avail-start')?.value;
                const endDate = cardEl?.querySelector('.copilot-avail-end')?.value;
                if (!startDate || !endDate || !resultEl) return;

                const todayStr = getDefaultDates(1).today;
                if (startDate < todayStr) {
                    resultEl.style.color = '#ef4444';
                    resultEl.innerText = `⚠ Start date cannot be before today (${todayStr}).`;
                    return;
                }
                if (endDate < startDate) {
                    resultEl.style.color = '#ef4444';
                    resultEl.innerText = '⚠ Return date must be on or after start date.';
                    return;
                }

                const catalog = getActiveCatalog();
                const product = catalog.find(p => String(p.id) === String(prodId)) || catalog[0];
                const availLabel = cardEl?.querySelector('.copilot-avail-date-label');
                if (availLabel) availLabel.innerText = `${formatReadableDate(startDate)} → ${formatReadableDate(endDate)}`;
                resultEl.style.color = 'var(--text-muted)';
                resultEl.innerText = 'Checking live availability...';

                const avail = await checkProductAvailability(product, startDate, endDate);
                if (avail.available) {
                    resultEl.style.color = '#10b981';
                    resultEl.innerText = `✓ Available (${formatReadableDate(startDate)} → ${formatReadableDate(endDate)} • ${avail.availableCount} unit(s) • ${avail.bufferHours}h buffer). Ready to book!`;
                } else {
                    resultEl.style.color = '#ef4444';
                    resultEl.innerText = '✕ Unavailable for those dates. Try adjusting dates above.';
                }
            }
        });
    }

    // =========================================================================
    // 7. FORMATTING & STRING HELPERS
    // =========================================================================
    function escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function formatMarkdownText(text) {
        if (!text) return '';
        let out = escapeHtml(text);

        // Bold **text**
        out = out.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

        // Italic *text*
        out = out.replace(/\*(.*?)\*/g, '<em>$1</em>');

        // Newlines to <br> or paragraphs
        out = out.replace(/\n\n/g, '<div style="margin-bottom: 8px;"></div>');
        out = out.replace(/\n/g, '<br>');

        return out;
    }

    // =========================================================================
    // 8. INITIALIZE ON DOM READY
    // =========================================================================
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mountCopilotInterface);
    } else {
        mountCopilotInterface();
    }

})();
