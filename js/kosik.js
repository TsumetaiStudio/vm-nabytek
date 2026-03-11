(function() {
    'use strict';

    var content = document.getElementById('cart-content');
    if (!content) return;

    function getCart() {
        try {
            return JSON.parse(localStorage.getItem('vm_cart') || '[]');
        } catch(e) {
            return [];
        }
    }

    function saveCart(cart) {
        localStorage.setItem('vm_cart', JSON.stringify(cart));
    }

    function render() {
        var cart = getCart();

        if (cart.length === 0) {
            content.innerHTML =
                '<div class="cart-empty">' +
                    '<div class="cart-empty-icon">🛒</div>' +
                    '<h3>Košík je prázdný</h3>' +
                    '<p style="color: var(--gray-500); margin-top: 8px;">Prohlédněte si náš <a href="eshop.html">e-shop</a> a přidejte produkty.</p>' +
                '</div>';
            return;
        }

        var total = 0;
        var tableHtml = '<table class="cart-table"><thead><tr>' +
            '<th>Produkt</th><th>Cena</th><th>Množství</th><th>Celkem</th><th></th>' +
            '</tr></thead><tbody>';

        cart.forEach(function(item) {
            var qty = item.qty || 1;
            var lineTotal = item.price * qty;
            total += lineTotal;

            tableHtml += '<tr>' +
                '<td>' +
                    '<div style="display:flex;align-items:center;gap:12px;">' +
                        (item.image ? '<img src="' + window.VMEscape(item.image) + '" alt="" class="cart-item-img">' : '') +
                        '<span class="cart-item-name">' + window.VMEscape(item.name) + '</span>' +
                    '</div>' +
                '</td>' +
                '<td>' + window.VMFormatPrice(item.price) + '</td>' +
                '<td>' +
                    '<div class="cart-qty">' +
                        '<button data-action="minus" data-id="' + item.id + '">−</button>' +
                        '<span>' + qty + '</span>' +
                        '<button data-action="plus" data-id="' + item.id + '">+</button>' +
                    '</div>' +
                '</td>' +
                '<td style="font-weight:500;">' + window.VMFormatPrice(lineTotal) + '</td>' +
                '<td><button class="cart-remove" data-action="remove" data-id="' + item.id + '" title="Odebrat">&times;</button></td>' +
                '</tr>';
        });

        tableHtml += '</tbody></table>';

        var summaryHtml =
            '<div class="cart-summary">' +
                '<div class="cart-summary-row"><span>Mezisoučet</span><span>' + window.VMFormatPrice(total) + '</span></div>' +
                '<div class="cart-summary-row"><span>Doprava</span><span>Dle dohody</span></div>' +
                '<div class="cart-summary-total"><span>Celkem</span><span>' + window.VMFormatPrice(total) + '</span></div>' +
                '<a href="kontakt.html" class="btn btn-primary btn-lg">Odeslat objednávku</a>' +
                '<p style="font-size: var(--font-size-xs); color: var(--gray-500); text-align: center; margin-top: 8px;">Budeme vás kontaktovat k potvrzení objednávky.</p>' +
            '</div>';

        content.innerHTML = tableHtml + summaryHtml;
    }

    // Event delegation for cart actions
    content.addEventListener('click', function(e) {
        var btn = e.target.closest('[data-action]');
        if (!btn) return;

        var action = btn.getAttribute('data-action');
        var id = parseInt(btn.getAttribute('data-id'), 10);
        var cart = getCart();

        if (action === 'plus') {
            var item = cart.find(function(i) { return i.id === id; });
            if (item) item.qty = (item.qty || 1) + 1;
        } else if (action === 'minus') {
            var item2 = cart.find(function(i) { return i.id === id; });
            if (item2) {
                item2.qty = (item2.qty || 1) - 1;
                if (item2.qty <= 0) {
                    cart = cart.filter(function(i) { return i.id !== id; });
                }
            }
        } else if (action === 'remove') {
            cart = cart.filter(function(i) { return i.id !== id; });
            if (window.VMToast) window.VMToast('Odebráno z košíku', 'success');
        }

        saveCart(cart);
        render();
    });

    render();
})();
