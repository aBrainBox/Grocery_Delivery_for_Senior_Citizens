/**
 * GSAP Scroll and Reveal Animations Wrapper (animations.js)
 * Activates scroll entrance animations and layout reveals.
 * Falls back gracefully to standard visibility if GSAP library is absent.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Check if GSAP is loaded in the window context
  if (typeof gsap !== 'undefined') {
    // Register scroll trigger if present
    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    // 1. Fade up animations on elements
    const fadeUpElements = document.querySelectorAll('.fade-up-element');
    fadeUpElements.forEach(el => {
      gsap.fromTo(el, 
        { opacity: 0, y: 30 },
        { 
          opacity: 1, 
          y: 0, 
          duration: 0.8, 
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none'
          }
        }
      );
    });

    // 2. Simple fade-ins
    const fadeInElements = document.querySelectorAll('.fade-in-element');
    fadeInElements.forEach(el => {
      gsap.fromTo(el,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            toggleActions: 'play none none none'
          }
        }
      );
    });

    // 3. Staggered category card entry animation
    if (document.querySelector('.category-card')) {
      gsap.fromTo('.category-card',
        { opacity: 0, scale: 0.9, y: 15 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.1,
          ease: 'back.out(1.5)',
          scrollTrigger: {
            trigger: '.category-card',
            start: 'top 90%'
          }
        }
      );
    }

    // 4. Staggered product cards entry animation
    if (document.querySelector('.product-card')) {
      gsap.fromTo('.product-card',
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: '.product-card',
            start: 'top 90%'
          }
        }
      );
    }
  } else {
    // GSAP is not loaded, show animated elements immediately (Accessibility / No JS Fallback)
    const animElements = document.querySelectorAll('.fade-up-element, .fade-in-element, .category-card, .product-card');
    animElements.forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }
});
