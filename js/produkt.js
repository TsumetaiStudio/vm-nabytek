(function() {
    'use strict';

    var detail = document.getElementById('product-detail');
    var loading = document.getElementById('product-loading');
    var breadcrumbName = document.getElementById('breadcrumb-name');
    if (!detail) return;

    var demoProducts = [
        { id: 1, name: 'Kuchyně Milano', slug: 'kuchyne-milano', description: 'Moderní kuchyňská linka v matné bílé s dřevěnými akcenty. Soft-close zásuvky, integrované LED osvětlení pod horními skříňkami, kamenná pracovní deska. Kompletní řešení včetně spotřebičů na přání.', price: 189000, category: 'kuchyne', images: ['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80'], material: 'Lamino + masivní dub', dimensions: '360 × 65 × 220 cm' },
        { id: 2, name: 'Kuchyně Provence', slug: 'kuchyne-provence', description: 'Klasická kuchyně s frezovanými dvířky a kamennou deskou. Venkovský styl v moderním provedení. Dostupná v bílé, krémové a šedozelené.', price: 245000, category: 'kuchyne', images: ['https://images.unsplash.com/photo-1600585152220-90363fe7e115?w=800&q=80'], material: 'MDF lakovaný + žula', dimensions: '420 × 65 × 240 cm' },
        { id: 3, name: 'Vestavěná skříň Classic', slug: 'skrin-classic', description: 'Vestavěná skříň s posuvnými dveřmi a zrcadlem. Optimální využití prostoru v ložnici. Vnitřní uspořádání na míru — police, tyče, zásuvky.', price: 45000, category: 'skrine', images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80'], material: 'Lamino + zrcadlo', dimensions: '280 × 60 × 260 cm' },
        { id: 4, name: 'Šatní skříň Loft', slug: 'skrin-loft', description: 'Industriální šatní skříň s kovovými detaily. Otevřená i uzavřená část pro přehledné uspořádání oblečení a doplňků.', price: 38000, category: 'skrine', images: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80'], material: 'Dub sonoma + kov', dimensions: '200 × 55 × 220 cm' },
        { id: 5, name: 'Jídelní stůl Rustik', slug: 'stul-rustik', description: 'Masivní jídelní stůl z dubového dřeva s kovovými nohami. Olejovaný povrch, přírodní vzhled. Pro 6–8 osob.', price: 32000, category: 'stoly', images: ['https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=800&q=80'], material: 'Masivní dub + ocel', dimensions: '200 × 100 × 76 cm' },
        { id: 6, name: 'Pracovní stůl Home Office', slug: 'stul-home-office', description: 'Ergonomický pracovní stůl s kabelovým managementem a integrovanou zásuvkou. Ideální pro práci z domova.', price: 18000, category: 'stoly', images: ['https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=800&q=80'], material: 'Lamino + kov', dimensions: '160 × 80 × 76 cm' },
        { id: 7, name: 'Postel Natura', slug: 'postel-natura', description: 'Čalouněná postel s úložným prostorem a lamelovým roštem. Pratelný potah, volitelná výška čela.', price: 28000, category: 'postele', images: ['https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80'], material: 'Čalouněná látka + lamelový rošt', dimensions: '180 × 200 cm' },
        { id: 8, name: 'TV stěna Moderna', slug: 'tv-stena-moderna', description: 'Obývací stěna s místem pro TV do 75". Integrované LED podsvícení, skryté úložné prostory, push-to-open systém.', price: 42000, category: 'ostatni', images: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80'], material: 'Lamino + sklo', dimensions: '320 × 45 × 180 cm' },
        { id: 9, name: 'Knihovna Tower', slug: 'knihovna-tower', description: 'Vysoká knihovna se žebříkem. Elegantní řešení pro domácí knihovnu. Kapacita přes 300 knih.', price: 26000, category: 'ostatni', images: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80'], material: 'MDF lakovaný + buk', dimensions: '200 × 35 × 260 cm' }
    ];

    var urlParams = new URLSearchParams(window.location.search);
    var productId = parseInt(urlParams.get('id'), 10);

    function loadProduct() {
        fetch('/api/product-detail?id=' + productId)
            .then(function(res) {
                if (!res.ok) throw new Error('Not found');
                return res.json();
            })
            .then(function(data) { renderProduct(data.product || data); })
            .catch(function() {
                var found = demoProducts.find(function(p) { return p.id === productId; });
                if (found) {
                    renderProduct(found);
                } else {
                    detail.innerHTML = '<div class="cart-empty"><div class="cart-empty-icon">🔍</div><h3>Produkt nenalezen</h3><p style="margin-top:12px;"><a href="eshop.html">Zpět na e-shop</a></p></div>';
                    if (loading) loading.classList.add('hidden');
                }
            });
    }

    function renderProduct(p) {
        if (loading) loading.classList.add('hidden');
        if (breadcrumbName) breadcrumbName.textContent = p.name;
        document.title = p.name + ' — VM-Nábytek';

        var img = (p.images && p.images[0]) || 'https://via.placeholder.com/800x600?text=Produkt';
        var catLabels = { kuchyne: 'Kuchyně', skrine: 'Skříně', stoly: 'Stoly', postele: 'Postele', ostatni: 'Ostatní' };

        var specsHtml = '';
        if (p.material) specsHtml += '<div class="product-spec"><span class="product-spec-label">Materiál</span><span class="product-spec-value">' + window.VMEscape(p.material) + '</span></div>';
        if (p.dimensions) specsHtml += '<div class="product-spec"><span class="product-spec-label">Rozměry</span><span class="product-spec-value">' + window.VMEscape(p.dimensions) + '</span></div>';
        specsHtml += '<div class="product-spec"><span class="product-spec-label">Dostupnost</span><span class="product-spec-value" style="color: #22c55e;">Skladem / Na objednávku</span></div>';

        detail.innerHTML =
            '<div class="product-gallery">' +
                '<img src="' + window.VMEscape(img) + '" alt="' + window.VMEscape(p.name) + '" id="main-img">' +
            '</div>' +
            '<div>' +
                '<div class="product-info-category">' + window.VMEscape(catLabels[p.category] || p.category) + '</div>' +
                '<h1 class="product-info-title">' + window.VMEscape(p.name) + '</h1>' +
                '<div class="product-info-price">' + window.VMFormatPrice(p.price) + '</div>' +
                '<p class="product-info-desc">' + window.VMEscape(p.description || '') + '</p>' +
                '<div class="product-specs">' + specsHtml + '</div>' +
                '<div class="product-actions">' +
                    '<button class="btn btn-primary btn-lg" id="add-to-cart">Přidat do košíku</button>' +
                    '<a href="kontakt.html" class="btn btn-outline-dark btn-lg">Poptat na míru</a>' +
                '</div>' +
            '</div>';

        // Add to cart
        var addBtn = document.getElementById('add-to-cart');
        if (addBtn) {
            addBtn.addEventListener('click', function() {
                addToCart(p);
            });
        }
    }

    function addToCart(product) {
        try {
            var cart = JSON.parse(localStorage.getItem('vm_cart') || '[]');
            var existing = cart.find(function(item) { return item.id === product.id; });
            if (existing) {
                existing.qty = (existing.qty || 1) + 1;
            } else {
                cart.push({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: (product.images && product.images[0]) || '',
                    qty: 1
                });
            }
            localStorage.setItem('vm_cart', JSON.stringify(cart));
            if (window.VMToast) window.VMToast('Přidáno do košíku!', 'success');
        } catch(e) {
            if (window.VMToast) window.VMToast('Chyba při přidávání do košíku.', 'error');
        }
    }

    if (productId) {
        loadProduct();
    } else {
        if (loading) loading.classList.add('hidden');
        detail.innerHTML = '<div class="cart-empty"><div class="cart-empty-icon">🔍</div><h3>Produkt nenalezen</h3><p style="margin-top:12px;"><a href="eshop.html">Zpět na e-shop</a></p></div>';
    }

})();
