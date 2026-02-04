/**
 * Image Gallery - JavaScript
 * Features: Lightbox, Navigation, Filters, Keyboard Support
 */

// ===== DOM Elements =====
const gallery = document.getElementById('gallery');
const galleryItems = document.querySelectorAll('.gallery-item');
const filterBtns = document.querySelectorAll('.filter-btn');
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightbox-image');
const lightboxTitle = document.getElementById('lightbox-title');
const lightboxCategory = document.getElementById('lightbox-category');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxPrev = document.getElementById('lightbox-prev');
const lightboxNext = document.getElementById('lightbox-next');
const currentIndexEl = document.getElementById('current-index');
const totalImagesEl = document.getElementById('total-images');

// ===== State Variables =====
let currentIndex = 0;
let visibleImages = [];
let currentFilter = 'all';

// ===== Initialize Gallery =====
function initGallery() {
    updateVisibleImages();
    attachEventListeners();
    updateTotalCount();
}

// ===== Update Visible Images Array =====
function updateVisibleImages() {
    visibleImages = [];
    galleryItems.forEach((item, index) => {
        if (!item.classList.contains('hidden')) {
            visibleImages.push({
                element: item,
                index: index,
                src: item.querySelector('img').src.replace('w=600', 'w=1200'),
                title: item.querySelector('.overlay-content h3').textContent,
                category: item.querySelector('.overlay-content p').textContent
            });
        }
    });
}

// ===== Attach Event Listeners =====
function attachEventListeners() {
    // Filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => handleFilter(btn));
    });

    // Gallery items - click to open lightbox
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => openLightbox(index));
        
        // View button click
        const viewBtn = item.querySelector('.view-btn');
        if (viewBtn) {
            viewBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openLightbox(index);
            });
        }
    });

    // Lightbox controls
    lightboxClose.addEventListener('click', closeLightbox);
    lightboxPrev.addEventListener('click', showPrevImage);
    lightboxNext.addEventListener('click', showNextImage);

    // Close lightbox on background click
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Keyboard navigation
    document.addEventListener('keydown', handleKeyboard);

    // Touch/Swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe left - next image
                showNextImage();
            } else {
                // Swipe right - previous image
                showPrevImage();
            }
        }
    }
}

// ===== Filter Functionality =====
function handleFilter(btn) {
    const filter = btn.dataset.filter;
    currentFilter = filter;

    // Update active button
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // Filter gallery items with animation
    galleryItems.forEach(item => {
        const category = item.dataset.category;
        
        if (filter === 'all' || category === filter) {
            item.classList.remove('hidden');
            item.classList.add('show');
        } else {
            item.classList.add('hidden');
            item.classList.remove('show');
        }
    });

    // Update visible images array
    updateVisibleImages();
    updateTotalCount();
}

// ===== Lightbox Functions =====
function openLightbox(index) {
    // Find the image in visible images
    const visibleIndex = visibleImages.findIndex(img => img.index === index);
    
    if (visibleIndex === -1) return;
    
    currentIndex = visibleIndex;
    updateLightboxImage();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
}

function updateLightboxImage() {
    if (visibleImages.length === 0) return;

    const imageData = visibleImages[currentIndex];
    
    // Add loading state
    lightboxImage.style.opacity = '0';
    
    // Preload image
    const img = new Image();
    img.onload = () => {
        lightboxImage.src = imageData.src;
        lightboxImage.alt = imageData.title;
        lightboxTitle.textContent = imageData.title;
        lightboxCategory.textContent = imageData.category;
        
        // Fade in
        setTimeout(() => {
            lightboxImage.style.opacity = '1';
        }, 50);
    };
    img.src = imageData.src;

    // Update counter
    currentIndexEl.textContent = currentIndex + 1;
    
    // Update navigation buttons
    updateNavButtons();
}

function updateNavButtons() {
    lightboxPrev.disabled = currentIndex === 0;
    lightboxNext.disabled = currentIndex === visibleImages.length - 1;
}

function showPrevImage() {
    if (currentIndex > 0) {
        currentIndex--;
        updateLightboxImage();
    }
}

function showNextImage() {
    if (currentIndex < visibleImages.length - 1) {
        currentIndex++;
        updateLightboxImage();
    }
}

function updateTotalCount() {
    totalImagesEl.textContent = visibleImages.length;
}

// ===== Keyboard Navigation =====
function handleKeyboard(e) {
    if (!lightbox.classList.contains('active')) return;

    switch (e.key) {
        case 'ArrowLeft':
            e.preventDefault();
            showPrevImage();
            break;
        case 'ArrowRight':
            e.preventDefault();
            showNextImage();
            break;
        case 'Escape':
            e.preventDefault();
            closeLightbox();
            break;
        case 'Home':
            e.preventDefault();
            currentIndex = 0;
            updateLightboxImage();
            break;
        case 'End':
            e.preventDefault();
            currentIndex = visibleImages.length - 1;
            updateLightboxImage();
            break;
    }
}

// ===== Lazy Loading for Images =====
function setupLazyLoading() {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }
                observer.unobserve(img);
            }
        });
    }, {
        rootMargin: '50px 0px',
        threshold: 0.1
    });

    document.querySelectorAll('.gallery-item img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// ===== Image Loading Animation =====
function setupImageLoadAnimation() {
    galleryItems.forEach(item => {
        const img = item.querySelector('img');
        
        img.addEventListener('load', () => {
            item.classList.add('loaded');
        });

        // If image is already cached
        if (img.complete) {
            item.classList.add('loaded');
        }
    });
}

// ===== Smooth Scroll to Gallery =====
function scrollToGallery() {
    gallery.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ===== Preload Adjacent Images =====
function preloadAdjacentImages() {
    const preloadIndexes = [currentIndex - 1, currentIndex + 1];
    
    preloadIndexes.forEach(index => {
        if (index >= 0 && index < visibleImages.length) {
            const img = new Image();
            img.src = visibleImages[index].src;
        }
    });
}

// ===== Add Transition Effect for Image Change =====
lightboxImage.style.transition = 'opacity 0.3s ease';

// ===== Initialize on DOM Ready =====
document.addEventListener('DOMContentLoaded', () => {
    initGallery();
    setupImageLoadAnimation();
    
    // Add staggered animation to gallery items
    galleryItems.forEach((item, index) => {
        item.style.animationDelay = `${index * 0.1}s`;
    });
});

// ===== Handle Window Resize =====
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        // Recalculate any size-dependent values if needed
    }, 250);
});

// ===== Console Welcome Message =====
console.log('%c🖼️ Image Gallery Loaded!', 'color: #6366f1; font-size: 16px; font-weight: bold;');
console.log('%cKeyboard shortcuts:', 'color: #94a3b8; font-size: 12px;');
console.log('%c  ← → : Navigate images', 'color: #94a3b8; font-size: 12px;');
console.log('%c  Esc : Close lightbox', 'color: #94a3b8; font-size: 12px;');
console.log('%c  Home/End : First/Last image', 'color: #94a3b8; font-size: 12px;');
