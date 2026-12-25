// The Smile & Co. — Shared Site Engine

document.addEventListener('DOMContentLoaded', () => {

  /* 1. Subtle Sticky Navbar on Scroll */
  const nav = document.querySelector('.nav');
  if (nav) {
    const onScroll = () => {
      if (window.scrollY > 20) nav.classList.add('is-solid');
      else nav.classList.remove('is-solid');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* 2. Hero Background Slideshow (Automated Smooth Crossfade, No Buttons) */
  const heroSlides = document.querySelectorAll('.hero-slide');
  if (heroSlides.length > 1) {
    let currentHeroSlide = 0;
    setInterval(() => {
      heroSlides[currentHeroSlide].classList.remove('is-active');
      currentHeroSlide = (currentHeroSlide + 1) % heroSlides.length;
      heroSlides[currentHeroSlide].classList.add('is-active');
    }, 5500);
  }

  /* 3. Our Story: Scroll-Driven Horizontal Card Conveyor (Exact Original Motion, Zero Blank Space) */
  const storyContainer = document.getElementById('story-scroll-container');
  const storyTrack = document.getElementById('story-carousel-track');
  const storyFill = document.getElementById('story-progress-fill');

  if (storyContainer && storyTrack) {
    const navOffset = 68;
    const stickyEl = storyContainer.querySelector('.story-sticky-container');
    const viewportEl = storyTrack.parentElement || document.documentElement;
    const cards = storyTrack.querySelectorAll('.stat-card');
    const lastCard = cards.length ? cards[cards.length - 1] : null;
    let currentX = 0;
    let maxScrollX = 0;

    const measure = () => {
      if (window.innerWidth <= 900) {
        storyContainer.style.height = '';
        if (stickyEl) stickyEl.style.height = '';
        maxScrollX = 0;
        currentX = 0;
        return;
      }
      if (stickyEl) stickyEl.style.height = '';
      const stickyH = stickyEl ? stickyEl.offsetHeight : (window.innerHeight - navOffset);
      const rightPad = parseFloat(window.getComputedStyle(storyTrack).paddingRight) || 24;
      const trackScrollWidth = lastCard
        ? (lastCard.offsetLeft + lastCard.offsetWidth + rightPad)
        : storyTrack.scrollWidth;
      const containerWidth = (viewportEl && viewportEl.clientWidth)
        ? viewportEl.clientWidth
        : document.documentElement.clientWidth;

      maxScrollX = Math.max(0, trackScrollWidth - containerWidth);
      storyContainer.style.height = `${stickyH + maxScrollX}px`;
      currentX = Math.max(0, Math.min(maxScrollX, currentX));
    };

    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(storyTrack);
      ro.observe(viewportEl);
      if (lastCard) ro.observe(lastCard);
      if (stickyEl) ro.observe(stickyEl);
    }
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);

    const onStoryScroll = () => {
      if (window.innerWidth <= 900 || maxScrollX === 0) {
        storyTrack.style.transform = 'none';
        requestAnimationFrame(onStoryScroll);
        return;
      }

      const rect = storyContainer.getBoundingClientRect();
      const scrolled = navOffset - rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / maxScrollX));
      const targetX = progress * maxScrollX;

      currentX += (targetX - currentX) * 0.25;
      if (Math.abs(targetX - currentX) < 0.5) currentX = targetX;
      currentX = Math.max(0, Math.min(maxScrollX, currentX));

      storyTrack.style.transform = `translateX(${-currentX}px)`;
      if (storyFill) {
        storyFill.style.width = `${progress * 100}%`;
      }

      requestAnimationFrame(onStoryScroll);
    };

    requestAnimationFrame(onStoryScroll);
  }

  /* 4. Mobile Navigation Drawer */
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileOverlay = document.getElementById('mobile-overlay');
  const mobileClose = document.getElementById('mobile-close');

  const openDrawer = () => {
    mobileDrawer?.classList.add('is-open');
    mobileOverlay?.classList.add('is-open');
    mobileToggle?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };
  const closeDrawer = () => {
    mobileDrawer?.classList.remove('is-open');
    mobileOverlay?.classList.remove('is-open');
    mobileToggle?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };
  const toggleDrawer = () => {
    if (mobileDrawer?.classList.contains('is-open')) closeDrawer();
    else openDrawer();
  };

  mobileToggle?.addEventListener('click', toggleDrawer);
  mobileClose?.addEventListener('click', closeDrawer);
  mobileOverlay?.addEventListener('click', closeDrawer);
  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  /* 6. Quick Callback Form Submission */
  document.querySelectorAll('.booking-card form:not(#contact-appointment-form)').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = form.querySelector('input[type="text"]');
      const phoneInput = form.querySelector('input[type="tel"]');
      const name = nameInput ? nameInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';

      if (!name || !phone) {
        alert('Please enter your name and phone number.');
        return;
      }

      form.innerHTML = `
        <div style="text-align:center;padding:16px 8px;">
          <div style="width:48px;height:48px;border-radius:50%;background:#e0f7f3;color:#0d9488;display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
          </div>
          <h4 style="font-size:18px;color:#0e1e3e;margin-bottom:6px">Callback Requested!</h4>
          <p style="font-size:13.5px;color:#475569">Thank you, <strong>${name}</strong>. Our clinical team will contact <strong>${phone}</strong> within 10 minutes.</p>
        </div>
      `;
    });
  });

  /* 7. Multi-Service & Multi-Doctor Tab Engine (Hash-aware) */
  const detailTabBtns = document.querySelectorAll('.detail-tab-btn');
  const detailPanes = document.querySelectorAll('.detail-pane');

  if (detailTabBtns.length && detailPanes.length) {
    const activateTab = (targetId, updateHistory = true) => {
      if (!targetId) return false;
      const cleanId = targetId.startsWith('#') ? targetId : `#${targetId}`;
      const targetPane = document.querySelector(cleanId);
      const targetBtn = document.querySelector(`.detail-tab-btn[data-target="${cleanId}"]`);

      if (targetPane && targetBtn) {
        detailTabBtns.forEach((btn) => {
          btn.classList.remove('is-active');
          btn.setAttribute('aria-selected', 'false');
        });
        detailPanes.forEach((pane) => pane.classList.remove('is-active'));

        targetBtn.classList.add('is-active');
        targetBtn.setAttribute('aria-selected', 'true');
        targetPane.classList.add('is-active');

        if (updateHistory && window.location.hash !== cleanId) {
          history.replaceState(null, '', cleanId);
        }
        return true;
      }
      return false;
    };

    detailTabBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = btn.getAttribute('data-target');
        activateTab(targetId);
      });
    });

    if (window.location.hash) {
      activateTab(window.location.hash, false);
    }

    window.addEventListener('hashchange', () => {
      if (window.location.hash) {
        activateTab(window.location.hash, false);
      }
    });
  }

  /* 8. Interactive Services Treatment Estimator Widget */
  const estimatorBtns = document.querySelectorAll('.estimator-opt-btn');
  const estimatorData = {
    'cleaning': {
      title: 'Preventive Cleaning & Digital Intraoral Scan',
      cost: '$180',
      duration: '45 Minutes',
      anesthesia: 'None Needed (Zero Pain)',
      longevity: 'Every 6 Months',
      coverage: '100% PPO Covered',
      financing: 'Free with Most Insurances'
    },
    'veneers': {
      title: 'Artisan Custom Porcelain Veneers',
      cost: '$950 / tooth',
      duration: '2 Precision Visits',
      anesthesia: 'Gentle Local Numbing',
      longevity: '15 – 20+ Years',
      coverage: 'Partial / HSA Eligible',
      financing: 'From $79/month at 0% APR'
    },
    'implants': {
      title: 'Monolithic Zirconia Dental Implant & Crown',
      cost: '$1,850 complete',
      duration: '1 – 2 Clinical Visits',
      anesthesia: 'Computerized Pain-Free Local',
      longevity: 'Lifetime Durability',
      coverage: 'Up to 80% PPO Coverage',
      financing: 'From $149/month at 0% APR'
    },
    'invisalign': {
      title: 'Invisalign® Clear Aligner System',
      cost: '$3,400 full treatment',
      duration: '6 – 12 Months',
      anesthesia: 'Completely Non-Invasive',
      longevity: 'Permanent with Retainer',
      coverage: '$1,500 – $2,500 Ortho Benefit',
      financing: 'From $129/month at 0% APR'
    }
  };

  estimatorBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      estimatorBtns.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const key = btn.getAttribute('data-treatment');
      const d = estimatorData[key];
      if (d) {
        const titleEl = document.getElementById('est-title');
        const costEl = document.getElementById('est-cost');
        const durEl = document.getElementById('est-dur');
        const anesEl = document.getElementById('est-anes');
        const longEl = document.getElementById('est-long');
        const covEl = document.getElementById('est-cov');
        const finEl = document.getElementById('est-fin');
        const estBookBtn = document.getElementById('est-book-btn');

        if (titleEl) titleEl.textContent = d.title;
        if (costEl) costEl.textContent = d.cost;
        if (durEl) durEl.textContent = d.duration;
        if (anesEl) anesEl.textContent = d.anesthesia;
        if (longEl) longEl.textContent = d.longevity;
        if (covEl) covEl.textContent = d.coverage;
        if (finEl) finEl.textContent = d.financing;
        if (estBookBtn) estBookBtn.href = `contact.html?service=${key}`;
      }
    });
  });

  /* 9. Interactive Before & After Drag Slider (Dynamic Resizing & Preset Buttons) */
  const baContainer = document.getElementById('ba-container');
  const baBefore = document.getElementById('ba-before');
  const baHandle = document.getElementById('ba-handle');

  if (baContainer && baBefore && baHandle) {
    let isDragging = false;

    const syncBaDimensions = () => {
      const w = baContainer.offsetWidth;
      const h = baContainer.offsetHeight;
      const beforeImg = baBefore.querySelector('img');
      if (beforeImg) {
        beforeImg.style.width = `${w}px`;
        beforeImg.style.height = `${h}px`;
      }
    };
    syncBaDimensions();
    window.addEventListener('resize', syncBaDimensions);

    const updateSlider = (clientX) => {
      const rect = baContainer.getBoundingClientRect();
      let x = clientX - rect.left;
      x = Math.max(0, Math.min(x, rect.width));
      const percent = (x / rect.width) * 100;
      baBefore.style.width = `${percent}%`;
      baHandle.style.left = `${percent}%`;
    };

    baContainer.addEventListener('mousedown', (e) => {
      isDragging = true;
      updateSlider(e.clientX);
    });
    window.addEventListener('mouseup', () => { isDragging = false; });
    window.addEventListener('mousemove', (e) => {
      if (isDragging) updateSlider(e.clientX);
    });

    baContainer.addEventListener('touchstart', (e) => {
      isDragging = true;
      if (e.touches[0]) updateSlider(e.touches[0].clientX);
    }, { passive: true });
    window.addEventListener('touchend', () => { isDragging = false; });
    window.addEventListener('touchmove', (e) => {
      if (isDragging && e.touches[0]) updateSlider(e.touches[0].clientX);
    }, { passive: true });

    // Slider Quick Preset Buttons (Pre-Op / 50-50 / Post-Op)
    const presetBtns = document.querySelectorAll('.ba-preset-btn');
    const setPercent = (percent) => {
      percent = Math.max(0, Math.min(100, percent));
      baBefore.style.transition = 'width 0.4s cubic-bezier(0.22, 1, 0.36, 1)';
      baHandle.style.transition = 'left 0.4s cubic-bezier(0.22, 1, 0.36, 1)';
      baBefore.style.width = `${percent}%`;
      baHandle.style.left = `${percent}%`;
      setTimeout(() => {
        baBefore.style.transition = 'none';
        baHandle.style.transition = 'none';
      }, 420);
    };

    presetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const val = parseFloat(btn.getAttribute('data-preset') || '50');
        setPercent(val);
      });
    });
  }

  /* 10. URL Parameter Autofill for Booking Form (contact.html) */
  const urlParams = new URLSearchParams(window.location.search);
  const doctorParam = urlParams.get('doctor');
  const serviceParam = urlParams.get('service');

  if (doctorParam) {
    const docSelect = document.getElementById('book-doctor');
    if (docSelect) {
      for (let i = 0; i < docSelect.options.length; i++) {
        const opt = docSelect.options[i];
        if (opt.value === doctorParam || opt.value.toLowerCase().includes(doctorParam.toLowerCase())) {
          docSelect.selectedIndex = i;
          break;
        }
      }
    }
  }

  if (serviceParam) {
    const svcSelect = document.getElementById('book-service');
    if (svcSelect) {
      for (let i = 0; i < svcSelect.options.length; i++) {
        const opt = svcSelect.options[i];
        if (opt.value === serviceParam || opt.value.toLowerCase().includes(serviceParam.toLowerCase())) {
          svcSelect.selectedIndex = i;
          break;
        }
      }
    }
  }

  /* 11. Appointment Booking Form Submission with Receipt (contact.html) */
  const bookingForm = document.getElementById('contact-appointment-form');
  const bookingSuccessMsg = document.getElementById('booking-success-message');
  if (bookingForm && bookingSuccessMsg) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('book-name')?.value.trim() || 'Patient';
      const phone = document.getElementById('book-phone')?.value.trim() || '';
      const email = document.getElementById('book-email')?.value.trim() || 'Not specified';
      const serviceEl = document.getElementById('book-service');
      const serviceText = serviceEl ? serviceEl.options[serviceEl.selectedIndex].text : 'General Dental Care';
      const doctorEl = document.getElementById('book-doctor');
      const doctorText = doctorEl ? doctorEl.options[doctorEl.selectedIndex].text : 'First Available Specialist';
      const datetimeVal = document.getElementById('book-datetime')?.value || '';
      
      let dateStr = 'First Available Priority Slot';
      if (datetimeVal) {
        try {
          const d = new Date(datetimeVal);
          dateStr = d.toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
        } catch(err) {
          dateStr = datetimeVal;
        }
      }

      const submitBtn = document.getElementById('book-submit-btn');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Securing Operatory Reservation...';
      }

      setTimeout(() => {
        bookingForm.style.display = 'none';
        bookingSuccessMsg.style.display = 'block';
        bookingSuccessMsg.innerHTML = `
          <div style="width:64px;height:64px;border-radius:50%;background:#ccfbf1;color:#0d9488;display:inline-flex;align-items:center;justify-content:center;margin-bottom:18px;box-shadow:0 8px 20px rgba(13,148,136,0.25)">
            <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
          </div>
          <div style="margin-bottom:8px">
            <span style="background:#e0f7f3;color:#0d9488;font-weight:700;padding:4px 14px;border-radius:999px;font-size:12px;display:inline-block">RESERVATION RECEIVED</span>
          </div>
          <h3 style="font-size:26px;color:#0e1e3e;margin:0 0 8px">Priority Visit Reserved, ${name}!</h3>
          <p style="font-size:15px;color:#475569;max-width:540px;margin:0 auto 24px;line-height:1.6">
            Our clinical concierge coordinator has registered your request. We will contact <strong>${phone}</strong> within 15 minutes to confirm operatory prep.
          </p>

          <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:20px;max-width:520px;margin:0 auto 24px;text-align:left;font-size:14px;display:flex;flex-direction:column;gap:10px;box-shadow:0 4px 16px rgba(0,0,0,0.04)">
            <div style="display:flex;justify-content:space-between"><span>Supervising Doctor:</span><strong style="color:#0e1e3e">${doctorText}</strong></div>
            <div style="display:flex;justify-content:space-between"><span>Clinical Service:</span><strong style="color:#0d9488">${serviceText}</strong></div>
            <div style="display:flex;justify-content:space-between"><span>Requested Time:</span><strong style="color:#0e1e3e">${dateStr}</strong></div>
            <div style="display:flex;justify-content:space-between"><span>Booking Reference:</span><strong style="color:#0e1e3e">#TSC-${Math.floor(100000 + Math.random() * 900000)}</strong></div>
          </div>

          <div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap">
            <a href="index.html" class="btn btn--navy btn--sm">Return to Home</a>
            <button type="button" id="book-another-btn" class="btn btn--white btn--sm" style="border:1px solid #cbd5e1">Book Another Visit</button>
          </div>
        `;

        document.getElementById('book-another-btn')?.addEventListener('click', () => {
          bookingForm.reset();
          bookingForm.style.display = 'flex';
          bookingSuccessMsg.style.display = 'none';
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `Confirm Appointment Request <span class="icon-badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg></span>`;
          }
        });
      }, 600);
    });
  }

  /* 12. Live Clinic Operating Hours Status Pill */
  const statusPill = document.getElementById('clinic-live-status-pill');
  if (statusPill) {
    const now = new Date();
    const day = now.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
    const hour = now.getHours();
    const minute = now.getMinutes();
    const currentMins = hour * 60 + minute;

    const isWeekday = day >= 1 && day <= 5;
    const openMins = isWeekday ? 8 * 60 : 9 * 60 + 30; // 8:00 AM or 9:30 AM
    const closeMins = isWeekday ? 18 * 60 : 17 * 60 + 30; // 6:00 PM or 5:30 PM

    if (currentMins >= openMins && currentMins < closeMins) {
      const closeTimeStr = isWeekday ? '6:00 PM' : '5:30 PM';
      statusPill.innerHTML = `🟢 Open Now &bull; Closes ${closeTimeStr}`;
      statusPill.style.background = '#dcfce7';
      statusPill.style.color = '#15803d';
    } else {
      const nextOpenStr = (day >= 1 && day <= 4) ? 'Tomorrow 8:00 AM' : (day === 5 ? 'Saturday 9:30 AM' : (day === 6 ? 'Sunday 9:30 AM' : 'Monday 8:00 AM'));
      statusPill.innerHTML = `🟡 Closed Now &bull; Opens ${nextOpenStr}`;
      statusPill.style.background = '#fef3c7';
      statusPill.style.color = '#b45309';
    }
  }

  /* 13. Reading Progress Bar for Clinical Guides (blog-details.html) */
  const progressBar = document.getElementById('reading-progress-bar');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        const scrolled = (window.scrollY / totalScroll) * 100;
        progressBar.style.width = `${Math.min(100, Math.max(0, scrolled))}%`;
      }
    }, { passive: true });
  }

  /* 14. Christmas Hero Snowfall Canvas + Real-Time 3D Santa Golden Stardust Trail */
  function initHeroSnow() {
    const canvas = document.getElementById('hero-snow-canvas');
    const hero = canvas ? canvas.closest('.hero-home') : null;
    if (!canvas || !hero) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const santaImg = document.getElementById('santa-3d-img');
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let flakes = [];
    let sparkles = [];
    let rafId = null;
    let isVisible = true;
    let tick = 0;

    function createFlakes() {
      const count = width < 640 ? 45 : 85;
      flakes = Array.from({ length: count }, (_, idx) => {
        // 3 depth layers: 0 distant, 1 mid, 2 foreground bokeh glow
        const layer = idx % 3;
        const radius = layer === 0 ? (1.1 + Math.random() * 1.1) : layer === 1 ? (2.0 + Math.random() * 1.4) : (3.1 + Math.random() * 1.8);
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: radius,
          layer,
          speedY: layer === 0 ? (0.45 + Math.random() * 0.45) : layer === 1 ? (0.8 + Math.random() * 0.65) : (1.25 + Math.random() * 0.85),
          swayAmp: layer === 0 ? 0.3 : layer === 1 ? 0.55 : 0.9,
          swayFreq: 0.008 + Math.random() * 0.012,
          phase: Math.random() * Math.PI * 2,
          alpha: layer === 0 ? (0.35 + Math.random() * 0.25) : layer === 1 ? (0.55 + Math.random() * 0.25) : (0.72 + Math.random() * 0.24)
        };
      });
    }

    function emitSantaSparkles() {
      if (!santaImg) return;
      const heroRect = hero.getBoundingClientRect();
      const sRect = santaImg.getBoundingClientRect();
      if (sRect.width < 10) return;

      // Only emit while sleigh rear is inside/near hero horizontal bounds
      const relLeft = sRect.left - heroRect.left;
      const relRight = sRect.right - heroRect.left;
      if (relRight < -20 || relLeft > width + 20) return;

      const emitterX = relLeft + sRect.width * 0.14;
      const emitterY = (sRect.top - heroRect.top) + sRect.height * 0.68;

      // Emit 1–2 warm golden magic sleigh-dust sparkles every frame
      const emitCount = sparkles.length < 75 ? (tick % 2 === 0 ? 2 : 1) : 0;
      for (let i = 0; i < emitCount; i++) {
        sparkles.push({
          x: emitterX + (Math.random() - 0.5) * 34,
          y: emitterY + (Math.random() - 0.5) * 44,
          vx: -0.7 - Math.random() * 1.4,
          vy: (Math.random() - 0.35) * 0.8,
          r: 1.5 + Math.random() * 2.6,
          life: 1.0,
          decay: 0.018 + Math.random() * 0.02,
          isGold: Math.random() < 0.72
        });
      }
    }

    function resize() {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createFlakes();
      if (reducedMotion) {
        drawFrame(false);
      }
    }

    function drawFrame(advance) {
      ctx.clearRect(0, 0, width, height);
      tick += 1;

      if (advance) {
        emitSantaSparkles();
      }

      // 1. Snowflakes (3 depth-of-field layers)
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (advance) {
          f.y += f.speedY;
          f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp;

          if (f.y - f.r > height) {
            f.y = -f.r - 4;
            f.x = Math.random() * width;
          }
          if (f.x < -f.r - 8) f.x = width + f.r;
          if (f.x > width + f.r + 8) f.x = -f.r;
        }

        ctx.beginPath();
        if (f.layer === 2) {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.9);
          grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
          grad.addColorStop(0.55, `rgba(224, 242, 254, ${f.alpha * 0.5})`);
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = grad;
          ctx.arc(f.x, f.y, f.r * 1.9, 0, Math.PI * 2);
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      // 2. Trailing golden stardust behind 3D Santa sleigh
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        if (advance) {
          s.x += s.vx;
          s.y += s.vy;
          s.vy += 0.014;
          s.life -= s.decay;
        }
        if (s.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 2.4);
        if (s.isGold) {
          grad.addColorStop(0, `rgba(254, 240, 138, ${s.life})`);
          grad.addColorStop(0.45, `rgba(251, 191, 36, ${s.life * 0.72})`);
          grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        } else {
          grad.addColorStop(0, `rgba(255, 255, 255, ${s.life})`);
          grad.addColorStop(0.5, `rgba(196, 181, 253, ${s.life * 0.6})`);
          grad.addColorStop(1, 'rgba(196, 181, 253, 0)');
        }
        ctx.beginPath();
        ctx.fillStyle = grad;
        ctx.arc(s.x, s.y, s.r * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      if (!isVisible || reducedMotion) {
        rafId = null;
        return;
      }
      drawFrame(true);
      rafId = window.requestAnimationFrame(loop);
    }

    resize();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(resize);
      ro.observe(hero);
    } else {
      window.addEventListener('resize', resize, { passive: true });
    }

    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
          if (isVisible && !reducedMotion && rafId === null) {
            loop();
          }
        });
      }, { threshold: 0.05 });
      io.observe(hero);
    }

    if (!reducedMotion) {
      loop();
    }
  }

  initHeroSnow();

  /* 15. 3D Santa Flyby Replay on Click / Tap */
  const christmasStage = document.getElementById('hero-christmas-stage');
  const santaRunner = document.getElementById('santa-sleigh-runner');
  if (christmasStage && santaRunner) {
    christmasStage.addEventListener('click', () => {
      santaRunner.classList.remove('is-running');
      void santaRunner.offsetWidth;
      santaRunner.classList.add('is-running');
    });
  }

});
