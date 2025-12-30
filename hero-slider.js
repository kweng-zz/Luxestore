class HeroSlider {
    constructor() {
        this.slides = document.querySelectorAll('.hero-slide');
        this.dots = document.querySelectorAll('.slide-dot');
        this.prevBtn = document.querySelector('.slide-prev');
        this.nextBtn = document.querySelector('.slide-next');
        this.currentSlide = 0;
        this.totalSlides = this.slides.length;
        this.autoSlideInterval = null;
        this.autoSlideDuration = 10000;

        this.init();
    } 

    init() {
        // Only initialize if slides exist
        if (this.totalSlides === 0) {
            console.warn('HeroSlider: No slides found. Make sure .hero-slide elements exist in the DOM.');
            return;
        }
        this.setActiveSlide(this.currentSlide);
        this.startAutoSlide();

        if (this.prevBtn) this.prevBtn.addEventListener('click', () => this.prevSlide());
        if (this.nextBtn) this.nextBtn.addEventListener('click', () => this.nextSlide());

        this.dots.forEach(dot => {
            dot.addEventListener('click', (e) => {
                const slideIndex = parseInt(e.target.dataset.slide);
                this.goToSlide(slideIndex);
            });
        });

        const heroContainer = document.querySelector('.hero-container');
        if (heroContainer) {
            heroContainer.addEventListener('mouseenter', () => this.pauseAutoSlide());
            heroContainer.addEventListener('mouseleave', () => this.startAutoSlide());
        }

        document.querySelectorAll('.shop-now-btn').forEach(button => {
            button.addEventListener('click', () => this.handleShopNow());
        });
    }

    setActiveSlide(index) {
        this.slides.forEach(slide => {
            slide.classList.remove('active', 'exit');
        });

        this.dots.forEach(dot => dot.classList.remove('active'));
        
        // Add exit animation to previous slide
        if (this.slides[this.currentSlide]) {
            this.slides[this.currentSlide].classList.add('exit');
        }
        
        // Set new current slide
        this.currentSlide = index;
        
        // Add active class to new slide and dot
        this.slides[this.currentSlide].classList.add('active');
        this.dots[this.currentSlide].classList.add('active');
    }
    
    nextSlide() {
        const nextIndex = (this.currentSlide + 1) % this.totalSlides;
        this.goToSlide(nextIndex);
    }
    
    prevSlide() {
        const prevIndex = (this.currentSlide - 1 + this.totalSlides) % this.totalSlides;
        this.goToSlide(prevIndex);
    }
    
    goToSlide(index) {
        this.setActiveSlide(index);
        this.resetAutoSlide();
    }
    
    startAutoSlide() {
        // Clear existing interval
        if (this.autoSlideInterval) {
            clearInterval(this.autoSlideInterval);
        }
        
        // Start new interval
        this.autoSlideInterval = setInterval(() => {
            this.nextSlide();
        }, this.autoSlideDuration);
    }
    
    pauseAutoSlide() {
        if (this.autoSlideInterval) {
            clearInterval(this.autoSlideInterval);
            this.autoSlideInterval = null;
        }
    }
    
    resetAutoSlide() {
        this.pauseAutoSlide();
        this.startAutoSlide();
    }
    
    handleShopNow() {
        // Scroll to products section
        const productsSection = document.getElementById('products');
        if (productsSection) {
            productsSection.scrollIntoView({ 
                behavior: 'smooth' 
            });
        }
        
        // Optional: Filter products based on current slide
        const season = this.getCurrentSeason();
        this.filterBySeason(season);
    }
    
    getCurrentSeason() {
        // Determine season based on current slide
        switch(this.currentSlide) {
            case 0: return 'summer';
            case 1: return 'winter';
            case 2: return 'spring';
            default: return 'all';
        }
    }
    
    filterBySeason(season) {
        // This function would filter your products by season
        console.log(`Filtering by season: ${season}`);
        
        // Example: If you have filter buttons
        const filterBtn = document.querySelector(`[data-category="${season}"]`);
        if (filterBtn) {
            filterBtn.click();
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Only initialize HeroSlider if hero slides exist on the page
    const heroSlides = document.querySelectorAll('.hero-slide');
    if (heroSlides.length > 0) {
        const heroSlider = new HeroSlider();
        
        // Optional: Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                heroSlider.prevSlide();
            } else if (e.key === 'ArrowRight') {
                heroSlider.nextSlide();
            }
        });
    }
    
    // Mobile Menu Toggle
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('MobileMenu');
    
    if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }
});

    