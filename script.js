document.addEventListener('DOMContentLoaded', () => {

    const CONFIG = window.INVITATION_CONFIG || {};
    const scriptURL = (CONFIG.rsvpScriptUrl || '').trim();
    const WEDDING_DATE = new Date('2026-12-25T08:00:00+07:00').getTime();
    const LOCAL_WISHES_KEY = 'arya-titin-wishes';

    // Gallery filenames: mobile -> assets/images/, HD -> assets/images_hd/
    const galleryFiles = [
        'cover-1.webp',
        'gallery-1.webp',
        'gallery-2.webp',
        'cover-2.webp',
        'gallery-3.webp',
        'gallery-4.webp',
        'cover-3.webp',
        'bride.webp',
        'groom.webp'
    ];

    // Titik fokus crop (object-position) supaya wajah tidak terpotong di tile & carousel
    const galleryFocal = {
        'cover-1.webp': '50% 34%',
        'gallery-1.webp': '50% 28%',
        'gallery-2.webp': '50% 28%',
        'cover-2.webp': '50% 40%',
        'gallery-3.webp': '50% 42%',
        'gallery-4.webp': '50% 36%',
        'cover-3.webp': '50% 34%',
        'bride.webp': '50% 30%',
        'groom.webp': '50% 20%'
    };

    const body = document.body;
    const cover = document.getElementById('cover');
    const mainContent = document.getElementById('main-content');
    const btnOpen = document.getElementById('btn-open');
    const bgMusic = document.getElementById('bg-music');
    const musicControl = document.getElementById('music-control');
    const musicIcon = musicControl ? musicControl.querySelector('i') : null;

    let isPlaying = false;
    let coverIntervalId = null;

    // --- 1. Open Invitation & Audio ---
    btnOpen.addEventListener('click', () => {
        if (coverIntervalId) clearInterval(coverIntervalId);
        cover.classList.add('slide-up');

        setTimeout(() => {
            mainContent.classList.remove('hidden');
            body.classList.remove('locked');
            cover.style.display = 'none';
            createPetals();
        }, 800);

        if (bgMusic) {
            bgMusic.play().then(() => {
                isPlaying = true;
                if (musicIcon) musicIcon.classList.add('fa-spin');
            }).catch(() => {
                isPlaying = false;
            });
        }
    });

    if (musicControl) {
        musicControl.addEventListener('click', () => {
            if (!bgMusic) return;
            if (isPlaying) {
                bgMusic.pause();
                if (musicIcon) musicIcon.classList.remove('fa-spin');
            } else {
                bgMusic.play().then(() => {
                    if (musicIcon) musicIcon.classList.add('fa-spin');
                }).catch(() => { });
            }
            isPlaying = !isPlaying;
        });
    }

    // --- 2. Cover & Hero Slideshows ---
    const initCoverSlideshow = () => {
        const slides = document.querySelectorAll('.cover-slideshow .cover-slide');
        if (slides.length <= 1) return;
        let current = 0;
        coverIntervalId = setInterval(() => {
            slides[current].classList.remove('active');
            current = (current + 1) % slides.length;
            slides[current].classList.add('active');
        }, 3000);
    };
    initCoverSlideshow();

    const initHeroSlideshow = () => {
        const slides = document.querySelectorAll('.hero-slideshow .slide');
        if (slides.length <= 1) return;
        let current = 0;
        setInterval(() => {
            slides[current].classList.remove('active');
            current = (current + 1) % slides.length;
            slides[current].classList.add('active');
        }, 3500);
    };
    initHeroSlideshow();

    // --- 3. Countdown ---
    const updateCountdown = () => {
        const distance = WEDDING_DATE - Date.now();
        const countdownEl = document.getElementById('countdown');
        if (!countdownEl) return;

        if (distance < 0) {
            countdownEl.innerHTML = '<h3>Acara Sedang Berlangsung / Telah Selesai</h3>';
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        document.getElementById('days').innerText = String(days).padStart(2, '0');
        document.getElementById('hours').innerText = String(hours).padStart(2, '0');
        document.getElementById('minutes').innerText = String(minutes).padStart(2, '0');
        document.getElementById('seconds').innerText = String(seconds).padStart(2, '0');
    };
    updateCountdown();
    setInterval(updateCountdown, 1000);

    // --- 4. Scroll Reveal ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll('.fade-up, .fade-right, .fade-left').forEach((el) => observer.observe(el));

    // --- 5. Guest name personalization (?to=) ---
    const guestNameEl = document.querySelector('.guest-name');
    const guestParam = new URLSearchParams(window.location.search).get('to');
    const coverGunungan = document.getElementById('cover-gunungan');
    const guestBlock = document.getElementById('guest-block');
    const apology = document.querySelector('.apology');

    if (guestParam) {
        if (guestBlock) guestBlock.hidden = false;
        if (guestNameEl) guestNameEl.hidden = false;
        if (apology) apology.hidden = false;
        if (coverGunungan) coverGunungan.hidden = true;

        if (guestNameEl) {
            const defaultGuestName = 'Tamu Undangan';
            if (!scriptURL) {
                guestNameEl.textContent = guestParam;
            } else {
                guestNameEl.textContent = 'Memuat...';
                guestNameEl.classList.add('loading');
                fetch(`${scriptURL}?action=guest&to=${encodeURIComponent(guestParam)}`)
                    .then((r) => r.json())
                    .then((data) => {
                        guestNameEl.textContent = data.result === 'success' ? data.name : defaultGuestName;
                    })
                    .catch(() => {
                        guestNameEl.textContent = defaultGuestName;
                    })
                    .finally(() => {
                        guestNameEl.classList.remove('loading');
                    });
            }
        }
    } else if (coverGunungan) {
        coverGunungan.hidden = false;
    }

    // --- 6. RSVP & Guestbook ---
    const rsvpForm = document.getElementById('rsvp-form');
    const wishesLoader = document.getElementById('wishes-loader');
    const wishesList = document.getElementById('wishes-list');
    const wishesEmpty = document.getElementById('wishes-empty');

    const parseDateString = (str) => {
        if (!str) return null;
        const nativeDate = new Date(str);
        if (!isNaN(nativeDate.getTime())) return nativeDate;

        try {
            const parts = String(str).split(' ');
            if (parts.length >= 2) {
                const dateParts = parts[0].split('/');
                const timeParts = parts[1].split(':');
                if (dateParts.length === 3 && timeParts.length >= 2) {
                    return new Date(
                        parseInt(dateParts[2], 10),
                        parseInt(dateParts[1], 10) - 1,
                        parseInt(dateParts[0], 10),
                        parseInt(timeParts[0], 10),
                        parseInt(timeParts[1], 10)
                    );
                }
            }
        } catch (e) {
            console.error('Gagal membaca format tanggal:', e);
        }
        return null;
    };

    const formatTimeAgo = (dateStr) => {
        const date = parseDateString(dateStr);
        if (!date) return dateStr || '';

        const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
        const diffMin = Math.floor(diffSec / 60);
        const diffHr = Math.floor(diffMin / 60);
        const diffDay = Math.floor(diffHr / 24);

        if (diffSec < 60) return 'Baru saja';
        if (diffMin < 60) return `${diffMin} menit yang lalu`;
        if (diffHr < 24) return `${diffHr} jam yang lalu`;
        if (diffDay === 1) return 'Kemarin';
        if (diffDay < 7) return `${diffDay} hari yang lalu`;

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        const hh = String(date.getHours()).padStart(2, '0');
        const mm = String(date.getMinutes()).padStart(2, '0');
        return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()} ${hh}:${mm}`;
    };

    const showToast = (message, type = 'success') => {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = 'toast-item';

        const icon = document.createElement('i');
        icon.className = `toast-icon ${type} fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`;

        const text = document.createElement('span');
        text.className = 'toast-text';
        text.innerText = message;

        toast.appendChild(icon);
        toast.appendChild(text);
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.4s ease forwards';
            setTimeout(() => {
                toast.remove();
                if (container.children.length === 0) container.remove();
            }, 400);
        }, 3000);
    };

    const readLocalWishes = () => {
        try {
            return JSON.parse(localStorage.getItem(LOCAL_WISHES_KEY)) || [];
        } catch (e) {
            return [];
        }
    };

    const writeLocalWishes = (list) => {
        try {
            localStorage.setItem(LOCAL_WISHES_KEY, JSON.stringify(list));
        } catch (e) {
            console.error('Gagal menyimpan ucapan lokal:', e);
        }
    };

    const renderWishes = (wishes) => {
        if (!wishesList) return;
        wishesLoader.classList.add('hidden');

        const valid = wishes.filter((w) => w && w.name && w.message);
        if (valid.length === 0) {
            wishesList.classList.add('hidden');
            wishesEmpty.classList.remove('hidden');
            return;
        }

        wishesEmpty.classList.add('hidden');
        wishesList.innerHTML = '';

        valid.forEach((wish) => {
            const item = document.createElement('div');
            item.className = 'wish-item';

            const avatar = document.createElement('div');
            avatar.className = 'wish-avatar';
            avatar.innerText = wish.name.trim().charAt(0).toUpperCase();

            const wrap = document.createElement('div');
            wrap.className = 'wish-content-wrap';

            const header = document.createElement('div');
            header.className = 'wish-header';

            const nameWrap = document.createElement('div');
            nameWrap.className = 'wish-name-wrap';

            const nameEl = document.createElement('span');
            nameEl.className = 'wish-name';
            nameEl.innerText = wish.name;

            const isHadir = wish.attendance === 'hadir';
            const badge = document.createElement('span');
            badge.className = `wish-badge ${isHadir ? 'hadir' : 'tidak'}`;
            badge.innerText = isHadir ? 'Hadir' : 'Tidak Hadir';

            nameWrap.appendChild(nameEl);
            nameWrap.appendChild(badge);

            const timeEl = document.createElement('span');
            timeEl.className = 'wish-time';
            timeEl.innerHTML = `<i class="far fa-clock"></i> ${formatTimeAgo(wish.timestamp)}`;

            header.appendChild(nameWrap);
            header.appendChild(timeEl);

            const messageEl = document.createElement('p');
            messageEl.className = 'wish-message';
            messageEl.innerText = wish.message;

            wrap.appendChild(header);
            wrap.appendChild(messageEl);
            item.appendChild(avatar);
            item.appendChild(wrap);
            wishesList.appendChild(item);
        });

        wishesList.classList.remove('hidden');
    };

    const loadWishes = () => {
        if (!wishesList) return;

        wishesLoader.classList.remove('hidden');
        wishesList.classList.add('hidden');
        wishesEmpty.classList.add('hidden');

        if (!scriptURL) {
            renderWishes(readLocalWishes());
            return;
        }

        fetch(scriptURL)
            .then((response) => {
                if (!response.ok) throw new Error('Network response was not ok');
                return response.json();
            })
            .then(renderWishes)
            .catch((err) => {
                console.error('Error fetching wishes:', err);
                wishesLoader.classList.add('hidden');
                wishesEmpty.innerText = 'Gagal memuat ucapan tamu. Silakan coba beberapa saat lagi.';
                wishesEmpty.classList.remove('hidden');
            });
    };

    loadWishes();

    if (rsvpForm) {
        rsvpForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = rsvpForm.querySelector('button');
            const originalText = btn.innerText;

            const name = document.getElementById('name').value.trim();
            const attendance = document.getElementById('attendance').value;
            const message = document.getElementById('message').value.trim();

            btn.innerText = 'Mengirim...';
            btn.disabled = true;

            const done = (ok, errorMessage) => {
                btn.innerText = originalText;
                btn.disabled = false;
                if (ok) {
                    showToast('Terima kasih! Ucapan dan konfirmasi Anda telah terkirim.', 'success');
                    rsvpForm.reset();
                    loadWishes();
                } else {
                    showToast('Gagal mengirim ucapan: ' + (errorMessage || 'Terjadi kesalahan.'), 'error');
                }
            };

            if (!scriptURL) {
                const list = readLocalWishes();
                list.unshift({
                    name,
                    attendance,
                    message,
                    timestamp: new Date().toISOString()
                });
                writeLocalWishes(list);
                done(true);
                return;
            }

            const params = new URLSearchParams();
            params.append('name', name);
            params.append('attendance', attendance);
            params.append('message', message);

            fetch(scriptURL, {
                method: 'POST',
                body: params,
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            })
                .then((response) => {
                    if (!response.ok) throw new Error('Network response was not ok');
                    return response.json();
                })
                .then((data) => {
                    if (data.result === 'success') done(true);
                    else done(false, data.error);
                })
                .catch((error) => {
                    console.error('Error submitting RSVP:', error);
                    done(false, 'Terjadi kesalahan koneksi.');
                });
        });
    }

    // --- 7. Floating Petals ---
    const createPetals = () => {
        const hero = document.getElementById('hero');
        if (!hero || hero.querySelector('.bg-leaves-container')) return;

        const container = document.createElement('div');
        container.className = 'bg-leaves-container';
        hero.appendChild(container);

        for (let i = 0; i < 18; i++) {
            const petal = document.createElement('span');
            petal.className = 'leaf-petal';
            petal.style.left = `${Math.random() * 100}%`;
            const size = Math.random() * 10 + 10;
            petal.style.width = `${size}px`;
            petal.style.height = `${size}px`;
            petal.style.animationDelay = `${Math.random() * 10}s`;
            petal.style.animationDuration = `${Math.random() * 10 + 10}s`;

            const r = Math.random();
            if (r > 0.65) petal.style.borderRadius = '50% 0 50% 50%';
            else if (r > 0.35) petal.style.borderRadius = '0 50% 50% 50%';
            else petal.style.borderRadius = '50% 50% 0 50%';

            container.appendChild(petal);
        }
    };

    // --- 8. Copy Account Number ---
    document.querySelectorAll('.btn-copy').forEach((button) => {
        button.addEventListener('click', () => {
            const targetEl = document.getElementById(button.getAttribute('data-target'));
            if (!targetEl) return;

            navigator.clipboard.writeText(targetEl.innerText.trim()).then(() => {
                const originalContent = button.innerHTML;
                button.innerHTML = '<i class="fas fa-check"></i> Tersalin!';
                button.classList.add('copied');

                setTimeout(() => {
                    button.innerHTML = originalContent;
                    button.classList.remove('copied');
                }, 2000);
            }).catch((err) => {
                console.error('Gagal menyalin teks:', err);
            });
        });
    });

    // --- 9. Gallery: Carousel + Masonry ---
    let carouselInterval = null;
    let carouselIndex = 0;

    const updateCarouselPosition = () => {
        const track = document.getElementById('carousel-track');
        if (!track) return;
        track.style.transform = `translateX(-${carouselIndex * 100}%)`;

        document.querySelectorAll('.carousel-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === carouselIndex);
        });
    };

    const goToSlide = (index) => {
        const total = galleryFiles.length;
        if (total === 0) return;
        carouselIndex = ((index % total) + total) % total;
        updateCarouselPosition();
        resetCarouselAutoSlide();
    };

    const startCarouselAutoSlide = () => {
        stopCarouselAutoSlide();
        if (galleryFiles.length <= 1) return;
        carouselInterval = setInterval(() => goToSlide(carouselIndex + 1), 2500);
    };

    const stopCarouselAutoSlide = () => {
        if (carouselInterval) {
            clearInterval(carouselInterval);
            carouselInterval = null;
        }
    };

    const resetCarouselAutoSlide = () => {
        stopCarouselAutoSlide();
        startCarouselAutoSlide();
    };

    const renderGallery = () => {
        const track = document.getElementById('carousel-track');
        const dots = document.getElementById('carousel-dots');
        const masonry = document.getElementById('gallery-masonry');
        if (!track || !masonry) return;

        track.innerHTML = '';
        if (dots) dots.innerHTML = '';
        masonry.innerHTML = '';

        galleryFiles.forEach((filename, idx) => {
            const focal = galleryFocal[filename] || '50% 50%';

            const slide = document.createElement('div');
            slide.className = 'carousel-slide';

            const slidePicture = document.createElement('picture');
            const slideSource = document.createElement('source');
            slideSource.media = '(min-width: 768px)';
            slideSource.srcset = `assets/images_hd/${filename}`;

            const slideImg = document.createElement('img');
            slideImg.src = `assets/images/${filename}`;
            slideImg.alt = `Foto galeri ${idx + 1}`;
            slideImg.loading = idx === 0 ? 'eager' : 'lazy';
            slideImg.style.objectPosition = focal;

            slidePicture.appendChild(slideSource);
            slidePicture.appendChild(slideImg);
            slide.appendChild(slidePicture);
            track.appendChild(slide);

            if (dots) {
                const dot = document.createElement('button');
                dot.className = 'carousel-dot';
                dot.setAttribute('aria-label', `Slide ${idx + 1}`);
                dot.addEventListener('click', () => goToSlide(idx));
                dots.appendChild(dot);
            }

            const item = document.createElement('div');
            item.className = `gallery-item fade-up mosaic-tile-${idx + 1}`;

            const itemPicture = document.createElement('picture');
            const itemSource = document.createElement('source');
            itemSource.media = '(min-width: 768px)';
            itemSource.srcset = `assets/images_hd/${filename}`;

            const itemImg = document.createElement('img');
            itemImg.src = `assets/images/${filename}`;
            itemImg.alt = `Foto galeri ${idx + 1}`;
            itemImg.loading = 'lazy';
            itemImg.style.objectPosition = focal;

            itemPicture.appendChild(itemSource);
            itemPicture.appendChild(itemImg);
            item.appendChild(itemPicture);
            masonry.appendChild(item);
        });

        carouselIndex = 0;
        updateCarouselPosition();
        startCarouselAutoSlide();

        document.querySelectorAll('#gallery-masonry .gallery-item').forEach((el) => observer.observe(el));
    };

    renderGallery();

    const carousel = document.getElementById('gallery-carousel');
    if (carousel) {
        carousel.addEventListener('mouseenter', stopCarouselAutoSlide);
        carousel.addEventListener('mouseleave', startCarouselAutoSlide);

        let startX = 0;
        let dragging = false;

        carousel.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            dragging = true;
            stopCarouselAutoSlide();
        }, { passive: true });

        carousel.addEventListener('touchend', (e) => {
            if (!dragging) return;
            dragging = false;
            const diff = startX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 50) diff > 0 ? goToSlide(carouselIndex + 1) : goToSlide(carouselIndex - 1);
            startCarouselAutoSlide();
        });

        carousel.addEventListener('mousedown', (e) => {
            startX = e.clientX;
            dragging = true;
            stopCarouselAutoSlide();
            e.preventDefault();
        });

        carousel.addEventListener('mouseup', (e) => {
            if (!dragging) return;
            dragging = false;
            const diff = startX - e.clientX;
            if (Math.abs(diff) > 50) diff > 0 ? goToSlide(carouselIndex + 1) : goToSlide(carouselIndex - 1);
            startCarouselAutoSlide();
        });

        carousel.addEventListener('mouseleave', () => { dragging = false; });
    }

    // --- 10. Lightbox ---
    const lightbox = document.getElementById('lightbox-modal');
    const lightboxSlider = document.getElementById('lightbox-slider');
    let galleryImages = [];
    let currentIndex = 0;

    const updateGalleryImages = () => {
        galleryImages = Array.from(document.querySelectorAll('.gallery-masonry .gallery-item img'));
    };

    const updateSliderPosition = (animate = true) => {
        lightboxSlider.style.transition = animate ? 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)' : 'none';
        lightboxSlider.style.transform = `translateX(-${currentIndex * 100}%)`;
    };

    const openLightbox = (index) => {
        updateGalleryImages();
        lightboxSlider.innerHTML = '';

        galleryImages.forEach((img) => {
            const slide = document.createElement('div');
            slide.className = 'lightbox-slide';

            const picture = document.createElement('picture');
            const source = document.createElement('source');
            source.media = '(min-width: 768px)';

            const filename = img.getAttribute('src').split('/').pop();
            source.srcset = `assets/images_hd/${filename}`;

            const bigImg = document.createElement('img');
            bigImg.src = `assets/images/${filename}`;
            bigImg.alt = img.alt;

            picture.appendChild(source);
            picture.appendChild(bigImg);
            slide.appendChild(picture);
            lightboxSlider.appendChild(slide);
        });

        currentIndex = index;
        updateSliderPosition(false);
        lightbox.classList.add('active');
        body.classList.add('locked');
        const nav = document.getElementById('bottom-nav');
        if (nav) nav.style.opacity = '0';

        if (window.history.state === null || !window.history.state.lightbox) {
            window.history.pushState({ lightbox: true }, '');
        }
    };

    const closeLightbox = (fromHistoryPop = false) => {
        lightbox.classList.remove('active');

        if (cover && !cover.classList.contains('slide-up')) {
            body.classList.add('locked');
        } else {
            body.classList.remove('locked');
        }

        const nav = document.getElementById('bottom-nav');
        if (nav) nav.style.opacity = '';

        if (!fromHistoryPop && window.history.state && window.history.state.lightbox) {
            window.history.back();
        }
    };

    window.addEventListener('popstate', () => {
        if (lightbox && lightbox.classList.contains('active')) closeLightbox(true);
    });

    const masonry = document.getElementById('gallery-masonry');
    if (masonry) {
        masonry.addEventListener('click', (e) => {
            const img = e.target.closest('.gallery-item img');
            if (!img) return;
            updateGalleryImages();
            const index = galleryImages.indexOf(img);
            if (index !== -1) openLightbox(index);
        });
    }

    let dragStartX = 0;
    let dragCurrentX = 0;
    let isDragging = false;
    let hasDragged = false;
    const dragThreshold = 50;

    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (hasDragged) {
                hasDragged = false;
                return;
            }
            if (e.target.tagName !== 'IMG') closeLightbox();
        });
    }

    const handleDragStart = (e) => {
        isDragging = true;
        hasDragged = false;
        dragStartX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
        dragCurrentX = dragStartX;
        if (lightboxSlider) lightboxSlider.style.transition = 'none';
    };

    const handleDragMove = (e) => {
        if (!isDragging) return;
        dragCurrentX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
        const diffX = dragCurrentX - dragStartX;
        if (Math.abs(diffX) > 10) hasDragged = true;
        const baseOffset = -currentIndex * window.innerWidth;
        lightboxSlider.style.transform = `translateX(${baseOffset + diffX}px)`;
    };

    const handleDragEnd = () => {
        if (!isDragging) return;
        isDragging = false;
        const diffX = dragCurrentX - dragStartX;

        if (Math.abs(diffX) > dragThreshold) {
            if (diffX > 0) currentIndex = Math.max(0, currentIndex - 1);
            else currentIndex = Math.min(galleryImages.length - 1, currentIndex + 1);
        }
        updateSliderPosition(true);
    };

    const sliderContainer = document.querySelector('.lightbox-slider-container');
    if (sliderContainer) {
        sliderContainer.addEventListener('touchstart', handleDragStart, { passive: true });
        sliderContainer.addEventListener('touchmove', handleDragMove, { passive: true });
        sliderContainer.addEventListener('touchend', handleDragEnd);
        sliderContainer.addEventListener('mousedown', handleDragStart);
        document.addEventListener('mousemove', handleDragMove);
        document.addEventListener('mouseup', handleDragEnd);
    }

    window.addEventListener('resize', () => {
        if (lightbox && lightbox.classList.contains('active')) updateSliderPosition(false);
    });

    document.addEventListener('keydown', (e) => {
        if (!lightbox || !lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowLeft') {
            currentIndex = Math.max(0, currentIndex - 1);
            updateSliderPosition(true);
        } else if (e.key === 'ArrowRight') {
            currentIndex = Math.min(galleryImages.length - 1, currentIndex + 1);
            updateSliderPosition(true);
        }
    });

    // --- 11. Bottom Navigation ---
    const bottomNav = document.getElementById('bottom-nav');
    const heroSection = document.getElementById('hero');

    const navSections = [
        { sectionId: 'hero', navId: 'nav-hero' },
        { sectionId: 'couple', navId: 'nav-couple' },
        { sectionId: 'story', navId: 'nav-story' },
        { sectionId: 'event', navId: 'nav-event' },
        { sectionId: 'gallery', navId: 'nav-gallery' },
        { sectionId: 'gift', navId: 'nav-gift' },
        { sectionId: 'rsvp', navId: 'nav-rsvp' }
    ];

    if (bottomNav && heroSection) {
        const heroObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                bottomNav.classList.toggle('visible', !entry.isIntersecting);
            });
        }, { threshold: 0.1 });

        const btnOpenNav = document.getElementById('btn-open');
        if (btnOpenNav) {
            btnOpenNav.addEventListener('click', () => {
                setTimeout(() => heroObserver.observe(heroSection), 900);
            });
        }

        const updateActiveNav = () => {
            let currentSection = 'hero';
            const scrollY = window.scrollY + window.innerHeight * 0.4;

            navSections.forEach(({ sectionId }) => {
                const section = document.getElementById(sectionId);
                if (section && section.offsetTop <= scrollY) currentSection = sectionId;
            });

            navSections.forEach(({ sectionId, navId }) => {
                const navItem = document.getElementById(navId);
                if (navItem) navItem.classList.toggle('active', sectionId === currentSection);
            });
        };

        window.addEventListener('scroll', updateActiveNav, { passive: true });

        navSections.forEach(({ navId, sectionId }) => {
            const navItem = document.getElementById(navId);
            if (!navItem) return;
            navItem.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.getElementById(sectionId);
                if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });
    }
});
