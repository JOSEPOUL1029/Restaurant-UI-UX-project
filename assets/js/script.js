/* ==========================================================================
   JayRestaurant — script.js
   Vanilla JavaScript only. No frameworks, no dependencies.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ------------------------------------------------------------------------
     0. Image fallback — if any real photo fails to load (bad connection,
        dead link, etc.), swap it for a styled placeholder instead of the
        browser's broken-image icon, so the site always looks intentional.
     ------------------------------------------------------------------------ */
  document.querySelectorAll('img').forEach((img) => {
    if (img.id === 'lightboxImg') return;
    img.addEventListener('error', function onImgError() {
      const fallbackUrl = this.getAttribute('data-fallback');
      // 1st failure: local file missing (e.g. download script not run yet) -> try the online copy
      if (fallbackUrl && this.src !== fallbackUrl) {
        this.src = fallbackUrl;
        return;
      }
      // 2nd failure: both local and online copies failed -> show a styled placeholder
      this.removeEventListener('error', onImgError);
      const label = this.alt || 'JayRestaurant';
      this.style.display = 'none';
      const placeholder = document.createElement('div');
      placeholder.className = this.className + ' img-fallback';
      placeholder.textContent = label;
      this.parentNode.insertBefore(placeholder, this);
    });
  });

  /* ------------------------------------------------------------------------
     1. Preloader
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => preloader && preloader.classList.add('loaded'), 400);
  });
  // Fallback in case 'load' already fired
  setTimeout(() => preloader && preloader.classList.add('loaded'), 2500);

  /* ------------------------------------------------------------------------
     2. Sticky Navbar (shrinks + gains background on scroll)
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById('navbar');
  const onScrollNav = () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled', 'bg-white/95', 'dm-surface', 'py-3');
      navbar.classList.remove('py-5');
    } else {
      navbar.classList.remove('scrolled', 'bg-white/95', 'dm-surface', 'py-3');
      navbar.classList.add('py-5');
    }
  };
  window.addEventListener('scroll', onScrollNav);
  onScrollNav();

  /* ------------------------------------------------------------------------
     3. Mobile Hamburger Menu
     ------------------------------------------------------------------------ */
  const hamburger = document.getElementById('hamburgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = mobileMenu ? mobileMenu.querySelectorAll('a') : [];

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('translate-x-0');
    mobileMenu.classList.toggle('translate-x-full');
    hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    document.body.classList.toggle('overflow-hidden', isOpen);
  });

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('translate-x-full');
      mobileMenu.classList.remove('translate-x-0');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('overflow-hidden');
    });
  });

  /* ------------------------------------------------------------------------
     4. Active Navigation Highlight on Scroll
     ------------------------------------------------------------------------ */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const activateNav = () => {
    let current = '';
    const scrollPos = window.scrollY + 140;

    sections.forEach(section => {
      if (scrollPos >= section.offsetTop && scrollPos < section.offsetTop + section.offsetHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.toggle('active-link', link.getAttribute('href') === `#${current}`);
    });
  };
  window.addEventListener('scroll', activateNav);
  activateNav();

  /* ------------------------------------------------------------------------
     5. Smooth Scroll (native CSS handles most; ensures offset for sticky nav)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId.length <= 1) return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const offset = 90;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ------------------------------------------------------------------------
     6. Scroll-to-Top Button
     ------------------------------------------------------------------------ */
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  window.addEventListener('scroll', () => {
    scrollTopBtn.classList.toggle('show', window.scrollY > 500);
  });
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ------------------------------------------------------------------------
     7. Dark Mode Toggle (persists for this session only)
     ------------------------------------------------------------------------ */
  const darkToggle = document.getElementById('darkModeToggle');
  const darkToggleMobile = document.getElementById('darkModeToggleMobile');
  const applyDarkIcon = (isDark) => {
    document.querySelectorAll('.dm-icon-sun').forEach(el => el.classList.toggle('hidden', !isDark));
    document.querySelectorAll('.dm-icon-moon').forEach(el => el.classList.toggle('hidden', isDark));
  };
  const toggleDark = () => {
    const isDark = document.documentElement.classList.toggle('dark');
    applyDarkIcon(isDark);
  };
  darkToggle && darkToggle.addEventListener('click', toggleDark);
  darkToggleMobile && darkToggleMobile.addEventListener('click', toggleDark);

  /* ------------------------------------------------------------------------
     8. Menu Filtering
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const menuCards = document.querySelectorAll('.menu-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      menuCards.forEach(card => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hide', !matches);
      });
    });
  });

  /* ------------------------------------------------------------------------
     9. Gallery Lightbox
     ------------------------------------------------------------------------ */
  const galleryItems = document.querySelectorAll('.gallery-item img');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let currentGalleryIndex = 0;
  const galleryArray = Array.from(galleryItems);

  const openLightbox = (index) => {
    currentGalleryIndex = index;
    const img = galleryArray[index];
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = img.alt;
    lightbox.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
    document.body.classList.add('overflow-hidden');
  };

  const closeLightbox = () => {
    lightbox.classList.add('opacity-0', 'pointer-events-none');
    document.body.classList.remove('overflow-hidden');
    setTimeout(() => lightbox.classList.add('hidden'), 300);
  };

  galleryArray.forEach((img, index) => {
    img.parentElement.addEventListener('click', () => openLightbox(index));
  });

  lightboxClose && lightboxClose.addEventListener('click', closeLightbox);
  lightbox && lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  lightboxPrev && lightboxPrev.addEventListener('click', () => {
    currentGalleryIndex = (currentGalleryIndex - 1 + galleryArray.length) % galleryArray.length;
    openLightbox(currentGalleryIndex);
  });
  lightboxNext && lightboxNext.addEventListener('click', () => {
    currentGalleryIndex = (currentGalleryIndex + 1) % galleryArray.length;
    openLightbox(currentGalleryIndex);
  });
  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') lightboxNext.click();
    if (e.key === 'ArrowLeft') lightboxPrev.click();
  });

  /* ------------------------------------------------------------------------
     10. Testimonial Auto-Sliding Carousel
     ------------------------------------------------------------------------ */
  const slides = document.querySelectorAll('.testimonial-slide');
  const dots = document.querySelectorAll('.testimonial-dot');
  let activeSlide = 0;
  let slideTimer;

  const showSlide = (index) => {
    slides.forEach((slide, i) => {
      const isActive = i === index;
      slide.classList.toggle('opacity-100', isActive);
      slide.classList.toggle('opacity-0', !isActive);
      slide.classList.toggle('pointer-events-none', !isActive);
      slide.classList.toggle('relative', isActive);
      slide.classList.toggle('absolute', !isActive);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('bg-[var(--gold)]', i === index);
      dot.classList.toggle('w-6', i === index);
      dot.classList.toggle('bg-gray-300', i !== index);
    });
    activeSlide = index;
  };

  const nextSlide = () => showSlide((activeSlide + 1) % slides.length);

  const startSlider = () => {
    clearInterval(slideTimer);
    slideTimer = setInterval(nextSlide, 5000);
  };

  if (slides.length) {
    showSlide(0);
    startSlider();
    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        showSlide(i);
        startSlider();
      });
    });
  }

  /* ------------------------------------------------------------------------
     11. Reservation Form Validation + Success Message
     ------------------------------------------------------------------------ */
  const reservationForm = document.getElementById('reservationForm');
  const formSuccess = document.getElementById('formSuccess');

  if (reservationForm) {
    reservationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      const fields = reservationForm.querySelectorAll('[required]');
      fields.forEach(field => {
        const errorEl = field.parentElement.querySelector('.field-error');
        const isEmpty = !field.value.trim();
        const isBadEmail = field.type === 'email' && field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
        const isBadPhone = field.type === 'tel' && field.value && !/^[\d\s()+-]{7,}$/.test(field.value);

        const hasError = isEmpty || isBadEmail || isBadPhone;
        field.classList.toggle('border-red-400', hasError);
        field.classList.toggle('border-gray-300', !hasError);
        if (errorEl) errorEl.classList.toggle('hidden', !hasError);
        if (hasError) valid = false;
      });

      if (!valid) return;

      // No backend — simulate a successful reservation.
      reservationForm.classList.add('hidden');
      formSuccess.classList.remove('hidden');
      formSuccess.classList.add('flex');

      setTimeout(() => {
        reservationForm.reset();
        formSuccess.classList.add('hidden');
        formSuccess.classList.remove('flex');
        reservationForm.classList.remove('hidden');
      }, 6000);
    });

    // Clear error state as user types
    reservationForm.querySelectorAll('input, textarea, select').forEach(field => {
      field.addEventListener('input', () => {
        field.classList.remove('border-red-400');
        field.classList.add('border-gray-300');
        const errorEl = field.parentElement.querySelector('.field-error');
        if (errorEl) errorEl.classList.add('hidden');
      });
    });
  }

  /* ------------------------------------------------------------------------
     12. Scroll Reveal Animations (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealEls.forEach(el => revealObserver.observe(el));

  /* ------------------------------------------------------------------------
     13. Set reservation form date min = today
     ------------------------------------------------------------------------ */
  const dateInput = document.getElementById('resDate');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  /* ------------------------------------------------------------------------
     14. Footer year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});
