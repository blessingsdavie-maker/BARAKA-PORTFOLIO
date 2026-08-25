// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// ---- Profile photo upload (click logo to set your picture) ----
const logoTrigger = document.getElementById('logoTrigger');
const photoInput = document.getElementById('photoInput');
const profileImg = document.getElementById('profileImg');
const profileInitials = document.getElementById('profileInitials');

profileImg.addEventListener('error', () => {
  profileImg.style.display = 'none';
  profileInitials.style.display = 'block';
});

logoTrigger.addEventListener('click', (e) => {
  e.preventDefault();
  photoInput.click();
});

logoTrigger.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    photoInput.click();
  }
});

photoInput.addEventListener('change', () => {
  const file = photoInput.files[0];
  if (!file) return;

  const isAcceptedFile = ['image/jpeg', 'image/png', 'image/jpg'].includes(file.type) || /\.(jpe?g|png)$/i.test(file.name);

  if (!isAcceptedFile) {
    alert('Please choose a JPG, JPEG, or PNG image file.');
    photoInput.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    profileImg.src = e.target.result;
    profileImg.style.display = 'block';
    profileInitials.style.display = 'none';
    // persist for this session only (no localStorage per environment constraints)
  };
  reader.readAsDataURL(file);
});

// ---- Cursor-reactive network spotlight (desktop only, respects reduced motion) ----
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouchDevice = window.matchMedia('(hover: none)').matches;

if (!prefersReducedMotion && !isTouchDevice) {
  window.addEventListener('mousemove', (e) => {
    document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
    document.documentElement.style.setProperty('--my', `${e.clientY}px`);
  }, { passive: true });
}

// ---- Mobile nav toggle ----
const navToggle = document.getElementById('navToggle');
const navLinksEl = document.getElementById('navLinks');

function closeMobileNav(){
  navLinksEl.classList.remove('is-open');
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Open menu');
}
function openMobileNav(){
  navLinksEl.classList.add('is-open');
  navToggle.setAttribute('aria-expanded', 'true');
  navToggle.setAttribute('aria-label', 'Close menu');
}

navToggle.addEventListener('click', () => {
  const isOpen = navLinksEl.classList.contains('is-open');
  isOpen ? closeMobileNav() : openMobileNav();
});

navLinksEl.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeMobileNav);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMobileNav();
});

// ---- Scroll reveal for dl-cards, contact items, education card ----
const revealTargets = document.querySelectorAll('.dl-card, .contact__item, .edu-card');

revealTargets.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(18px)';
  el.style.transition = 'opacity .6s ease, transform .6s ease';
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealTargets.forEach(el => observer.observe(el));

// ---- Career nodes: a signal pulse travels down the wire from the node
//      above, then that node's card reveals — like the next node coming online ----
const nodeEls = Array.from(document.querySelectorAll('.node'));

nodeEls.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(18px)';
  el.style.transition = 'opacity .6s ease, transform .6s ease';
});

function setWireLengths(){
  document.querySelectorAll('.node__wire').forEach(wire => {
    wire.style.setProperty('--wire-h', `${wire.getBoundingClientRect().height}px`);
  });
}
setWireLengths();
window.addEventListener('resize', setWireLengths, { passive: true });
window.addEventListener('load', setWireLengths);

const nodeObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    const node = entry.target;
    const index = nodeEls.indexOf(node);
    const prevWire = index > 0 ? nodeEls[index - 1].querySelector('.node__wire') : null;

    const reveal = () => {
      node.style.opacity = '1';
      node.style.transform = 'translateY(0)';
    };

    if (prevWire && !prefersReducedMotion) {
      setWireLengths(); // re-measure in case layout shifted before this fired
      prevWire.classList.add('node__wire--pulse');
      prevWire.addEventListener('animationend', () => {
        prevWire.classList.remove('node__wire--pulse');
      }, { once: true });
      setTimeout(reveal, 260); // card lights up just after the pulse arrives
    } else {
      reveal();
    }

    nodeObserver.unobserve(node);
  });
}, { threshold: 0.15 });

nodeEls.forEach(el => nodeObserver.observe(el));

// ---- Smooth active-link highlight on scroll ----
const navLinks = document.querySelectorAll('.nav__links a');
const sections = document.querySelectorAll('main .section, .hero');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navLinks.forEach(link => {
        const isActive = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('is-active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(sec => { if (sec.id) navObserver.observe(sec); });
