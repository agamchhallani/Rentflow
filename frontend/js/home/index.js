/**
 * Home Page Entry Coordinator (Backwards-compatible shell).
 * Section logic is split into:
 *   - /js/home/home-search-and-nav.js
 *   - /js/home/home-categories-occasions.js
 *   - /js/home/home-trending-rentals.js
 *   - /js/home/home-sections-loader.js
 */
(function () {
    'use strict';
    window.RentiqueHomeModules = [
        '/js/home/home-search-and-nav.js',
        '/js/home/home-categories-occasions.js',
        '/js/home/home-trending-rentals.js',
        '/js/home/home-sections-loader.js'
    ];
}());
