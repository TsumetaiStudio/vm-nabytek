(function() {
    'use strict';

    var form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        var btn = form.querySelector('button[type="submit"]');
        var originalText = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Odesílám...';

        var formData = new FormData(form);
        var data = {};
        formData.forEach(function(value, key) {
            data[key] = value;
        });

        fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(function(res) {
            if (!res.ok) throw new Error('Chyba při odesílání');
            return res.json();
        })
        .then(function() {
            if (window.VMToast) window.VMToast('Zpráva byla úspěšně odeslána!', 'success');
            form.reset();
        })
        .catch(function() {
            if (window.VMToast) window.VMToast('Nepodařilo se odeslat zprávu. Zkuste to prosím znovu.', 'error');
        })
        .finally(function() {
            btn.disabled = false;
            btn.textContent = originalText;
        });
    });
})();
