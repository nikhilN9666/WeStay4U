/* ============================================
   WeStay4U — Vanilla JavaScript
   script.js
   ============================================ */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* ============================================
     1. STICKY HEADER & ACTIVE NAV LINKS
     ============================================ */
  const header = document.getElementById('header');
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Sticky header class toggler on scroll
  const handleHeaderScroll = () => {
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll(); // Run immediately in case page starts scrolled

  // Mobile navigation drawer toggle
  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('active');
      hamburgerBtn.classList.toggle('active', isOpen);
      hamburgerBtn.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : ''; // Prevent scroll when menu is open
    });

    // Close menu when navigation links are clicked
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        hamburgerBtn.classList.remove('active');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // Active navigation link highlighter based on scroll position
  // Filter sections to only include those that are actually represented in the navigation menu
  const sections = Array.from(navLinks)
    .map(link => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        return document.getElementById(href.substring(1));
      }
      return null;
    })
    .filter(Boolean);

  const handleNavHighlight = () => {
    let currentActiveId = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      if (window.scrollY >= sectionTop) {
        currentActiveId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === `#${currentActiveId}`) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  };
  window.addEventListener('scroll', handleNavHighlight, { passive: true });
  handleNavHighlight();


  /* ============================================
     2. HERO SEARCH & NEAR ME INTERACTION
     ============================================ */
  const heroSearchInput = document.getElementById('heroSearchInput');
  const heroNearMeBtn = document.getElementById('heroNearMeBtn');

  // Near me button simulation
  if (heroNearMeBtn) {
    heroNearMeBtn.addEventListener('click', () => {
      if (navigator.geolocation) {
        heroNearMeBtn.textContent = 'Locating...';
        navigator.geolocation.getCurrentPosition(
          (position) => {
            heroNearMeBtn.textContent = 'Near Me';
            if (heroSearchInput) {
              heroSearchInput.value = 'Stays near your current location';
              heroSearchInput.focus();
            }
          },
          (error) => {
            heroNearMeBtn.textContent = 'Near Me';
            if (heroSearchInput) {
              heroSearchInput.value = 'Stays in Koramangala, Bangalore';
              heroSearchInput.focus();
            }
          }
        );
      } else {
        if (heroSearchInput) {
          heroSearchInput.value = 'Stays in Koramangala, Bangalore';
          heroSearchInput.focus();
        }
      }
    });
  }


  /* ============================================
     3. SCROLL REVEAL (IntersectionObserver)
     ============================================ */
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Unobserve after animating once
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));


  /* ============================================
     4. TRUST METRICS COUNT-UP ANIMATION
     ============================================ */
  const metricsSection = document.getElementById('metrics');
  const metricNumbers = document.querySelectorAll('.metric-number');
  let animatedMetrics = false;

  const animateCounters = () => {
    metricNumbers.forEach(num => {
      const target = parseInt(num.dataset.target, 10);
      const suffix = target >= 1000 ? '+' : '';
      let currentVal = 0;
      
      // Calculate step increments based on target size
      const duration = 2000; // 2 seconds total animation
      const frameRate = 1000 / 60; // 60 frames per second
      const totalSteps = duration / frameRate;
      const increment = Math.ceil(target / totalSteps);

      const updateCounter = () => {
        currentVal += increment;
        if (currentVal >= target) {
          // Format target value with commas if large
          num.textContent = target >= 1000 
            ? (target / 1000) + 'K' + suffix 
            : target + suffix;
        } else {
          num.textContent = currentVal + suffix;
          requestAnimationFrame(updateCounter);
        }
      };
      
      updateCounter();
    });
  };

  if (metricsSection && metricNumbers.length > 0) {
    const metricsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !animatedMetrics) {
          animatedMetrics = true;
          animateCounters();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    metricsObserver.observe(metricsSection);
  }


  /* ============================================
     5. AREA DISCOVERY SLIDER (Drag & Button scroll)
     ============================================ */
  const slider = document.getElementById('propertySlider');
  const sliderTrack = document.getElementById('propertySliderTrack');
  const prevBtn = document.getElementById('slidePrevBtn');
  const nextBtn = document.getElementById('slideNextBtn');

  if (slider && sliderTrack) {
    const cardWidth = 290 + 28; // Card width (290) + gap (28)
    
    // Slide transition with buttons
    if (prevBtn && nextBtn) {
      prevBtn.addEventListener('click', () => {
        slider.scrollBy({ left: -cardWidth, behavior: 'smooth' });
      });

      nextBtn.addEventListener('click', () => {
        slider.scrollBy({ left: cardWidth, behavior: 'smooth' });
      });
    }

    // Touch and Drag scroll logic for premium desktop feeling
    let isDown = false;
    let startX;
    let scrollLeft;

    // Prevent default browser drag behaviors on child elements (like images)
    slider.addEventListener('dragstart', (e) => {
      e.preventDefault();
    });

    slider.addEventListener('mousedown', (e) => {
      isDown = true;
      slider.style.cursor = 'grabbing';
      startX = e.pageX - slider.offsetLeft;
      scrollLeft = slider.scrollLeft;
    });

    slider.addEventListener('mouseleave', () => {
      isDown = false;
      slider.style.cursor = 'grab';
    });

    slider.addEventListener('mouseup', () => {
      isDown = false;
      slider.style.cursor = 'grab';
    });

    slider.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - slider.offsetLeft;
      const walk = (x - startX) * 1.5; // Scroll speed modifier
      slider.scrollLeft = scrollLeft - walk;
    });
    
    // Set cursor on load
    slider.style.cursor = 'grab';
  }


  /* ============================================
     5b. COLLEGE SLIDER
     ============================================ */
  const collegeTrack = document.getElementById('collegeTrack');
  const collegeTrackOuter = document.getElementById('collegeTrackOuter');
  const collegeArrowLeft = document.getElementById('collegeArrowLeft');
  const collegeArrowRight = document.getElementById('collegeArrowRight');
  const collegeDots = document.querySelectorAll('.college-dot');

  if (collegeTrack && collegeTrackOuter) {
    const originalCards = Array.from(collegeTrack.querySelectorAll('.college-card'));
    const totalOriginal = originalCards.length;

    if (totalOriginal > 0) {
      // Clone cards for seamless infinite loop
      const firstClone = originalCards[0].cloneNode(true);
      const lastClone = originalCards[totalOriginal - 1].cloneNode(true);

      firstClone.id = firstClone.id + '-clone';
      lastClone.id = lastClone.id + '-clone';

      collegeTrack.appendChild(firstClone);
      collegeTrack.insertBefore(lastClone, originalCards[0]);

      let currentIndex = 1; // Start at first original card
      let isTransitioning = false;

      // CORRECT: use px translation based on actual visible window width
      const getSlideWidth = () => collegeTrackOuter.offsetWidth;

      const applyTransform = (idx, animate) => {
        const px = idx * getSlideWidth();
        collegeTrack.style.transition = animate
          ? 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)'
          : 'none';
        collegeTrack.style.transform = `translateX(-${px}px)`;
      };

      // Initial state — no animation
      applyTransform(currentIndex, false);

      const updateDots = (activeIdx) => {
        collegeDots.forEach((dot, i) => {
          dot.classList.toggle('active', i === activeIdx);
        });
      };

      // Initialise first dot
      updateDots(currentIndex - 1);

      const goToCard = (targetIdx, animate = true) => {
        if (isTransitioning && animate) return;

        if (animate) isTransitioning = true;

        currentIndex = targetIdx;
        applyTransform(currentIndex, animate);

        let activeDotIndex = currentIndex - 1;
        if (activeDotIndex < 0) activeDotIndex = totalOriginal - 1;
        else if (activeDotIndex >= totalOriginal) activeDotIndex = 0;
        updateDots(activeDotIndex);
      };

      collegeTrack.addEventListener('transitionend', () => {
        isTransitioning = false;
        if (currentIndex === 0) {
          goToCard(totalOriginal, false);
        } else if (currentIndex === totalOriginal + 1) {
          goToCard(1, false);
        }
      });

      if (collegeArrowLeft) {
        collegeArrowLeft.addEventListener('click', () => goToCard(currentIndex - 1));
      }
      if (collegeArrowRight) {
        collegeArrowRight.addEventListener('click', () => goToCard(currentIndex + 1));
      }

      collegeDots.forEach((dot, i) => {
        dot.addEventListener('click', () => goToCard(i + 1));
      });

      // Auto-slide every 5 seconds
      let collegeAutoSlide = setInterval(() => goToCard(currentIndex + 1), 5000);

      collegeTrack.addEventListener('mouseenter', () => clearInterval(collegeAutoSlide));
      collegeTrack.addEventListener('mouseleave', () => {
        collegeAutoSlide = setInterval(() => goToCard(currentIndex + 1), 5000);
      });

      // Recalculate on resize so pixel values stay correct
      window.addEventListener('resize', () => {
        applyTransform(currentIndex, false);
      }, { passive: true });
    }
  }


  /* ============================================
     6. MICRO-INTERACTIONS (Ripple, Spotlight hover, Zoom Overlay)
     ============================================ */

  // Add click ripple feedback to all action buttons
  const rippleButtons = document.querySelectorAll('.btn, .btn-signin, .slider-btn-circle');
  rippleButtons.forEach(btn => {
    btn.addEventListener('click', function(e) {
      // Create ripple element
      const ripple = document.createElement('span');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      ripple.classList.add('ripple-effect');

      // Ensure button holds positioning context
      const currentPos = window.getComputedStyle(this).position;
      if (currentPos !== 'relative' && currentPos !== 'absolute' && currentPos !== 'fixed') {
        this.style.position = 'relative';
      }
      this.style.overflow = 'hidden';

      this.appendChild(ripple);

      // Clean up ripple element
      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });

  // Inject CSS for ripple effect
  const style = document.createElement('style');
  style.textContent = `
    .ripple-effect {
      position: absolute;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.35);
      transform: scale(0);
      animation: rippleAnimation 0.6s ease-out;
      pointer-events: none;
    }
    @keyframes rippleAnimation {
      to {
        transform: scale(3);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);
  /* ============================================
     5b. VISUAL CARD IMAGE PARALLAX EFFECT
     ============================================ */
  const visualCards = document.querySelectorAll('.visual-card-wrap');
  visualCards.forEach(card => {
    const img = card.querySelector('.visual-card-img');
    if (!img) return;

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      // Shift image in opposite direction of cursor (parallax)
      const moveX = (x / rect.width) * -15; 
      const moveY = (y / rect.height) * -15;

      if (img.classList.contains('img-find')) {
        img.style.transform = `translateX(calc(-50% + ${moveX}px)) translateY(${moveY}px)`;
      } else {
        img.style.transform = `translateX(${moveX}px) translateY(${moveY}px)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      if (img.classList.contains('img-find')) {
        img.style.transform = 'translateX(-50%) translateY(0)';
      } else {
        img.style.transform = 'translateX(0) translateY(0)';
      }
    });
  });


  /* ============================================
     5c. PROPERTY CARD SLIDESHOW (Continuous Auto-Crossfade)
     ============================================ */
  const propertySlideshows = document.querySelectorAll('.card-slideshow');
  propertySlideshows.forEach((slideshow, index) => {
    const slides = slideshow.querySelectorAll('.slide');
    if (slides.length <= 1) return;

    let currentSlideIndex = 0;
    
    const startSlideshowCycle = () => {
      setInterval(() => {
        // Remove active class from current slide
        slides[currentSlideIndex].classList.remove('active');
        // Increment index
        currentSlideIndex = (currentSlideIndex + 1) % slides.length;
        // Add active class to new slide
        slides[currentSlideIndex].classList.add('active');
      }, 4000); // Transitions every 4 seconds
    };

    // Stagger starts by 1.2 seconds per card to create a fluid, organic feel
    setTimeout(startSlideshowCycle, index * 1200);
  });


  /* ============================================
     7. LONG-TERM STAY PACKAGES — Price Count-Up
     ============================================ */
  const ltsPriceEls = document.querySelectorAll('#ltsPricingGrid .lts-price[data-target]');
  let ltsAnimated = false;

  const animateLtsPrices = () => {
    ltsPriceEls.forEach(el => {
      const target = parseInt(el.dataset.target, 10);
      let current = 0;
      const duration = 1800;
      const steps = 60;
      const increment = Math.ceil(target / steps);
      const stepTime = duration / steps;

      const tick = () => {
        current = Math.min(current + increment, target);
        // Format with Indian number system (e.g. 2,19,000)
        el.textContent = current.toLocaleString('en-IN');
        if (current < target) {
          setTimeout(tick, stepTime);
        }
      };
      tick();
    });
  };

  const ltsPricingGrid = document.getElementById('ltsPricingGrid');
  if (ltsPricingGrid && ltsPriceEls.length > 0) {
    const ltsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !ltsAnimated) {
          ltsAnimated = true;
          animateLtsPrices();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    ltsObserver.observe(ltsPricingGrid);
  }


  /* ============================================
     8. TESTIMONIALS — Continuous Auto-Carousel
     ============================================ */
  const testCards = document.querySelectorAll('#testimonialsLayout .floating-test-card');
  let activeTestIndex = 0;
  let testInterval = null;
  const intervalDuration = 4000; // Cycle every 4 seconds

  const showNextTestimonial = () => {
    if (testCards.length === 0) return;
    
    // Remove active class from currently active card
    testCards[activeTestIndex].classList.remove('active');
    
    // Move to next card
    activeTestIndex = (activeTestIndex + 1) % testCards.length;
    
    // Add active class to new card
    testCards[activeTestIndex].classList.add('active');
  };

  const startTestInterval = () => {
    if (testCards.length <= 1) return;
    testInterval = setInterval(showNextTestimonial, intervalDuration);
  };

  const stopTestInterval = () => {
    if (testInterval) {
      clearInterval(testInterval);
      testInterval = null;
    }
  };

  if (testCards.length > 0) {
    // Initialize first card as active
    testCards.forEach((card, idx) => {
      if (idx === 0) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });

    startTestInterval();

    // Pause autoplay on hover to allow comfortable reading
    const layoutContainer = document.getElementById('testimonialsLayout');
    if (layoutContainer) {
      layoutContainer.addEventListener('mouseenter', stopTestInterval);
      layoutContainer.addEventListener('mouseleave', startTestInterval);
    }
  }


  // Console Welcome Badge

  console.log(
    '%c🏠 WeStay4U — Premium Co-Living Stays',
    'color:#0F2C59; font-family:system-ui, sans-serif; font-size:16px; font-weight:800; padding:6px 0;'
  );
  console.log(
    '%cVisual Design: Airbnb + Apple + Zolo Aesthetic\nFramework: Vanilla JS High-Performance Engine',
    'color:#555555; font-size:12px;'
  );

});
