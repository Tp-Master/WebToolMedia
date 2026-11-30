document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId && targetId.length > 1) {
        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          if (navLinks) {
            navLinks.classList.remove('open');
            if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
          }
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  function scaleDesktopPreviews() {
    const boxes = document.querySelectorAll('.live-preview-box');
    boxes.forEach(box => {
      const iframe = box.querySelector('.desktop-iframe');
      if (iframe && box.clientWidth) {
        const boxWidth = box.clientWidth;
        const boxHeight = box.clientHeight;
        const scale = boxWidth / 1280;
        iframe.style.transform = `scale(${scale})`;
        iframe.style.height = `${boxHeight / scale}px`;
      }
    });
  }

  window.addEventListener('load', scaleDesktopPreviews);
  window.addEventListener('resize', () => {
    scaleDesktopPreviews();
    if (document.getElementById('templateModal')?.classList.contains('open')) {
      setModalViewport(currentModalMode);
    }
  });

  const revealEls = document.querySelectorAll('.reveal-up');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          scaleDesktopPreviews();
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('active'));
  }

  initPackageShuffleStage();
});

let currentModalMode = 'desktop';

function openFullscreen(templateName, templateURL) {
  const modal = document.getElementById('templateModal');
  const modalTitle = document.getElementById('modalTemplateName');
  const modalIframe = document.getElementById('modalIframe');
  const modalUseBtn = document.getElementById('modalUseBtn');

  if (!modal) return;

  modalTitle.textContent = templateName;
  modalIframe.src = templateURL;
  modalUseBtn.href = `https://wa.me/27646362673?text=Hi%20WebToolMedia,%20I%20want%20to%20request%20the%20${encodeURIComponent(templateName)}%20Template.`;

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';

  requestAnimationFrame(() => setModalViewport('desktop'));
}

function closeModal() {
  const modal = document.getElementById('templateModal');
  const modalIframe = document.getElementById('modalIframe');
  if (!modal) return;

  modal.classList.remove('open');
  modalIframe.src = '';
  document.body.style.overflow = 'auto';
}

function setModalViewport(mode) {
  currentModalMode = mode;
  const wrap = document.getElementById('modalIframeWrap');
  const iframe = document.getElementById('modalIframe');
  const btnDesktop = document.getElementById('btnDesktopMode');
  const btnMobile = document.getElementById('btnMobileMode');

  if (!wrap || !iframe || !wrap.clientWidth) return;

  if (mode === 'desktop') {
    if (btnDesktop) btnDesktop.classList.add('active');
    if (btnMobile) btnMobile.classList.remove('active');
    const desktopWidth = 1280;
    const wrapWidth = wrap.clientWidth;
    const wrapHeight = wrap.clientHeight;
    const scale = wrapWidth < desktopWidth ? (wrapWidth / desktopWidth) : 1;

    iframe.style.width = `${desktopWidth}px`;
    iframe.style.left = wrapWidth >= desktopWidth ? `${(wrapWidth - desktopWidth) / 2}px` : '0px';
    iframe.style.transform = `scale(${scale})`;
    iframe.style.height = `${wrapHeight / scale}px`;
  } else {
    if (btnMobile) btnMobile.classList.add('active');
    if (btnDesktop) btnDesktop.classList.remove('active');
    const mobileWidth = 390;
    const wrapWidth = wrap.clientWidth;
    const wrapHeight = wrap.clientHeight;

    iframe.style.transform = 'scale(1)';
    iframe.style.width = wrapWidth > mobileWidth ? `${mobileWidth}px` : '100%';
    iframe.style.left = wrapWidth > mobileWidth ? `${(wrapWidth - mobileWidth) / 2}px` : '0px';
    iframe.style.height = `${wrapHeight}px`;
  }
}

function togglePackageDetails(button, expand) {
  const card = button.closest('.pkg-card');
  if (!card) return;

  const shouldExpand = typeof expand === 'boolean' ? expand : !card.classList.contains('is-expanded');
  card.classList.toggle('is-expanded', shouldExpand);

  const expandBtn = card.querySelector('.pkg-toggle-btn');
  if (expandBtn) {
    expandBtn.setAttribute('aria-expanded', shouldExpand ? 'true' : 'false');
  }
}

function initPackageShuffleStage() {
  const stage = document.getElementById('pkgShuffleStage');
  if (!stage) return;

  const cards = Array.from(stage.querySelectorAll('.pkg-card'));
  const prevBtn = document.getElementById('pkgPrevBtn');
  const nextBtn = document.getElementById('pkgNextBtn');
  const dotsWrap = document.getElementById('pkgDots');
  const total = cards.length;
  if (!total) return;

  let activeIndex = 0;

  const dots = dotsWrap
    ? cards.map((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'pkg-dot';
        dot.setAttribute('aria-label', `Show package ${idx + 1}`);
        dot.addEventListener('click', () => goTo(idx));
        dotsWrap.appendChild(dot);
        return dot;
      })
    : [];

  function collapseAll() {
    cards.forEach(card => {
      card.classList.remove('is-expanded');
      const expandBtn = card.querySelector('.pkg-toggle-btn');
      if (expandBtn) {
        expandBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function render() {
    const leftIndex = (activeIndex - 1 + total) % total;
    const rightIndex = (activeIndex + 1) % total;

    cards.forEach((card, idx) => {
      card.classList.remove('is-active', 'is-left', 'is-right');
      if (idx === activeIndex) {
        card.classList.add('is-active');
      } else if (idx === leftIndex) {
        card.classList.add('is-left');
      } else if (idx === rightIndex) {
        card.classList.add('is-right');
      }
    });

    dots.forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === activeIndex);
    });
  }

  function goTo(newIndex) {
    collapseAll();
    activeIndex = (newIndex + total) % total;
    render();
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goTo(activeIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goTo(activeIndex + 1));

  cards.forEach((card, idx) => {
    card.addEventListener('click', e => {
      if (e.target.closest('button, a')) return;
      if (idx !== activeIndex) goTo(idx);
    });
  });

  let touchStartX = 0;
  stage.addEventListener('touchstart', e => {
    if (e.touches && e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
    }
  }, { passive: true });

  stage.addEventListener('touchend', e => {
    if (!e.changedTouches || !e.changedTouches.length) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) > 45) {
      goTo(deltaX < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  }, { passive: true });

  render();
}

function selectPackage(pkgName) {
  const selectEl = document.getElementById('websiteType');
  if (!selectEl) return;
  for (let i = 0; i < selectEl.options.length; i++) {
    const optVal = selectEl.options[i].value;
    if (optVal === pkgName || optVal.includes(pkgName) || pkgName.includes(optVal)) {
      selectEl.selectedIndex = i;
      break;
    }
  }
}

const quoteForm = document.getElementById('whatsappQuoteForm');
if (quoteForm) {
  quoteForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const name = document.getElementById('clientName').value.trim();
    const business = document.getElementById('businessName').value.trim();
    const phone = document.getElementById('clientPhone').value.trim();
    const email = document.getElementById('clientEmail').value.trim();
    const type = document.getElementById('websiteType').value;
    const category = document.getElementById('businessCategory').value;
    const notes = document.getElementById('projectNotes').value.trim();

    const msg = `Hi WebToolMedia, I'd like to request a free website quote:\n\n` +
      `*Name:* ${encodeURIComponent(name)}\n` +
      `*Business:* ${encodeURIComponent(business)}\n` +
      `*Phone:* ${encodeURIComponent(phone)}\n` +
      `*Email:* ${encodeURIComponent(email)}\n` +
      `*Website Type:* ${encodeURIComponent(type)}\n` +
      `*Category:* ${encodeURIComponent(category)}\n` +
      `*Details:* ${encodeURIComponent(notes || 'N/A')}`;

    window.open(`https://wa.me/27646362673?text=${msg}`, '_blank');
  });
}
