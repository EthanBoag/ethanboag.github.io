// Wait for DOM to load - MAIN LISTENER
document.addEventListener('DOMContentLoaded', function() {
    // Variables
    const header = document.getElementById('header');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.querySelector('.nav-links');
    const navItems = document.querySelectorAll('.nav-link');
    const revealElements = document.querySelectorAll('.reveal-text, .reveal-item');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const testimonialTrack = document.querySelector('.testimonial-track');
    const testimonialSlides = document.querySelectorAll('.testimonial-slide');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    const indicators = document.querySelectorAll('.indicator');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let currentSlide = 0;
    const slideWidth = 100; // percentage

    // Navbar scroll effect
    window.addEventListener('scroll', function() {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }

      // Reveal elements on scroll
      revealOnScroll();

      // Highlight active nav item based on scroll position
      highlightNavOnScroll();
    });

    // Mobile navigation toggle
    navToggle.addEventListener('click', function() {
      navToggle.classList.toggle('active');
      navToggle.setAttribute('aria-expanded', navLinks.classList.toggle('active'));
    });

    // Close mobile nav when a link is clicked
    document.querySelectorAll('header a').forEach(item => {
      item.addEventListener('click', function() {
        navToggle.classList.remove('active');
        navLinks.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        e.preventDefault();

        const targetId = this.getAttribute('href');
        const targetElement = document.querySelector(targetId);

        if (targetElement) {
          const headerHeight = header.offsetHeight;
          const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - headerHeight;

          window.scrollTo({
            top: targetPosition,
            behavior: reducedMotion.matches ? 'instant' : 'smooth'
          });
        }
      });
    });

    // Tabs functionality
    tabButtons.forEach((button, index) => {
      button.addEventListener('click', () => {
        tabButtons.forEach(btn => {
          const active = btn === button;
          btn.classList.toggle('active', active);
          if (btn.matches('[role="tab"]')) {
            btn.setAttribute('aria-selected', active);
            btn.tabIndex = active ? 0 : -1;
          }
        });
        tabContents.forEach(panel => panel.classList.toggle('active', panel.id === button.dataset.tab));
      });

      if (!button.matches('[role="tab"]')) return;
      button.addEventListener('keydown', event => {
        const count = tabButtons.length;
        const target = {
          ArrowLeft: (index + count - 1) % count,
          ArrowRight: (index + 1) % count,
          Home: 0,
          End: count - 1
        }[event.key];
        if (target === undefined) return;
        event.preventDefault();
        tabButtons[target].focus();
        tabButtons[target].click();
      });
    });

    // Testimonial slider functionality
    let testimonialTimer; // Variable to hold the timer

    function updateSlider() {
      testimonialTrack.style.transform = `translateX(-${currentSlide * slideWidth}%)`;

      // Update indicators
      indicators.forEach((indicator, index) => {
          indicator.classList.toggle('active', index === currentSlide);
      });

      // Reset the auto-advance timer
      clearInterval(testimonialTimer);
      startAutoAdvance();
    }

    // Function to start auto-advance
    function startAutoAdvance() {
      if (reducedMotion.matches) return;
      testimonialTimer = setInterval(() => {
          currentSlide = (currentSlide + 1) % testimonialSlides.length;
          testimonialTrack.style.transform = `translateX(-${currentSlide * slideWidth}%)`;

          // Update indicators
          indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === currentSlide);
          });
      }, 10000); // Change slide every 10 seconds
    }

    // Next slide button
    nextBtn.addEventListener('click', function() {
      currentSlide = (currentSlide + 1) % testimonialSlides.length;
      updateSlider();
    });

    // Previous slide button
    prevBtn.addEventListener('click', function() {
      currentSlide = (currentSlide - 1 + testimonialSlides.length) % testimonialSlides.length;
      updateSlider();
    });

    // Indicator buttons
    indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', function() {
          currentSlide = index;
          updateSlider();
      });
    });

    // Start the auto-advance when the page loads
    startAutoAdvance();

    // Reveal animations on scroll
    function revealOnScroll() {
      const windowHeight = window.innerHeight;
      const revealPoint = 150;

      revealElements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;

        if (elementTop < windowHeight - revealPoint) {
          element.classList.add('revealed');
        }
      });
    }

    // Call once on page load to reveal elements above the fold
    setTimeout(revealOnScroll, 500);

    // Highlight active nav item based on scroll position
    function highlightNavOnScroll() {
      const sections = document.querySelectorAll('section');
      let currentSection = '';

      sections.forEach(section => {
        const sectionTop = section.offsetTop - header.offsetHeight - 100;
        const sectionHeight = section.offsetHeight;

        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
          currentSection = section.getAttribute('id');
        }
      });

      navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('href') === `#${currentSection}`) {
          item.classList.add('active');
        }
      });
    }

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && navLinks.classList.contains('active')) {
        navToggle.click();
        navToggle.focus();
      }
    });

    // EmailJS Integration - INSIDE THE MAIN LISTENER
    // Initialize EmailJS
    if (typeof(emailjs) !== 'undefined') {
      emailjs.init("QjRc5AMeMvazQQTQ1");
      
      const contactForm = document.getElementById('contact-form');
      const statusDiv = document.getElementById('form-status');
      const submitButton = document.getElementById('submit-btn');
      
      if (contactForm) {
        contactForm.addEventListener('submit', function(event) {
          event.preventDefault();
          
          // Get values directly when the form is submitted
          const nameValue = document.getElementById('contact-name').value.trim();
          const emailValue = document.getElementById('contact-email').value.trim();
          const subjectValue = document.getElementById('contact-subject').value.trim();
          const messageValue = document.getElementById('contact-message').value.trim();
          
          // Check if values are empty - use inline validation
          if (!nameValue || !emailValue || !subjectValue || !messageValue) {
            statusDiv.textContent = 'Please fill in all fields.';
            statusDiv.className = 'form-status error';
            return;
          }
          
          // Update UI
          submitButton.disabled = true;
          submitButton.textContent = 'Sending...';
          statusDiv.textContent = 'Sending your message...';
          statusDiv.className = 'form-status sending';
          
          // Prepare template parameters with all possible variations
          const templateParams = {
            from_name: nameValue,
            from_email: emailValue,
            subject: subjectValue,
            message: messageValue,
            name: nameValue,
            email: emailValue,
            title: subjectValue,
            content: messageValue
          };
          
          // Send the email
          emailjs.send('service_mqr9b6a', 'template_zzt591o', templateParams)
            .then(function(response) {
              console.log('SUCCESS!', response.status, response.text);
              
              statusDiv.textContent = 'Message sent successfully!';
              statusDiv.className = 'form-status success';
              contactForm.reset();
              
              setTimeout(function() {
                submitButton.disabled = false;
                submitButton.textContent = 'Send Message';
              }, 2000);
            })
            .catch(function(error) {
              console.log('FAILED...', error);
              
              statusDiv.textContent = 'Failed to send message. Please try again.';
              statusDiv.className = 'form-status error';
              
              submitButton.disabled = false;
              submitButton.textContent = 'Send Message';
            });
        });
      }
    }
});
