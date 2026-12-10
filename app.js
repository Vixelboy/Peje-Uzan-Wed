/**
 * ============================================================================
 * LOGIKA INTERAKTIF UNDANGAN DIGITAL
 * ============================================================================
 */
(function () {
  const data = window.WEDDING_DATA;
  if (!data) return;

  // ==========================================================================
  // 1. HELPER TOAST & SAFE DOM
  // ==========================================================================
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2800);
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  // ==========================================================================
  // 2. NAMA TAMU DARI URL (?to=Nama+Tamu)
  // ==========================================================================
  const urlParams = new URLSearchParams(window.location.search);
  const rawGuest = urlParams.get("to") || urlParams.get("kepada");
  const guestName = rawGuest ? rawGuest.trim() : "Tamu Undangan";
  setText("guest-name-display", guestName);

  const rsvpNameInput = document.getElementById("rsvp-name");
  if (rsvpNameInput && rawGuest) {
    rsvpNameInput.value = guestName;
  }

  // ==========================================================================
  // 3. HYDRATE DATA MEMPELAI, ACARA & KUTIPAN
  // ==========================================================================
  document.title = data.meta.title;
  setText("hero-monogram", data.meta.monogram);

  const coupleShort = `${data.bride.shortName} & ${data.groom.shortName}`;
  const introBride = data.meta.introBrideName || data.bride.shortName;
  const introGroom = data.meta.introGroomName || data.groom.shortName;
  const introNamesEl = document.getElementById("intro-couple-names");
  if (introNamesEl) {
    introNamesEl.innerHTML = `<span class="name-bride">${escapeHtml(introBride)}</span> <span class="name-amp">&amp;</span> <span class="name-groom">${escapeHtml(introGroom)}</span>`;
  }
  setText("hero-couple-names", coupleShort);
  setText("footer-couple-names", coupleShort);
  const hashtagEl = document.getElementById("footer-hashtag");
  if (hashtagEl) {
    if (data.meta.hashtag) {
      hashtagEl.textContent = data.meta.hashtag;
    } else {
      hashtagEl.style.display = "none";
    }
  }

  setText("intro-wedding-date", data.events.displayDate);
  setText("hero-wedding-date", data.events.displayDate);

  // Quote
  setText("quote-arabic", data.quote.arabic);
  setText("quote-text", `“${data.quote.text}”`);
  setText("quote-source", `— ${data.quote.source}`);

  // Bride & Groom
  function setupPerson(prefix, person) {
    setText(`${prefix}-fullname`, person.fullName);
    setText(`${prefix}-initial`, person.shortName.charAt(0).toUpperCase());

    const parentsEl = document.getElementById(`${prefix}-parents`);
    if (parentsEl) {
      parentsEl.innerHTML = `
        <span class="parents-order">${escapeHtml(person.childOrder)}</span>
        <span class="parents-names">${escapeHtml(person.fatherName)}<br />&amp; ${escapeHtml(person.motherName)}</span>
      `;
    }

    const igEl = document.getElementById(`${prefix}-ig`);
    if (igEl) {
      if (person.instagram) {
        igEl.textContent = person.instagram;
        const handle = person.instagram.replace(/^@/, "");
        igEl.href = `https://instagram.com/${handle}`;
        igEl.style.display = "inline-block";
      } else {
        igEl.style.display = "none";
      }
    }

    const imgEl = document.getElementById(`${prefix}-photo`);
    if (imgEl) {
      imgEl.src = person.photo;
      imgEl.addEventListener("error", () => {
        imgEl.style.display = "none";
      });
    }
  }

  setupPerson("bride", data.bride);
  setupPerson("groom", data.groom);

  // Events
  function setupEvent(prefix, ev) {
    setText(`${prefix}-title`, ev.title);
    setText(`${prefix}-date`, ev.date);
    setText(`${prefix}-time`, ev.time);
    setText(`${prefix}-venue`, ev.venue);
    setText(`${prefix}-address`, ev.address);
    const mapEl = document.getElementById(`${prefix}-map`);
    if (mapEl) mapEl.href = ev.mapUrl;
  }

  setupEvent("akad", data.events.akad);
  setupEvent("resepsi", data.events.resepsi);
  if (data.events.resepsi.dressCode) {
    setText(
      "resepsi-dresscode",
      `Dress Code: ${data.events.resepsi.dressCode}`
    );
  }

  // Simpan ke Kalender (.ics download)
  function downloadICS(ev, startIso, durationHours) {
    const start = new Date(startIso);
    const end = new Date(start.getTime() + durationHours * 3600 * 1000);
    const fmt = (d) =>
      d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Undangan Digital//ID",
      "BEGIN:VEVENT",
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${ev.title} — ${coupleShort}`,
      `LOCATION:${ev.venue}, ${ev.address}`,
      `DESCRIPTION:Undangan Pernikahan ${coupleShort}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ev.title.toLowerCase().replace(/\s+/g, "-")}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Jadwal ${ev.title} berhasil diunduh!`);
  }

  document.getElementById("btn-cal-akad")?.addEventListener("click", () => {
    downloadICS(data.events.akad, data.events.countdownTarget, 2);
  });

  document.getElementById("btn-cal-resepsi")?.addEventListener("click", () => {
    const target = new Date(data.events.countdownTarget);
    target.setHours(target.getHours() + 3);
    downloadICS(data.events.resepsi, target.toISOString(), 3);
  });

  // ==========================================================================
  // 4. LOVE STORY TIMELINE
  // ==========================================================================
  const timelineEl = document.getElementById("love-story-timeline");
  if (timelineEl && Array.isArray(data.loveStory)) {
    timelineEl.innerHTML = data.loveStory
      .map(
        (item) => `
      <div class="timeline-item fade-up">
        <span class="timeline-dot" aria-hidden="true"></span>
        <div class="timeline-card">
          <span class="timeline-year">${item.year}</span>
          <h3 class="timeline-title">${item.title}</h3>
          <p class="timeline-desc">${item.description}</p>
        </div>
      </div>
    `
      )
      .join("");
  }

  // ==========================================================================
  // 5. GALERI FOTO & LIGHTBOX
  // ==========================================================================
  const galleryEl = document.getElementById("gallery-grid");
  const lightboxEl = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");

  function closeLightbox() {
    lightboxEl?.classList.remove("is-open");
    lightboxEl?.setAttribute("aria-hidden", "true");
  }

  document
    .getElementById("lightbox-close")
    ?.addEventListener("click", closeLightbox);
  lightboxEl?.addEventListener("click", (e) => {
    if (e.target === lightboxEl) closeLightbox();
  });

  if (galleryEl && Array.isArray(data.gallery)) {
    data.gallery.forEach((photo, idx) => {
      const card = document.createElement("div");
      card.className = "gallery-item fade-up";

      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption || `Foto Galeri ${idx + 1}`;
      img.loading = "lazy";

      const placeholder = document.createElement("div");
      placeholder.className = "gallery-placeholder";
      placeholder.innerHTML = `
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
          <circle cx="8.5" cy="8.5" r="1.5"></circle>
          <polyline points="21 15 16 10 5 21"></polyline>
        </svg>
        <span>Foto ${idx + 1}<br/><small>${photo.src}</small></span>
      `;

      let hasImage = true;
      img.addEventListener("error", () => {
        hasImage = false;
        img.style.display = "none";
      });

      const captionBar = document.createElement("div");
      captionBar.className = "gallery-caption-bar";
      captionBar.textContent = photo.caption || "";

      card.appendChild(placeholder);
      card.appendChild(img);
      card.appendChild(captionBar);

      card.addEventListener("click", () => {
        if (!hasImage) {
          showToast(`Taruh foto di ${photo.src} untuk menampilkan pratinjau`);
          return;
        }
        if (lightboxImg && lightboxCaption && lightboxEl) {
          lightboxImg.src = photo.src;
          lightboxCaption.textContent = photo.caption || "";
          lightboxEl.classList.add("is-open");
          lightboxEl.setAttribute("aria-hidden", "false");
        }
      });

      galleryEl.appendChild(card);
    });
  }

  // ==========================================================================
  // 6. AMPLOP DIGITAL
  // ==========================================================================
  const giftEl = document.getElementById("gift-grid");
  if (giftEl && Array.isArray(data.gifts)) {
    data.gifts.forEach((g) => {
      const card = document.createElement("div");
      card.className = "gift-card fade-up";
      card.innerHTML = `
        <span class="gift-bank">${g.bank}</span>
        <p class="gift-number">${g.accountNumber}</p>
        <p class="gift-holder">a.n. ${g.accountName}</p>
        <button type="button" class="btn-outline copy-btn">Salin Nomor</button>
      `;

      card.querySelector(".copy-btn")?.addEventListener("click", async () => {
        const cleanNum = g.accountNumber.replace(/\s+/g, "");
        try {
          await navigator.clipboard.writeText(cleanNum);
          showToast(`Nomor ${g.bank} berhasil disalin!`);
        } catch {
          showToast(`Nomor rekening: ${cleanNum}`);
        }
      });

      giftEl.appendChild(card);
    });
  }

  // ==========================================================================
  // 7. COUNTDOWN TIMER
  // ==========================================================================
  const targetTime = new Date(data.events.countdownTarget).getTime();

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, targetTime - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    setText("cd-days", String(days).padStart(2, "0"));
    setText("cd-hours", String(hours).padStart(2, "0"));
    setText("cd-minutes", String(minutes).padStart(2, "0"));
    setText("cd-seconds", String(seconds).padStart(2, "0"));
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ==========================================================================
  // 8. RSVP & UCAPAN (LocalStorage)
  // ==========================================================================
  const STORAGE_KEY = "undangan_putri_wishes_v1";
  const wishesListEl = document.getElementById("wishes-list");
  const wishesCountEl = document.getElementById("wishes-count");

  function loadWishes() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return data.initialWishes || [];
  }

  function saveWishes(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // ignore
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderWishes() {
    const wishes = loadWishes();
    if (wishesCountEl) {
      wishesCountEl.textContent = `${wishes.length} Ucapan`;
    }
    if (!wishesListEl) return;

    wishesListEl.innerHTML = wishes
      .map(
        (w) => `
      <div class="wish-item">
        <div class="wish-top">
          <span class="wish-author">${escapeHtml(w.name)}</span>
          <span class="wish-time">${escapeHtml(w.time || "Baru saja")}</span>
        </div>
        <p class="wish-msg">${escapeHtml(w.message)}</p>
      </div>
    `
      )
      .join("");
  }

  renderWishes();

  document.getElementById("rsvp-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("rsvp-name")?.value.trim();
    const message = document.getElementById("rsvp-message")?.value.trim();

    if (!name || !message) return;

    const wishes = loadWishes();
    wishes.unshift({
      name,
      message,
      time: "Baru saja",
    });
    saveWishes(wishes);
    renderWishes();

    e.target.reset();
    showToast("Terima kasih! Ucapan & doa Anda telah tersimpan.");
  });

  // ==========================================================================
  // 9. MUSIK LATAR (MP3 atau Soft Ambient Chime Fallback)
  // ==========================================================================
  const audioEl = document.getElementById("bg-music");
  const musicBtn = document.getElementById("btn-music-toggle");
  let isPlaying = false;
  let audioCtx = null;
  let chimeTimer = null;

  if (audioEl && data.meta.musicUrl) {
    audioEl.src = encodeURI(data.meta.musicUrl);
    audioEl.load();
  }

  function playSoftChimeLoop() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const notes = [523.25, 659.25, 783.99, 987.77, 783.99, 659.25];
      let step = 0;

      function triggerNote() {
        if (!isPlaying || !audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[step % notes.length];
        step++;

        gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.035, audioCtx.currentTime + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 2.2);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 2.3);
      }

      triggerNote();
      chimeTimer = setInterval(triggerNote, 1800);
    } catch {
      // ignore audio context errors
    }
  }

  function removeUnlockListeners() {
    document.removeEventListener("pointerdown", handleFirstInteraction);
    document.removeEventListener("touchstart", handleFirstInteraction);
    document.removeEventListener("keydown", handleFirstInteraction);
  }

  function startMusic() {
    if (isPlaying) return;
    removeUnlockListeners();

    if (audioEl && audioEl.src) {
      const playPromise = audioEl.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            isPlaying = true;
            musicBtn?.classList.add("is-playing");
          })
          .catch((err) => {
            if (err && err.name !== "NotAllowedError") {
              isPlaying = true;
              musicBtn?.classList.add("is-playing");
              playSoftChimeLoop();
            }
          });
      } else {
        isPlaying = true;
        musicBtn?.classList.add("is-playing");
      }
    } else {
      isPlaying = true;
      musicBtn?.classList.add("is-playing");
      playSoftChimeLoop();
    }
  }

  function handleFirstInteraction(e) {
    if (e && musicBtn && musicBtn.contains(e.target)) return;
    startMusic();
  }

  // Coba putar otomatis saat halaman baru dibuka; jika diblokir browser (iPhone/Chrome),
  // otomatis mulai begitu layar disentuh/diklik di mana saja.
  function tryAutoPlayOnLoad() {
    if (audioEl && audioEl.src) {
      const p = audioEl.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          isPlaying = true;
          musicBtn?.classList.add("is-playing");
        }).catch(() => {
          document.addEventListener("pointerdown", handleFirstInteraction, { once: true });
          document.addEventListener("touchstart", handleFirstInteraction, { once: true });
          document.addEventListener("keydown", handleFirstInteraction, { once: true });
        });
      }
    }
  }

  tryAutoPlayOnLoad();

  function stopMusic() {
    isPlaying = false;
    musicBtn?.classList.remove("is-playing");
    audioEl?.pause();
    clearInterval(chimeTimer);
  }

  musicBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (isPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  });

  // ==========================================================================
  // 10. BUKA UNDANGAN (Transisi 3D Fly-Through ke Konten Utama)
  // ==========================================================================
  const openBtn = document.getElementById("btn-open-invitation");
  const introOverlay = document.getElementById("intro-overlay");
  const mainEl = document.getElementById("main-invitation");

  openBtn?.addEventListener("click", () => {
    openBtn.disabled = true;
    startMusic();

    if (introOverlay) {
      introOverlay.classList.add("is-leaving");
    }

    const revealMain = () => {
      document.body.classList.remove("locked");
      mainEl?.setAttribute("aria-hidden", "false");
      observeFadeUps();
    };

    if (window.Wedding3D && typeof window.Wedding3D.enterInvitation === "function") {
      window.Wedding3D.enterInvitation(revealMain);
    } else {
      revealMain();
    }
  });

  // ==========================================================================
  // 11. SCROLL REVEAL OBSERVER
  // ==========================================================================
  function observeFadeUps() {
    const items = document.querySelectorAll(".fade-up");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    items.forEach((el) => observer.observe(el));
  }
})();
