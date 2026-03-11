(function() {
    'use strict';

    /* ============================================================
       VM-Nábytek — Main JS
       Navigation, scroll animations, cookie banner, utilities
       ============================================================ */

    // --- Navbar scroll behavior ---
    var navbar = document.querySelector('.navbar');
    var lastScrollY = 0;

    function handleNavScroll() {
        var y = window.scrollY;
        if (navbar) {
            if (y > 60) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }
        lastScrollY = y;
    }
    window.addEventListener('scroll', handleNavScroll, { passive: true });

    // --- Mobile nav ---
    var burger = document.querySelector('.nav-burger');
    var mobileNav = document.querySelector('.nav-mobile');
    var overlay = document.querySelector('.nav-overlay');

    function openMobileNav() {
        if (!burger || !mobileNav || !overlay) return;
        burger.classList.add('open');
        mobileNav.classList.add('open');
        overlay.style.display = 'block';
        requestAnimationFrame(function() {
            overlay.classList.add('visible');
        });
        document.body.style.overflow = 'hidden';
    }

    function closeMobileNav() {
        if (!burger || !mobileNav || !overlay) return;
        burger.classList.remove('open');
        mobileNav.classList.remove('open');
        overlay.classList.remove('visible');
        document.body.style.overflow = '';
        setTimeout(function() {
            overlay.style.display = 'none';
        }, 300);
    }

    if (burger) {
        burger.addEventListener('click', function() {
            if (burger.classList.contains('open')) {
                closeMobileNav();
            } else {
                openMobileNav();
            }
        });
    }
    if (overlay) {
        overlay.addEventListener('click', closeMobileNav);
    }

    // Close mobile nav on link click
    var mobileLinks = document.querySelectorAll('.nav-mobile .nav-link');
    mobileLinks.forEach(function(link) {
        link.addEventListener('click', closeMobileNav);
    });

    // --- Scroll-to-top ---
    var scrollTopBtn = document.querySelector('.scroll-top');
    if (scrollTopBtn) {
        window.addEventListener('scroll', function() {
            if (window.scrollY > 400) {
                scrollTopBtn.classList.add('visible');
            } else {
                scrollTopBtn.classList.remove('visible');
            }
        }, { passive: true });

        scrollTopBtn.addEventListener('click', function() {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // --- Scroll animations (IntersectionObserver) ---
    var animateElements = document.querySelectorAll('.animate-on-scroll');
    if (animateElements.length > 0 && 'IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '-50px' });

        animateElements.forEach(function(el) {
            observer.observe(el);
        });
    } else {
        // Fallback: show all
        animateElements.forEach(function(el) {
            el.classList.add('visible');
        });
    }

    // --- Counter animation ---
    var counters = document.querySelectorAll('[data-count]');
    if (counters.length > 0 && 'IntersectionObserver' in window) {
        var counterObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(function(el) {
            counterObserver.observe(el);
        });
    }

    function animateCounter(el) {
        var target = parseInt(el.getAttribute('data-count'), 10);
        var suffix = el.getAttribute('data-suffix') || '';
        var prefix = el.getAttribute('data-prefix') || '';
        var duration = 2000;
        var start = 0;
        var startTime = null;

        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = Math.min((timestamp - startTime) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
            var current = Math.round(start + (target - start) * eased);
            el.textContent = prefix + current.toLocaleString('cs-CZ') + suffix;
            if (progress < 1) {
                requestAnimationFrame(step);
            }
        }
        requestAnimationFrame(step);
    }

    // --- Cookie banner ---
    var cookieBanner = document.querySelector('.cookie-banner');
    var cookieAccept = document.querySelector('.cookie-btn-accept');
    var cookieReject = document.querySelector('.cookie-btn-reject');

    if (cookieBanner) {
        var cookieConsent = localStorage.getItem('vm_cookie_consent');
        if (cookieConsent) {
            cookieBanner.setAttribute('hidden', '');
        }
    }

    if (cookieAccept) {
        cookieAccept.addEventListener('click', function() {
            localStorage.setItem('vm_cookie_consent', 'accepted');
            cookieBanner.setAttribute('hidden', '');
        });
    }
    if (cookieReject) {
        cookieReject.addEventListener('click', function() {
            localStorage.setItem('vm_cookie_consent', 'rejected');
            cookieBanner.setAttribute('hidden', '');
        });
    }

    // --- Smooth scroll for anchor links ---
    document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
        anchor.addEventListener('click', function(e) {
            var targetId = this.getAttribute('href');
            if (targetId === '#') return;
            var target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                var offset = navbar ? navbar.offsetHeight : 0;
                var top = target.getBoundingClientRect().top + window.scrollY - offset - 20;
                window.scrollTo({ top: top, behavior: 'smooth' });
            }
        });
    });

    // --- Toast utility ---
    window.VMToast = function(msg, type) {
        var t = document.createElement('div');
        t.className = 'toast' + (type ? ' toast-' + type : '');
        t.textContent = msg;
        document.body.appendChild(t);
        requestAnimationFrame(function() {
            requestAnimationFrame(function() {
                t.classList.add('visible');
            });
        });
        setTimeout(function() {
            t.classList.remove('visible');
            setTimeout(function() { t.remove(); }, 300);
        }, 3500);
    };

    // --- Escape HTML utility ---
    window.VMEscape = function(str) {
        if (!str) return '';
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    };

    // --- Format price (CZK) ---
    window.VMFormatPrice = function(price) {
        return new Intl.NumberFormat('cs-CZ', {
            style: 'currency',
            currency: 'CZK',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(price);
    };

    // --- Active nav link ---
    var currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(function(link) {
        var href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        }
    });

})();
