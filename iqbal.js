// script.js
// Typewriter, Intersection Observer for reveal & progress, custom cursor, small parallax, and responsive nav

document.addEventListener('DOMContentLoaded', () => {
  // Set year in footer
  document.getElementById('year').textContent = new Date().getFullYear();

  // ------- Typewriter effect (rotating roles) -------
  const roles = [
    "Full-Stack Developer",
    "UI/UX Enthusiast",
    "Performance-minded Engineer",
    "Open for Collaboration"
  ];
  const typeEl = document.getElementById('typewriterText');
  let roleIndex = 0;
  let charIndex = 0;
  let typing = true;
  const typeSpeed = 60;
  const eraseSpeed = 40;
  const delayBetween = 1500;

  function typeLoop(){
    const current = roles[roleIndex];
    if (typing) {
      if (charIndex < current.length) {
        typeEl.textContent += current.charAt(charIndex++);
        setTimeout(typeLoop, typeSpeed);
      } else {
        typing = false;
        setTimeout(typeLoop, delayBetween);
      }
    } else {
      if (charIndex > 0) {
        typeEl.textContent = current.substring(0, --charIndex);
        setTimeout(typeLoop, eraseSpeed);
      } else {
        typing = true;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(typeLoop, 200);
      }
    }
  }
  typeLoop();

  // ------- Intersection Observer for reveal animations -------
  const reveals = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // If element contains progress bars, trigger them separately (but still keep reveal)
        const progressBars = entry.target.querySelectorAll('.progress');
        progressBars.forEach(pb => animateProgress(pb));
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  reveals.forEach(r => revealObserver.observe(r));

  // ------- Progress bar animation -------
  function animateProgress(container){
    if (container._animated) return;
    const target = parseInt(container.getAttribute('data-progress')) || 0;
    const bar = container.querySelector('.progress-bar');
    const label = container.querySelector('.progress-label');
    let start = null;
    const duration = 1200;
    container._animated = true;
    requestAnimationFrame(function step(timestamp){
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const pct = Math.min(1, elapsed / duration);
      const val = Math.round(pct * target);
      bar.style.width = val + '%';
      label.textContent = val + '%';
      container.setAttribute('aria-valuenow', val);
      if (pct < 1) requestAnimationFrame(step);
      else {
        bar.style.width = target + '%';
        label.textContent = target + '%';
        container.setAttribute('aria-valuenow', target);
      }
    });
  }

  // If progress elements are outside of reveal containers (edge cases), observe them separately
  document.querySelectorAll('.progress').forEach(p => {
    if (!p.closest('.reveal')) {
      const obs = new IntersectionObserver((entries, o) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            animateProgress(e.target);
            o.unobserve(e.target);
          }
        });
      }, {threshold: 0.25});
      obs.observe(p);
    }
  });

  // ------- Custom cursor -------
  const cursorDot = document.getElementById('cursorDot');
  const cursorOutline = document.getElementById('cursorOutline');
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let outlineX = mouseX, outlineY = mouseY;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    // outline moves with slight lag for smoothness
    outlineX += (mouseX - outlineX) * 0.18;
    outlineY += (mouseY - outlineY) * 0.18;
    cursorOutline.style.transform = `translate3d(${outlineX}px, ${outlineY}px, 0)`;
  });

  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => {
    cursorDot.style.opacity = 0;
    cursorOutline.style.opacity = 0;
  });
  document.addEventListener('mouseenter', () => {
    cursorDot.style.opacity = 1;
    cursorOutline.style.opacity = 1;
  });

  // Enlarge cursor on interactive elements
  const interactive = ['a', 'button', 'input', 'textarea', '.btn', '.cta'];
  interactive.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorDot.style.transform += ' scale(0.8)';
        cursorOutline.style.width = '56px';
        cursorOutline.style.height = '56px';
      });
      el.addEventListener('mouseleave', () => {
        cursorOutline.style.width = '';
        cursorOutline.style.height = '';
      });
    });
  });

  // ------- Small parallax for background layers on scroll and mouse ---
  const layers = document.querySelectorAll('.parallax-layers .layer');
  window.addEventListener('scroll', () => {
    const sc = window.scrollY;
    layers.forEach((layer, i) => {
      const depth = (i + 1) * 0.035;
      layer.style.transform = `translate3d(0, ${sc * depth}px, 0) scale(${1 - depth})`;
    });
  });

  // subtle parallax on mouse
  document.addEventListener('mousemove', (e) => {
    const cx = (e.clientX / window.innerWidth) - 0.5;
    const cy = (e.clientY / window.innerHeight) - 0.5;
    layers.forEach((layer, i) => {
      const depth = (i + 1) * 6;
      layer.style.transform += ` translate3d(${cx * depth}px, ${cy * depth}px, 0)`;
    });
  });

  // ------- Mobile nav toggle -------
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.querySelector('.nav-links');
  navToggle.addEventListener('click', () => {
    navLinks.style.display = navLinks.style.display === 'flex' ? '' : 'flex';
    navLinks.style.flexDirection = 'column';
    navLinks.style.position = 'absolute';
    navLinks.style.right = '1rem';
    navLinks.style.top = '64px';
    navLinks.style.background = 'rgba(7,7,10,0.6)';
    navLinks.style.backdropFilter = 'blur(6px)';
    navLinks.style.padding = '0.5rem';
    navLinks.style.borderRadius = '10px';
  });

  // ------- Simple form submit placeholder -------
  const contactForm = document.getElementById('contactForm');
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]');
    btn.textContent = 'Sending...';
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = 'Sent ✓';
      btn.classList.add('sent');
      setTimeout(()=> {
        btn.textContent = 'Send Message';
        btn.disabled = false;
        contactForm.reset();
      }, 1500);
    }, 900);
  });

  // Accessibility: respect reduced-motion preference
  const mm = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (mm.matches) {
    document.querySelectorAll('.reveal').forEach(el => {
      el.style.transition = 'none';
      el.classList.add('active');
    });
    document.querySelectorAll('.progress-bar').forEach(pb => {
      const parent = pb.closest('.progress');
      pb.style.width = parent.getAttribute('data-progress') + '%';
      parent.setAttribute('aria-valuenow', parent.getAttribute('data-progress'));
      const lbl = parent.querySelector('.progress-label');
      if (lbl) lbl.textContent = parent.getAttribute('data-progress') + '%';
    });
  }
});