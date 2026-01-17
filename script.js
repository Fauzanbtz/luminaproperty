// SPA Logic
function switchPage(pageId) {
    // 1. Scroll to top smooth
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // 2. Hide current active pages with fade out effect (optional, handled by CSS transition)
    const pages = document.querySelectorAll('.page-section');
    pages.forEach(page => {
        page.classList.remove('active');

        // Small delay to allow display:none to apply after opacity transition if we added JS timeout
        // But CSS transition on opacity is enough for visual.
        // Resetting animations when leaving?
    });

    // 3. Show new page
    const target = document.getElementById(pageId);

    // Timeout to allow previous to fade slightly if needed, or instant:
    setTimeout(() => {
        target.classList.add('active');

        // 4. Trigger Animations for the new page
        refreshAnimations(pageId);
    }, 100);

    // 5. Update Navbar Active State (Optional visual cue)
    // (Code can be added here to highlight active link)
}

function refreshAnimations(pageId) {
    // Kill old triggers to avoid conflict
    ScrollTrigger.getAll().forEach(t => t.kill());

    if (pageId === 'home') {
        animateHome();
    } else if (pageId === 'properties') {
        animateProperties();
    } else if (pageId === 'contact') {
        animateContact();
    }
}

// Animation Definitions
function animateHome() {
    const tl = gsap.timeline();
    tl.from(".home-anim", {
        y: 50, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out"
    })
        .from(".home-visual", {
            x: 50, opacity: 0, duration: 1.2, ease: "power3.out"
        }, "-=0.8");

    // New: ScrollReveal for sections
    gsap.utils.toArray('.section-reveal').forEach(section => {
        gsap.from(section.children, {
            scrollTrigger: {
                trigger: section,
                start: "top 80%",
            },
            y: 30,
            opacity: 0,
            duration: 1,
            stagger: 0.1,
            ease: "power3.out"
        });
    });
}

function animateProperties() {
    gsap.from("#property-grid > div", {
        y: 50, opacity: 0, duration: 0.8, stagger: 0.1, ease: "power3.out", delay: 0.2
    });
}

function animateContact() {
    gsap.from("#contact .space-y-8 > div", {
        x: -30, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out", delay: 0.2
    });
    gsap.from("#contact form", {
        x: 30, opacity: 0, duration: 1, ease: "power3.out", delay: 0.4
    });
}

function toggleFaq(element) {
    const content = element.querySelector('.faq-content');
    const icon = element.querySelector('span');

    // Check if open
    const isOpen = content.classList.contains('active');

    // Close all others (optional - for accordion style)
    document.querySelectorAll('.faq-item').forEach(item => {
        const c = item.querySelector('.faq-content');
        const i = item.querySelector('span');
        c.style.height = '0px';
        c.style.opacity = '0';
        c.classList.remove('active');
        i.style.transform = 'rotate(0deg)';
        i.innerText = '+';
    });

    if (!isOpen) {
        content.classList.add('active');
        content.style.height = content.scrollHeight + 'px';
        content.style.opacity = '1';
        icon.style.transform = 'rotate(45deg)';
        icon.innerText = '-';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    gsap.registerPlugin(ScrollTrigger);

    // Initial Animation
    animateHome();

    // Navbar Scroll Effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('py-4');
            navbar.classList.remove('py-5');
        } else {
            navbar.classList.add('py-5');
            navbar.classList.remove('py-4');
        }
    });

    // Mobile Menu Logic
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    let isMenuOpen = false;

    btn.addEventListener('click', () => {
        isMenuOpen = !isMenuOpen;
        if (isMenuOpen) {
            menu.classList.remove('pointer-events-none', '-translate-y-full', 'opacity-0');
            menu.classList.add('translate-y-0', 'opacity-100');
        } else {
            menu.classList.add('pointer-events-none', '-translate-y-full', 'opacity-0');
            menu.classList.remove('translate-y-0', 'opacity-100');
        }
    });

    // Search and Filter Logic
    const searchInput = document.getElementById('search-input');
    const typeFilter = document.getElementById('type-filter');
    const priceFilter = document.getElementById('price-filter');
    const propertyGrid = document.getElementById('property-grid');

    if (searchInput && typeFilter && priceFilter && propertyGrid) {
        const filterProperties = () => {
            const searchTerm = searchInput.value.toLowerCase();
            const selectedType = typeFilter.value;
            const sortPrice = priceFilter.value;

            const cards = Array.from(propertyGrid.children);

            // Filter
            cards.forEach(card => {
                const title = card.getAttribute('data-title').toLowerCase();
                const location = card.getAttribute('data-location').toLowerCase();
                const type = card.getAttribute('data-type');

                const matchesSearch = title.includes(searchTerm) || location.includes(searchTerm);
                const matchesType = selectedType === 'all' || type === selectedType;

                if (matchesSearch && matchesType) {
                    card.style.display = 'block';
                    // Re-trigger animation or just fade in?
                    gsap.to(card, { opacity: 1, duration: 0.3 });
                } else {
                    card.style.display = 'none';
                    gsap.to(card, { opacity: 0, duration: 0.3 });
                }
            });

            // Sort (Only visible cards) - actually simpler to sort DOM elements
            const visibleCards = cards.filter(card => card.style.display !== 'none');

            if (sortPrice !== 'default') {
                visibleCards.sort((a, b) => {
                    const priceA = parseInt(a.getAttribute('data-price'));
                    const priceB = parseInt(b.getAttribute('data-price'));
                    return sortPrice === 'highest' ? priceB - priceA : priceA - priceB;
                });

                // Re-append sorted cards
                visibleCards.forEach(card => propertyGrid.appendChild(card));
            }
        };

        searchInput.addEventListener('input', filterProperties);
        typeFilter.addEventListener('change', filterProperties);
        priceFilter.addEventListener('change', filterProperties);
    }
});
