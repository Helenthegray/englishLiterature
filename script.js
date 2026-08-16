// ============================================================
// 1. SLIDESHOW (Homepage)
// ============================================================
(function() {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.getElementById('prevSlide');
    const nextBtn = document.getElementById('nextSlide');
    const slideshowContainer = document.getElementById('slideshowContainer');

    // Only run if slides exist (we're on the homepage)
    if (!slides.length || !dots.length) return;

    let currentSlide = 0;
    let slideInterval;
    const intervalTime = 8000; // 8 seconds between slides

    // Go to a specific slide
    function goToSlide(index) {
        // Remove active class from all slides and dots
        slides.forEach(s => s.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));

        // Add active class to the selected slide and dot
        slides[index].classList.add('active');
        dots[index].classList.add('active');
        currentSlide = index;
    }

    // Next slide
    function nextSlide() {
        const nextIndex = (currentSlide + 1) % slides.length;
        goToSlide(nextIndex);
    }

    // Previous slide
    function prevSlide() {
        const prevIndex = (currentSlide - 1 + slides.length) % slides.length;
        goToSlide(prevIndex);
    }

    // Start auto-play
    function startInterval() {
        if (slideInterval) clearInterval(slideInterval);
        slideInterval = setInterval(nextSlide, intervalTime);
    }

    // Stop auto-play
    function stopInterval() {
        clearInterval(slideInterval);
    }

    // Reset interval (called after manual navigation)
    function resetInterval() {
        stopInterval();
        startInterval();
    }

    // --- Event Listeners ---
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetInterval();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetInterval();
        });
    }

    // Dot clicks
    dots.forEach(dot => {
        dot.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            if (!isNaN(index)) {
                goToSlide(index);
                resetInterval();
            }
        });
    });

    // Pause on hover
    if (slideshowContainer) {
        slideshowContainer.addEventListener('mouseenter', stopInterval);
        slideshowContainer.addEventListener('mouseleave', startInterval);
    }

    // Start the slideshow
    startInterval();

    // Handle window resize to ensure slides display correctly
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            // Just re-apply the current slide to ensure proper sizing
            goToSlide(currentSlide);
        }, 200);
    });

    console.log('Slideshow initialized with', slides.length, 'slides');
})();


// ============================================================
// 2. NAVBAR HAMBURGER TOGGLE
// ============================================================
(function() {
    const hamburger = document.getElementById('hamburgerBtn');
    const navLinks = document.getElementById('navLinks');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }
})();


// ============================================================
// 3. BACK TO TOP BUTTON
// ============================================================
(function() {
    const backToTopBtn = document.getElementById('backToTop');

    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
})();


// ============================================================
// 4. AUTO UPDATE FOOTER YEAR
// ============================================================
(function() {
    const yearSpan = document.getElementById('currentYear');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
})();


// ============================================================
// 5. POETRY PAGE - SEARCH, FILTERS, CAROUSEL
// ============================================================
(function() {
    const grid = document.getElementById('poemCardsGrid');
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll('.poem-card-item'));
    const prevBtn = document.getElementById('prevPoems');
    const nextBtn = document.getElementById('nextPoems');
    const poemsHeading = document.getElementById('poemsHeading');
    const noResultsMsg = document.getElementById('noResultsMessage');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const searchInput = document.getElementById('poemSearchInput');
    const searchBtn = document.getElementById('poemSearchBtn');
    const resultsInfo = document.getElementById('searchResultsInfo');
    const clearFiltersBtn = document.getElementById('clearFiltersBtn');

    let currentPage = 0;
    let filteredCards = [...cards];
    let searchActive = false;
    let cardsPerPage = 4;

    function getCardsPerPage() {
        if (window.innerWidth < 700) return 2;
        if (window.innerWidth < 1024) return 3;
        return 4;
    }

    function render() {
        const total = filteredCards.length;
        const perPage = getCardsPerPage();
        cardsPerPage = perPage;

        cards.forEach(c => c.style.display = 'none');

        const start = currentPage * perPage;
        const end = Math.min(start + perPage, total);

        for (let i = start; i < end; i++) {
            if (filteredCards[i]) {
                filteredCards[i].style.display = 'block';
            }
        }

        if (total === 0 && searchActive) {
            if (noResultsMsg) noResultsMsg.style.display = 'block';
            if (grid) grid.style.display = 'none';
            if (poemsHeading) poemsHeading.textContent = 'No Results';
        } else {
            if (noResultsMsg) noResultsMsg.style.display = 'none';
            if (grid) grid.style.display = 'grid';
            if (poemsHeading) {
                if (searchActive) {
                    poemsHeading.textContent = `Results (${total})`;
                } else {
                    poemsHeading.textContent = 'Recent Poems';
                }
            }
        }

        if (resultsInfo) {
            if (searchActive && total > 0) {
                resultsInfo.textContent = `Showing ${start + 1}–${end} of ${total} poems`;
            } else if (searchActive && total === 0) {
                resultsInfo.textContent = 'No poems match your search';
            } else {
                resultsInfo.textContent = '';
            }
        }
    }

    function applyFilters() {
        const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
        const checkedSubjects = [];
        const checkedEmotions = [];
        const checkedAudiences = [];

        document.querySelectorAll('.filter-group input[type="checkbox"]:checked').forEach(cb => {
            const value = cb.value.toLowerCase();
            const group = cb.closest('.filter-group');
            if (group) {
                const label = group.querySelector('h4');
                if (label) {
                    const category = label.textContent.toLowerCase();
                    if (category === 'subjects') checkedSubjects.push(value);
                    else if (category === 'emotions') checkedEmotions.push(value);
                    else if (category === 'audiences') checkedAudiences.push(value);
                }
            }
        });

        if (query === '' && checkedSubjects.length === 0 && checkedEmotions.length === 0 && checkedAudiences.length === 0) {
            searchActive = false;
            filteredCards = [...cards];
            currentPage = 0;
            render();
            return;
        }

        searchActive = true;
        filteredCards = cards.filter(card => {
            const title = (card.getAttribute('data-title') || '').toLowerCase();
            const author = (card.getAttribute('data-author') || '').toLowerCase();
            const excerpt = (card.getAttribute('data-excerpt') || '').toLowerCase();
            const subject = (card.getAttribute('data-subject') || '').toLowerCase();
            const emotion = (card.getAttribute('data-emotion') || '').toLowerCase();
            const audience = (card.getAttribute('data-audience') || '').toLowerCase();
            const fullText = title + ' ' + author + ' ' + excerpt;

            let matchesSearch = true;
            if (query) {
                matchesSearch = fullText.includes(query);
            }

            let matchesSubject = true;
            if (checkedSubjects.length > 0) {
                matchesSubject = checkedSubjects.some(f => subject.includes(f));
            }

            let matchesEmotion = true;
            if (checkedEmotions.length > 0) {
                matchesEmotion = checkedEmotions.some(f => emotion.includes(f));
            }

            let matchesAudience = true;
            if (checkedAudiences.length > 0) {
                matchesAudience = checkedAudiences.some(f => audience.includes(f));
            }

            return matchesSearch && matchesSubject && matchesEmotion && matchesAudience;
        });

        currentPage = 0;
        render();
    }

    function performSearch() {
        applyFilters();
    }

    function clearSearch() {
        if (searchInput) searchInput.value = '';
        document.querySelectorAll('.filter-group input[type="checkbox"]').forEach(cb => {
            cb.checked = false;
        });
        searchActive = false;
        filteredCards = [...cards];
        currentPage = 0;
        render();
        if (resultsInfo) resultsInfo.textContent = '';
    }

    function nextPage() {
        const totalPages = Math.ceil(filteredCards.length / cardsPerPage);
        if (totalPages === 0) return;
        currentPage = (currentPage + 1) % totalPages;
        render();
    }

    function prevPage() {
        const totalPages = Math.ceil(filteredCards.length / cardsPerPage);
        if (totalPages === 0) return;
        currentPage = (currentPage - 1 + totalPages) % totalPages;
        render();
    }

    if (searchBtn) searchBtn.addEventListener('click', performSearch);
    if (searchInput) {
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                performSearch();
            }
        });
    }
    if (clearSearchBtn) clearSearchBtn.addEventListener('click', clearSearch);
    if (clearFiltersBtn) clearFiltersBtn.addEventListener('click', clearSearch);
    if (nextBtn) nextBtn.addEventListener('click', nextPage);
    if (prevBtn) prevBtn.addEventListener('click', prevPage);

    document.querySelectorAll('.filter-group input[type="checkbox"]').forEach(cb => {
        cb.addEventListener('change', performSearch);
    });

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(render, 200);
    });

    if (searchInput) searchInput.value = '';
    filteredCards = [...cards];
    searchActive = false;
    currentPage = 0;
    render();

    console.log('Poetry page initialized with', cards.length, 'poems');
})();