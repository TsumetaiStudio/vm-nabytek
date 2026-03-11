(function() {
    'use strict';

    /* ============================================================
       VM-Nábytek — E-shop catalog
       Fetches products from API, renders cards, filtering
       ============================================================ */

    var grid = document.getElementById('products-grid');
    var emptyState = document.getElementById('products-empty');
    var loadingState = document.getElementById('products-loading');
    var filterBar = document.getElementById('filter-bar');
    if (!grid) return;

    var products = [];
    var currentCategory = 'all';

    // Fallback demo products (used when API is not available)
    var demoProducts = [
        { id: 1, name: 'Kuchyně Milano', slug: 'kuchyne-milano', short_desc: 'Moderní kuchyňská linka v matné bílé s dřevěnými akcenty. Soft-close zásuvky, integrované LED osvětlení.', price: 189000, category: 'kuchyne', images: ['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80'], material: 'Lamino + masivní dub', dimensions: '360 × 65 × 220 cm' },
        { id: 2, name: 'Kuchyně Provence', slug: 'kuchyne-provence', short_desc: 'Klasická kuchyně s frezovanými dvířky a kamennou deskou. Venkovský styl v moderním provedení.', price: 245000, category: 'kuchyne', images: ['https://images.unsplash.com/photo-1600585152220-90363fe7e115?w=600&q=80'], material: 'MDF lakovaný + žula', dimensions: '420 × 65 × 240 cm' },
        { id: 3, name: 'Vestavěná skříň Classic', slug: 'skrin-classic', short_desc: 'Vestavěná skříň s posuvnými dveřmi a zrcadlem. Optimální využití prostoru v ložnici.', price: 45000, category: 'skrine', images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80'], material: 'Lamino + zrcadlo', dimensions: '280 × 60 × 260 cm' },
        { id: 4, name: 'Šatní skříň Loft', slug: 'skrin-loft', short_desc: 'Industriální šatní skříň s kovovými detaily. Otevřená i uzavřená část pro přehledné uspořádání.', price: 38000, category: 'skrine', images: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80'], material: 'Dub sonoma + kov', dimensions: '200 × 55 × 220 cm' },
        { id: 5, name: 'Jídelní stůl Rustik', slug: 'stul-rustik', short_desc: 'Masivní jídelní stůl z dubového dřeva s kovovými nohami. Pro 6–8 osob.', price: 32000, category: 'stoly', images: ['https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=600&q=80'], material: 'Masivní dub + ocel', dimensions: '200 × 100 × 76 cm' },
        { id: 6, name: 'Pracovní stůl Home Office', slug: 'stul-home-office', short_desc: 'Ergonomický pracovní stůl s kabelovým managementem a integrovanou zásuvkou.', price: 18000, category: 'stoly', images: ['https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=600&q=80'], material: 'Lamino + kov', dimensions: '160 × 80 × 76 cm' },
        { id: 7, name: 'Postel Natura', slug: 'postel-natura', short_desc: 'Čalouněná postel s úložným prostorem a lamelovým roštem. Komfort pro klidný spánek.', price: 28000, category: 'postele', images: ['https://images.unsplash.com/photo-1540518614846-7eded433c457?w=600&q=80'], material: 'Čalouněná látka + lamelový rošt', dimensions: '180 × 200 cm' },
        { id: 8, name: 'TV stěna Moderna', slug: 'tv-stena-moderna', short_desc: 'Obývací stěna s místem pro TV do 75". Integrované LED podsvícení a skryté úložné prostory.', price: 42000, category: 'ostatni', images: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80'], material: 'Lamino + sklo', dimensions: '320 × 45 × 180 cm' },
        { id: 9, name: 'Knihovna Tower', slug: 'knihovna-tower', short_desc: 'Vysoká knihovna se žebříkem. Elegantní řešení pro domácí knihovnu.', price: 26000, category: 'ostatni', images: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80'], material: 'MDF lakovaný + buk', dimensions: '200 × 35 × 260 cm' }
    ];

    // --- Load products ---
    function loadProducts() {
        fetch('/api/products')
            .then(function(res) {
                if (!res.ok) throw new Error('API error');
                return res.json();
            })
            .then(function(data) {
                products = data.products || data;
                renderProducts();
            })
            .catch(function() {
                // Fallback to demo data
                products = demoProducts;
                renderProducts();
            });
    }

    // --- Render ---
    function renderProducts() {
        if (loadingState) loadingState.classList.add('hidden');

        var filtered = currentCategory === 'all'
            ? products
            : products.filter(function(p) { return p.category === currentCategory; });

        if (filtered.length === 0) {
            grid.innerHTML = '';
            if (emptyState) emptyState.classList.remove('hidden');
            return;
        }

        if (emptyState) emptyState.classList.add('hidden');

        var html = '';
        filtered.forEach(function(p, i) {
            var img = (p.images && p.images[0]) || 'https://via.placeholder.com/600x450?text=Produkt';
            var categoryLabel = getCategoryLabel(p.category);
            var stagger = i < 6 ? ' stagger-' + (i + 1) : '';

            html += '<div class="product-card animate-on-scroll' + stagger + '">' +
                '<a href="produkt.html?id=' + p.id + '" style="text-decoration:none;color:inherit;">' +
                '<div class="product-card-img">' +
                '<img src="' + window.VMEscape(img) + '" alt="' + window.VMEscape(p.name) + '" loading="lazy">' +
                '</div>' +
                '<div class="product-card-body">' +
                '<div class="product-card-category">' + window.VMEscape(categoryLabel) + '</div>' +
                '<h3 class="product-card-name">' + window.VMEscape(p.name) + '</h3>' +
                '<p class="product-card-desc">' + window.VMEscape(p.short_desc || '') + '</p>' +
                '<div class="product-card-footer">' +
                '<span class="product-card-price">' + window.VMFormatPrice(p.price) + '</span>' +
                '<span class="btn btn-primary product-card-btn">Detail</span>' +
                '</div></div></a></div>';
        });

        grid.innerHTML = html;

        // Re-observe new elements for scroll animation
        var newElements = grid.querySelectorAll('.animate-on-scroll');
        if ('IntersectionObserver' in window) {
            var obs = new IntersectionObserver(function(entries) {
                entries.forEach(function(entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });
            newElements.forEach(function(el) { obs.observe(el); });
        } else {
            newElements.forEach(function(el) { el.classList.add('visible'); });
        }
    }

    function getCategoryLabel(cat) {
        var labels = {
            kuchyne: 'Kuchyně',
            skrine: 'Skříně',
            stoly: 'Stoly',
            postele: 'Postele',
            ostatni: 'Ostatní'
        };
        return labels[cat] || cat;
    }

    // --- Filter ---
    if (filterBar) {
        filterBar.addEventListener('click', function(e) {
            var btn = e.target.closest('.filter-btn');
            if (!btn) return;

            filterBar.querySelectorAll('.filter-btn').forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');

            currentCategory = btn.getAttribute('data-category');
            renderProducts();
        });
    }

    // --- URL category param ---
    var urlParams = new URLSearchParams(window.location.search);
    var catParam = urlParams.get('cat');
    if (catParam) {
        currentCategory = catParam;
        var activeBtn = filterBar ? filterBar.querySelector('[data-category="' + catParam + '"]') : null;
        if (activeBtn) {
            filterBar.querySelectorAll('.filter-btn').forEach(function(b) { b.classList.remove('active'); });
            activeBtn.classList.add('active');
        }
    }

    // --- Cart badge ---
    function updateCartBadge() {
        var count = document.getElementById('cart-count');
        if (!count) return;
        try {
            var cart = JSON.parse(localStorage.getItem('vm_cart') || '[]');
            var total = cart.reduce(function(sum, item) { return sum + (item.qty || 1); }, 0);
            if (total > 0) {
                count.textContent = total;
                count.style.display = 'inline';
            } else {
                count.style.display = 'none';
            }
        } catch(e) {
            count.style.display = 'none';
        }
    }

    updateCartBadge();
    loadProducts();

})();
