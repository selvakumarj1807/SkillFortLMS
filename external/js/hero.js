/* ==========================================================================
   SkillFort hero — scroll-controlled story (GSAP + ScrollTrigger, scrubbed)
   Real photography + official SkillFort logo. No video, no GIF, no canvas.
   ========================================================================== */
(function () {
    'use strict';

    var hero = document.getElementById('hero');
    if (!hero) return;

    var pin = document.getElementById('sfHeroPin');
    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

    /* Static photo composition is the fallback: reduced motion or missing GSAP. */
    if ((reduce && reduce.matches) || !window.gsap || !window.ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    /* The site uses html { scroll-behavior: smooth }. ScrollTrigger must measure
       without smooth scrolling, or refresh() reads the wrong scroll offset. */
    var rootEl = document.documentElement;
    ScrollTrigger.addEventListener('refreshInit', function () { rootEl.style.scrollBehavior = 'auto'; });
    ScrollTrigger.addEventListener('refresh', function () { rootEl.style.scrollBehavior = ''; });

    var $ = function (s, r) { return (r || hero).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || hero).querySelectorAll(s)); };

    var L = {
        journeys: $('[data-sf-layer="journeys"]'),
        campus: $('[data-sf-layer="campus"]'),
        learn: $('[data-sf-layer="learn"]'),
        office: $('[data-sf-layer="office"]'),
        final: $('[data-sf-layer="final"]')
    };
    var C = {
        intro: $('[data-sf-copy="intro"]'),
        campus: $('[data-sf-copy="campus"]'),
        learn: $('[data-sf-copy="learn"]'),
        office: $('[data-sf-copy="office"]')
    };
    var peopleBox = $('.sf-people');
    var people = $$('.sf-person');
    var portal = $('#sfPortal');
    var campusImg = $('.sf-photo--campus img');
    var brand = $('.sf-brand');
    var labImg = $('.sf-photo--lab img');
    var inset = $('.sf-inset--team');
    var code = $('.sf-code');
    var skills = $$('.sf-skills li');
    var officeImg = $('.sf-photo--office img');
    var roles = $$('.sf-role');
    var finalPhoto = $('.sf-final-photo');
    var finalMini = $('.sf-final-photo--mini');
    var finalLogo = $('.sf-final-logo');
    var finalBadge = $('.sf-final-badge');
    var finalKids = $$('.sf-copy--final .sf-final-copy > *');
    var ticker = $('#sfTech');
    var cue = $('#sfCue');
    var progressBar = $('#sfProgressBar');
    var railBtns = $$('.sf-rail__btn');

    function scrollDistance() {
        var w = window.innerWidth, h = window.innerHeight;
        if (h <= 540 && w <= 1023) return h * 2.6;
        if (w < 640) return h * 3.2;
        if (w < 1024) return h * 3.8;
        return h * 4.4;
    }

    /* offset of a journey card from the glowing portal, in layer coordinates.
       Uses layout offsets (not transforms), so it is safe to re-evaluate on refresh. */
    function converge(i) {
        var el = people[i];
        var layer = L.journeys;
        var px = layer.offsetLeft + portal.offsetLeft + portal.offsetWidth / 2;
        var py = layer.offsetTop + portal.offsetTop + portal.offsetHeight / 2;
        var cx = layer.offsetLeft + peopleBox.offsetLeft + el.offsetLeft + el.offsetWidth / 2;
        var cy = layer.offsetTop + peopleBox.offsetTop + el.offsetTop + el.offsetHeight / 2;
        return { x: (px - cx) * 0.84, y: (py - cy) * 0.84 };
    }

    function updateUI(self) {
        var p = self && typeof self.progress === 'number' ? self.progress : 0;
        if (progressBar) progressBar.style.width = (p * 100).toFixed(2) + '%';
        var idx = p < 0.262 ? 0 : p < 0.465 ? 1 : p < 0.748 ? 2 : p < 0.878 ? 3 : 4;
        railBtns.forEach(function (b, i) {
            b.classList.toggle('is-active', i === idx);
            if (i === idx) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        });
    }

    var tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: function () { return '+=' + Math.round(scrollDistance()); },
            pin: hero,
            pinSpacing: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: updateUI,
            onRefresh: updateUI
        }
    });

    /* ---------------- 1 · Five journeys ---------------- */
    tl.set(L.journeys, { autoAlpha: 1 }, 0)
        .set(cue, { autoAlpha: 1 }, 0)
        .set(C.intro, { autoAlpha: 1 }, 0);

    tl.to(C.intro, { autoAlpha: 0, y: -26, duration: 0.05, ease: 'power1.in' }, 0.195)
        .to(cue, { autoAlpha: 0, y: -10, duration: 0.035, ease: 'power1.in' }, 0.075);

    people.forEach(function (el, i) {
        tl.fromTo(el,
            { x: 0, y: 0, scale: 1, rotation: 0 },
            {
                x: function () { return converge(i).x; },
                y: function () { return converge(i).y; },
                scale: 0.15,
                rotation: (i - 2) * 15,
                duration: 0.09,
                ease: 'power2.in'
            },
            0.115 + i * 0.011)
            .to(el, { autoAlpha: 0, duration: 0.03, ease: 'power1.in' }, 0.21 + i * 0.006);
    });

    tl.fromTo(portal,
        { autoAlpha: 0, scale: 0.4 },
        { autoAlpha: 1, scale: 1, duration: 0.07, ease: 'power2.out' }, 0.10)
        .to(portal, { autoAlpha: 0, scale: 1.7, duration: 0.035, ease: 'power1.in' }, 0.215)
        .to(L.journeys, { autoAlpha: 0, duration: 0.035, ease: 'none' }, 0.242);

    /* ---------------- 2 · Enter Skillfort ---------------- */
    tl.fromTo(L.campus, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.055 }, 0.245)
        .fromTo(campusImg, { scale: 1.18, yPercent: 2 }, { scale: 1.02, yPercent: -2, duration: 0.26, ease: 'none' }, 0.245)
        .fromTo(brand, { autoAlpha: 0, scale: 0.82, y: 26 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.085, ease: 'power2.out' }, 0.285)
        .to(brand, { scale: 1.06, duration: 0.075, ease: 'power1.inOut' }, 0.375)
        .fromTo(C.campus, { autoAlpha: 0, y: 30, scale: 1 }, { autoAlpha: 1, y: 0, duration: 0.06, ease: 'power2.out' }, 0.285)
        .to(C.campus, { autoAlpha: 0, y: -22, duration: 0.05, ease: 'power1.in' }, 0.448)
        .to(L.campus, { autoAlpha: 0, duration: 0.05, ease: 'none' }, 0.452);

    /* ---------------- 3 · Learn today. Lead tomorrow. ---------------- */
    tl.fromTo(L.learn, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.055 }, 0.465)
        .fromTo(labImg, { scale: 1.14, xPercent: 1.5 }, { scale: 1.03, xPercent: -1.5, duration: 0.32, ease: 'none' }, 0.465)
        .fromTo(C.learn, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.06, ease: 'power2.out' }, 0.50)
        .to(C.learn, { autoAlpha: 0, y: -22, duration: 0.05, ease: 'power1.in' }, 0.738)
        .fromTo(inset, { autoAlpha: 0, y: 70, rotation: 8 }, { autoAlpha: 1, y: 0, rotation: -3, duration: 0.10, ease: 'power2.out' }, 0.52)
        .fromTo(code, { autoAlpha: 0, y: 52, rotation: 5 }, { autoAlpha: 1, y: 0, rotation: 2, duration: 0.10, ease: 'power2.out' }, 0.545)
        .fromTo(skills, { autoAlpha: 0, y: 26, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.07, stagger: 0.012, ease: 'power2.out' }, 0.55)
        .fromTo(ticker, { autoAlpha: 0 }, { autoAlpha: 0.92, duration: 0.04 }, 0.50)
        .to(ticker, { autoAlpha: 0, duration: 0.04 }, 0.748)
        .to(L.learn, { autoAlpha: 0, duration: 0.05, ease: 'none' }, 0.742);

    /* ---------------- 4 · From learners to IT professionals ---------------- */
    tl.fromTo(L.office, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.055 }, 0.752)
        .fromTo(officeImg, { scale: 1.16, xPercent: -2 }, { scale: 1.03, xPercent: 1.5, duration: 0.24, ease: 'none' }, 0.752)
        .fromTo(C.office, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.058, ease: 'power2.out' }, 0.78)
        .to(C.office, { autoAlpha: 0, y: -22, duration: 0.045, ease: 'power1.in' }, 0.874)
        .fromTo(roles, { autoAlpha: 0, y: 42 }, { autoAlpha: 1, y: 0, duration: 0.05, stagger: 0.011, ease: 'power2.out' }, 0.776)
        .to(L.office, { autoAlpha: 0, duration: 0.05, ease: 'none' }, 0.876);

    /* ---------------- 5 · Final composition ---------------- */
    tl.fromTo(L.final, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06 }, 0.878)
        .fromTo(finalPhoto, { autoAlpha: 0, scale: 0.9, y: 44 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.095, ease: 'power2.out' }, 0.895)
        .fromTo(finalLogo, { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 0.07, ease: 'power2.out' }, 0.90)
        .fromTo(finalMini, { autoAlpha: 0, x: -34, y: 24, rotation: -12 }, { autoAlpha: 1, x: 0, y: 0, rotation: -6, duration: 0.08, ease: 'power2.out' }, 0.91)
        .fromTo(finalBadge, { autoAlpha: 0, scale: 0.55, y: 10 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.065, ease: 'back.out(1.7)' }, 0.925)
        .fromTo(finalKids, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.06, stagger: 0.013, ease: 'power2.out' }, 0.886);

    hero.classList.add('is-live');
    updateUI(tl.scrollTrigger);

    /* rail navigation: jump to a stage (still scroll-driven) */
    railBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            var st = tl.scrollTrigger;
            if (!st) return;
            var p = parseFloat(btn.getAttribute('data-sf-go') || '0');
            var y = st.start + (st.end - st.start) * p;
            window.scrollTo({ top: Math.max(0, Math.round(y)), behavior: 'smooth' });
        });
    });

    /* pause decorative CSS animation while the hero is out of view */
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
            entries.forEach(function (e) { hero.classList.toggle('is-off', !e.isIntersecting); });
        }, { threshold: 0.01 }).observe(hero);
    }

    /* re-measure once fonts/images have settled */
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });

    if (reduce && reduce.addEventListener) {
        reduce.addEventListener('change', function () { window.location.reload(); });
    }
})();
