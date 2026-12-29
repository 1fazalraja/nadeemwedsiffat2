/* ==========================================================================
   SCRIPT.JS — INTERACTIVE WEDDING CARD LOGIC
   - Cinematic Velvet Curtain Opening & Baroque Hall Zoom Sequence
   - Interactive Touch & Mouse Scratch-to-Reveal Date Card with Sparkle Burst
   - Swipeable "Moments, softly held" Story Carousel
   - Live Nikah & Dawat-e-Walima Countdown Timer
   - Scroll Reveal Animations & Downloadable .ics Calendar Invite
   ========================================================================== */

(function () {
  'use strict';

  // =========================================================================
  // 1. REF2 3D EMBOSSED ENVELOPE & WAX SEAL UNFOLDING SEQUENCE
  // =========================================================================
  const envelopeStage = document.getElementById('envelopeStage');
  const tapToOpenBtn = document.getElementById('tapToOpenBtn');
  const heroTextStack = document.getElementById('heroTextStack');
  const replayIntroBtn = document.getElementById('replayIntroBtn');
  let introOpened = false;

  function openEnvelopeSequence() {
    if (introOpened || !envelopeStage) return;
    introOpened = true;

    // Phase 1: Gold wax seal dissolves & all 4 embossed burgundy flaps fold outward
    envelopeStage.classList.add('is-opening');

    // Phase 2: Reveal Hero typography smoothly right underneath the parting flaps
    setTimeout(() => {
      document.body.classList.remove('locked');
      if (heroTextStack) heroTextStack.classList.add('is-revealed');
    }, 620);

    // Phase 3: Cleanly hide envelope stage after flaps finish unfolding off-screen
    setTimeout(() => {
      envelopeStage.classList.add('is-opened');
      if (window.WeddingArt) window.WeddingArt.renderAllBotanicals();
    }, 2150);
  }

  if (tapToOpenBtn) {
    tapToOpenBtn.addEventListener('click', openEnvelopeSequence);
  }

  if (replayIntroBtn) {
    replayIntroBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      introOpened = false;
      document.body.classList.add('locked');
      if (heroTextStack) heroTextStack.classList.remove('is-revealed');
      if (envelopeStage) {
        envelopeStage.classList.remove('is-opened', 'is-opening');
      }
      if (window.WeddingArt) {
        setTimeout(() => window.WeddingArt.renderAllBotanicals(), 60);
      }
    });
  }

  // =========================================================================
  // 3. INTERACTIVE SCRATCH-TO-REVEAL DATE CARD
  // =========================================================================
  function initScratchCard() {
    const foil = document.getElementById('scratchFoilCanvas');
    const burstCanvas = document.getElementById('scratchBurstCanvas');
    const heading = document.getElementById('scratchHeading');
    const instantBtn = document.getElementById('instantRevealBtn');
    if (!foil) return;

    const ctx = foil.getContext('2d', { willReadFrequently: true });
    let isDrawing = false;
    let revealed = false;
    let strokeCount = 0;
    let lastPt = null;
    let foilW = 280;
    let foilH = 190;

    function paintVelvetFoil() {
      const rect = foil.getBoundingClientRect();
      foilW = Math.max(120, Math.round(rect.width || 276));
      foilH = Math.max(90, Math.round(rect.height || 188));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      foil.width = Math.round(foilW * dpr);
      foil.height = Math.round(foilH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Rich embossed crimson-burgundy velvet foil gradient (Matches Frame 00:10!)
      const grad = ctx.createRadialGradient(foilW * 0.45, foilH * 0.42, 12, foilW * 0.5, foilH * 0.5, foilW * 0.72);
      grad.addColorStop(0, '#9e142d');
      grad.addColorStop(0.52, '#710a1c');
      grad.addColorStop(1, '#3d040f');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, foilW, foilH);

      // Soft diagonal metallic sheen
      const sheen = ctx.createLinearGradient(0, 0, foilW, foilH);
      sheen.addColorStop(0, 'rgba(255, 226, 175, 0.14)');
      sheen.addColorStop(0.45, 'rgba(255, 226, 175, 0)');
      sheen.addColorStop(0.55, 'rgba(255, 232, 185, 0.16)');
      sheen.addColorStop(1, 'rgba(20, 2, 6, 0.25)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, foilW, foilH);

      // Subtle inner gold filigree hairline & hint
      ctx.strokeStyle = 'rgba(244, 214, 152, 0.34)';
      ctx.lineWidth = 1;
      ctx.strokeRect(10, 10, foilW - 20, foilH - 20);

      // Subtle diamond ornament & gentle prompt
      ctx.fillStyle = 'rgba(248, 228, 186, 0.78)';
      ctx.font = 'italic 15px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦  Scratch gently here  ✦', foilW / 2, foilH / 2);
    }

    paintVelvetFoil();

    // Celebratory golden sparkle burst on reveal
    function triggerSparkleBurst() {
      if (!burstCanvas) return;
      const rect = burstCanvas.getBoundingClientRect();
      const bw = Math.max(120, Math.round(rect.width || foilW));
      const bh = Math.max(90, Math.round(rect.height || foilH));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      burstCanvas.width = bw * dpr;
      burstCanvas.height = bh * dpr;
      const bctx = burstCanvas.getContext('2d');
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const sparks = [];
      for (let i = 0; i < 48; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 4.2;
        sparks.push({
          x: bw * (0.25 + Math.random() * 0.5),
          y: bh * (0.25 + Math.random() * 0.5),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          r: 1.5 + Math.random() * 2.8,
          life: 1,
          color: i % 3 === 0 ? '#a81c36' : (i % 2 === 0 ? '#f4d38a' : '#fff4d4')
        });
      }

      function animate() {
        bctx.clearRect(0, 0, bw, bh);
        let alive = false;
        sparks.forEach((s) => {
          if (s.life <= 0) return;
          alive = true;
          s.x += s.vx;
          s.y += s.vy;
          s.vy += 0.08;
          s.life -= 0.022;
          bctx.globalAlpha = Math.max(0, s.life);
          bctx.fillStyle = s.color;
          bctx.beginPath();
          bctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          bctx.fill();
        });
        bctx.globalAlpha = 1;
        if (alive) requestAnimationFrame(animate);
      }
      requestAnimationFrame(animate);
    }

    function completeReveal() {
      if (revealed) return;
      revealed = true;
      foil.classList.add('is-cleared');
      if (instantBtn) instantBtn.classList.add('is-hidden');

      // Morph heading smoothly from "Scratch to Reveal" -> "Our forever begins" (Matches Frame 00:12!)
      if (heading) {
        heading.classList.add('is-changing');
        setTimeout(() => {
          heading.textContent = 'Our forever begins';
          heading.classList.remove('is-changing');
        }, 320);
      }
      triggerSparkleBurst();
    }

    function getPointerPos(e) {
      const rect = foil.getBoundingClientRect();
      const touch = e.touches && e.touches[0];
      const clientX = touch ? touch.clientX : e.clientX;
      const clientY = touch ? touch.clientY : e.clientY;
      return {
        x: clientX - rect.left,
        y: clientY - rect.top
      };
    }

    function eraseAt(pt) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 44;

      ctx.beginPath();
      if (lastPt) {
        ctx.moveTo(lastPt.x, lastPt.y);
        ctx.lineTo(pt.x, pt.y);
      } else {
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
      }
      ctx.stroke();
      lastPt = pt;
      strokeCount++;

      // Check progress periodically for smooth performance
      if (strokeCount % 6 === 0) {
        checkClearedRatio();
      }
    }

    function checkClearedRatio() {
      if (revealed) return;
      const data = ctx.getImageData(0, 0, foil.width, foil.height).data;
      let transparent = 0;
      let sampled = 0;
      // Sample every 16th pixel for fast mobile responsiveness
      for (let i = 3; i < data.length; i += 64) {
        sampled++;
        if (data[i] < 40) transparent++;
      }
      const ratio = transparent / Math.max(1, sampled);
      if (ratio >= 0.28) {
        completeReveal();
      }
    }

    function handleStart(e) {
      if (revealed) return;
      isDrawing = true;
      lastPt = null;
      eraseAt(getPointerPos(e));
    }

    function handleMove(e) {
      if (!isDrawing || revealed) return;
      if (e.cancelable) e.preventDefault();
      eraseAt(getPointerPos(e));
    }

    function handleEnd() {
      if (!isDrawing) return;
      isDrawing = false;
      lastPt = null;
      checkClearedRatio();
    }

    foil.addEventListener('mousedown', handleStart);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);

    foil.addEventListener('touchstart', handleStart, { passive: true });
    foil.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('touchend', handleEnd);

    if (instantBtn) {
      instantBtn.addEventListener('click', completeReveal);
    }

    // Re-initialize foil if resized before revealing
    let scratchResizeTimer = null;
    window.addEventListener('resize', () => {
      if (revealed) return;
      clearTimeout(scratchResizeTimer);
      scratchResizeTimer = setTimeout(paintVelvetFoil, 240);
    });
  }

  // =========================================================================
  // 4. "MOMENTS, SOFTLY HELD" SWIPEABLE STORY CAROUSEL
  // =========================================================================
  function initCarousel() {
    const track = document.getElementById('carouselTrack');
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    const dotsWrap = document.getElementById('carouselDots');
    if (!track || !dotsWrap) return;

    const dots = Array.from(dotsWrap.querySelectorAll('.dot'));
    const total = dots.length;
    let current = 2; // Start on our breathtaking generated couple portrait (Slide 3 -> or cycle cleanly from 0!)
    // Let's start on Slide 0 (Dua -> Hands -> Palace Couple) or Slide 2? Wait: let's check if moment-1/2 photos exist!
    // Starting on index 0 lets guests enjoy the progression; if they swipe they see all 3! Let's default to 0 if all exist, or let's start at 0 cleanly.
    current = 0;

    let startX = 0;
    let isSwiping = false;

    function goTo(index) {
      current = (index + total) % total;
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, idx) => {
        const active = idx === current;
        d.classList.toggle('is-active', active);
        d.setAttribute('aria-selected', String(active));
      });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        goTo(parseInt(dot.dataset.slide || '0', 10));
      });
    });

    // Touch swipe support
    track.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      isSwiping = true;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      if (!isSwiping) return;
      isSwiping = false;
      const diff = e.changedTouches[0].clientX - startX;
      if (Math.abs(diff) > 38) {
        goTo(diff < 0 ? current + 1 : current - 1);
      }
    });

    // Gentle auto-advance every 5.5s when user isn't interacting
    let autoTimer = setInterval(() => goTo(current + 1), 5500);
    const carousel = document.getElementById('storyCarousel');
    if (carousel) {
      carousel.addEventListener('pointerdown', () => clearInterval(autoTimer), { once: true });
    }

    goTo(0);
  }

  // =========================================================================
  // 5. LIVE COUNTDOWN TIMER (NIKAH FEB 01, 2027 & WALIMA FEB 03, 2027)
  // =========================================================================
  function initCountdown() {
    const elDays = document.getElementById('cdDays');
    const elHours = document.getElementById('cdHours');
    const elMins = document.getElementById('cdMinutes');
    const elSecs = document.getElementById('cdSeconds');
    const eyebrow = document.getElementById('countdownEyebrow');
    const tabs = document.querySelectorAll('.cd-tab');

    if (!elDays) return;

    const TARGETS = {
      nikah: {
        iso: '2027-02-01T21:00:00+05:30',
        eyebrow: 'UNTIL WE SAY QUBOOL HAI'
      },
      walima: {
        iso: '2027-02-03T19:00:00+05:30',
        eyebrow: 'UNTIL DAWAT-E-WALIMA'
      }
    };

    let activeKey = 'nikah';

    function pad(n) {
      return String(Math.max(0, n)).padStart(2, '0');
    }

    function update() {
      const targetTime = new Date(TARGETS[activeKey].iso).getTime();
      const diff = Math.max(0, targetTime - Date.now());

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      elDays.textContent = pad(days);
      elHours.textContent = pad(hours);
      elMins.textContent = pad(mins);
      elSecs.textContent = pad(secs);
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        activeKey = tab.dataset.target || 'nikah';
        tabs.forEach((t) => {
          const isAct = t === tab;
          t.classList.toggle('is-active', isAct);
          t.setAttribute('aria-selected', String(isAct));
        });
        if (eyebrow) eyebrow.textContent = TARGETS[activeKey].eyebrow;
        update();
      });
    });

    update();
    setInterval(update, 1000);
  }

  // =========================================================================
  // 6. SCROLL REVEAL OBSERVER
  // =========================================================================
  function initScrollReveals() {
    const items = document.querySelectorAll('.reveal-up');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-inview'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  // =========================================================================
  // 7. SAVE TO CALENDAR (.ICS DOWNLOAD FOR BARAT/NIKAH & DAWAT-E-WALIMA)
  // =========================================================================
  function initCalendarDownload() {
    const btn = document.getElementById('saveCalendarBtn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Nadeem & Iffat Wedding//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        'UID:nadeem-iffat-nikah-20270201@wedding',
        'DTSTAMP:20261229T120000Z',
        'DTSTART:20270201T093000Z',
        'DTEND:20270201T180000Z',
        'SUMMARY:Barat & Nikah — Nadeem Saifi & Iffat Shehreen',
        'LOCATION:A.R. Resort, Hasanpur Road, Sambhal (U.P.)',
        'DESCRIPTION:Sehrabandi 3:00 PM | Departure of Barat 4:00 PM | Dinner 8:00 PM | Nikah 9:00 PM | Ruksati 11:00 PM. Host: Saleem Khan Saifi (SNM Custom Steel).',
        'END:VEVENT',
        'BEGIN:VEVENT',
        'UID:nadeem-iffat-walima-20270203@wedding',
        'DTSTAMP:20261229T120000Z',
        'DTSTART:20270203T133000Z',
        'DTEND:20270203T173000Z',
        'SUMMARY:Dawat-e-Walima — Nadeem Saifi & Iffat Shehreen',
        'LOCATION:The Imperial by TPM, Sikri, Faridabad',
        'DESCRIPTION:Inshallah, Dawat-e-Walima of Nadeem Saifi & Iffat Shehreen at 7:00 PM. Host: Mr. Saleem Khan Saifi, Sector-3 Faridabad.',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Nadeem-and-Iffat-Wedding-2027.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  // Boot all interactive modules
  document.addEventListener('DOMContentLoaded', () => {
    initScratchCard();
    initCarousel();
    initCountdown();
    initScrollReveals();
    initCalendarDownload();
  });
})();
