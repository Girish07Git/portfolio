/* ============================================================
   Girish Portfolio — Interactive JavaScript
   ============================================================ */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Dynamic footer year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* -------------------- 1. HEADER & SCROLL PROGRESS -------------------- */
  const header = document.getElementById("header");
  const scrollProgress = document.getElementById("scrollProgress");

  const updateScrollUI = () => {
    const scrollY = window.scrollY;
    header?.classList.toggle("scrolled", scrollY > 24);

    if (scrollProgress) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (scrollY / maxScroll) * 100) : 0;
      scrollProgress.style.width = `${pct}%`;
    }
  };

  updateScrollUI();
  window.addEventListener("scroll", updateScrollUI, { passive: true });

  /* -------------------- 2. MOBILE NAVIGATION -------------------- */
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  const closeMenu = () => {
    if (!navToggle || !navLinks) return;
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navLinks.classList.remove("open");
    document.body.classList.remove("menu-open");
  };

  navToggle?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("menu-open", isOpen);
  });

  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navLinks?.classList.contains("open")) {
      closeMenu();
    }
  });

  /* -------------------- 3. ACTIVE NAV LINK HIGHLIGHT -------------------- */
  const sections = document.querySelectorAll("main section[id]");
  const navItems = document.querySelectorAll(".nav-link");

  if ("IntersectionObserver" in window && sections.length && navItems.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navItems.forEach((item) => {
              item.classList.toggle("active", item.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  }

  /* -------------------- 4. HERO TYPEWRITER EFFECT -------------------- */
  const typedEl = document.getElementById("typedRole");
  const roles = [
    "Full-Stack Developer",
    "UI / UX Engineer",
    "Creative Problem Solver",
    "Open-Source Builder",
  ];

  if (typedEl && !prefersReducedMotion) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let isDeleting = true;

    const tick = () => {
      const current = roles[roleIdx];
      let delay = 85;

      if (isDeleting) {
        charIdx--;
        typedEl.textContent = current.slice(0, charIdx);
        delay = 42;
        if (charIdx === 0) {
          isDeleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          delay = 320;
        }
      } else {
        charIdx++;
        typedEl.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          isDeleting = true;
          delay = 1900;
        }
      }

      window.setTimeout(tick, delay);
    };

    window.setTimeout(tick, 1800);
  }

  /* -------------------- 5. HERO PARTICLE CONSTELLATION -------------------- */
  const canvas = document.getElementById("heroCanvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    const heroSection = document.getElementById("home");
    let width = 0;
    let height = 0;
    let particles = [];
    const mouse = { x: null, y: null, radius: 130 };
    let rafId = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = heroSection.clientWidth;
      height = heroSection.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(62, Math.max(24, Math.floor((width * height) / 22000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.6 + 0.8,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(94, 234, 212, 0.5)";
        ctx.fill();

        // Connect nearby nodes
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(94, 234, 212, ${(1 - dist / 130) * 0.14})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        // Connect subtly to cursor
        if (mouse.x !== null && mouse.y !== null) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < mouse.radius) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(129, 140, 248, ${(1 - dist / mouse.radius) * 0.28})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    heroSection.addEventListener("mousemove", (e) => {
      const rect = heroSection.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    heroSection.addEventListener("mouseleave", () => {
      mouse.x = null;
      mouse.y = null;
    });

    window.addEventListener("resize", resize);
    resize();
    draw();

    // Pause animation when tab is hidden
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        draw();
      }
    });
  }

  /* -------------------- 6. SCROLL REVEAL & STAT COUNTERS -------------------- */
  const revealItems = document.querySelectorAll(".reveal");

  const animateCount = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";
    if (prefersReducedMotion || !target) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1200;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            entry.target.querySelectorAll?.(".stat-value[data-count]").forEach(animateCount);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach((el, idx) => {
      // Subtle stagger for hero elements
      if (el.closest(".hero")) {
        el.style.transitionDelay = `${Math.min(idx * 70, 350)}ms`;
      }
      revealObserver.observe(el);
    });
  } else {
    revealItems.forEach((el) => el.classList.add("in-view"));
  }

  /* -------------------- 7. CATEGORY FILTERS -------------------- */
  const bindFilter = (tabsContainerId, gridId) => {
    const container = document.getElementById(tabsContainerId);
    const grid = document.getElementById(gridId);
    if (!container || !grid) return;

    const buttons = container.querySelectorAll(".filter-tab");
    const cards = grid.querySelectorAll("[data-category]");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;

        buttons.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-selected", String(isActive));
        });

        cards.forEach((card) => {
          const matches = filter === "all" || card.dataset.category === filter;
          card.classList.toggle("is-hidden", !matches);
          if (matches) {
            // Ensure revealed cards stay visible after filtering
            card.classList.add("in-view");
          }
        });
      });
    });
  };

  bindFilter("skillFilters", "skillsGrid");
  bindFilter("projectFilters", "projectsGrid");

  /* -------------------- 8. PROJECT SPOTLIGHT HOVER -------------------- */
  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  /* -------------------- 9. PROJECT CASE-STUDY MODAL -------------------- */
  const projectData = {
    "ngo-management": {
      meta: "Python / Flask · 2026",
      title: "NGO Management System",
      desc: "A full-stack Flask 3.1.2 web application and admin CMS built to manage an NGO's public website, projects, media coverage, press releases, galleries, videos, and organizational records.",
      highlights: [
        "Admin dashboard with CRUD flows for projects, galleries, videos, press releases, and media coverage",
        "Dynamic site management for banners, vision, core values, initiatives, programs, statistics, story, and team",
        "Authentication system backed by SQLite databases (ngo.db & student.db) and Gunicorn deployment config",
      ],
      tags: ["Flask 3.1.2", "Python", "SQLite", "HTML/CSS", "JavaScript", "Gunicorn"],
      live: "",
      source: "https://github.com/Girish07Git/NGO-Management-System",
    },
    "ngo-projects": {
      meta: "Web App · 2026",
      title: "NGO Project Management",
      desc: "A streamlined Flask web application focused on managing NGO projects, project details, images, and media content with user authentication.",
      highlights: [
        "Dedicated project and media management dashboards (add, edit, and view details)",
        "Login, registration, and forgot-password flows for team access",
        "Lightweight Python backend paired with SQLite (ngo.db) and server-rendered HTML templates",
      ],
      tags: ["Python", "Flask", "SQLite", "HTML"],
      live: "",
      source: "https://github.com/Girish07Git/ngo-project-management-system",
    },
    "internship-project": {
      meta: "Python / Flask · 2026",
      title: "Budget & CMS Internship App",
      desc: "A Python & Flask internship web application combining a budget planner flow with user account management and customizable homepage/content sections.",
      highlights: [
        "Interactive budget entry and calculated result views (budget.html & budget_result.html)",
        "Full authentication templates including login, registration, and forgot-password recovery",
        "Admin management screens for home, about, sliders, features, and statistics backed by users.db",
      ],
      tags: ["Python", "Flask", "SQLite", "HTML"],
      live: "",
      source: "https://github.com/Girish07Git/internship-project",
    },
    "python-internship": {
      meta: "Python / Flask · 2026",
      title: "Python Internship 2026",
      desc: "Repository documenting the 2026 Python internship Flask web application, including backend routing, templates, static stylesheets, and SQLite data stores.",
      highlights: [
        "Structured Flask project layout with app.py, templates/, static/, and requirements.txt",
        "Multi-database integration using ngo.db and student.db",
        "Clean HTML & CSS frontend built for hands-on full-stack practice",
      ],
      tags: ["Python", "Flask", "HTML", "CSS", "SQLite"],
      live: "",
      source: "https://github.com/Girish07Git/python-internship-2026",
    },
    "fresher-jobs": {
      meta: "Frontend / UI · 2025",
      title: "Fresher Job Finder",
      desc: "A multi-page frontend web portal designed to help freshers explore job opportunities, complete applications, and access login and signup pages.",
      highlights: [
        "Includes landing pages (index1.html, index2.html), job application page (apply.html), and auth views",
        "Embedded video asset support for engaging landing visuals",
        "Lightweight static HTML structure that loads quickly in any browser",
      ],
      tags: ["HTML5", "CSS", "Multi-page UI"],
      live: "",
      source: "https://github.com/Girish07Git/fresher-job-finder-",
    },
    portfolio: {
      meta: "Frontend / UI · 2026",
      title: "Developer Portfolio Website",
      desc: "This modern dark-theme portfolio website created for Girish using pure HTML, CSS, and vanilla JavaScript with zero framework dependencies.",
      highlights: [
        "Animated hero with cursor-reactive particle constellation canvas and role typewriter",
        "Filterable Skills and Featured Projects sections with accessible detail modals",
        "Fully responsive layout, scroll-reveal animations, and validated Contact form",
      ],
      tags: ["HTML5", "CSS3", "JavaScript", "Canvas"],
      live: "#home",
      source: "https://github.com/Girish07Git/portfolio",
    },
  };

  const modal = document.getElementById("projectModal");
  const modalClose = document.getElementById("modalClose");
  const modalMeta = document.getElementById("modalMeta");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalHighlights = document.getElementById("modalHighlights");
  const modalTags = document.getElementById("modalTags");
  const modalLive = document.getElementById("modalLive");
  const modalSource = document.getElementById("modalSource");
  let lastTrigger = null;

  const openModal = (key, trigger) => {
    const data = projectData[key];
    if (!data || !modal) return;

    lastTrigger = trigger || document.activeElement;
    modalMeta.textContent = data.meta;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;

    modalHighlights.innerHTML = "";
    data.highlights.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      modalHighlights.appendChild(li);
    });

    modalTags.innerHTML = "";
    data.tags.forEach((tag) => {
      const span = document.createElement("span");
      span.textContent = tag;
      modalTags.appendChild(span);
    });

    if (data.live) {
      modalLive.href = data.live;
      modalLive.style.display = "";
      modalLive.target = data.live.startsWith("#") ? "" : "_blank";
    } else {
      modalLive.style.display = "none";
    }
    modalSource.href = data.source;

    modal.hidden = false;
    document.body.classList.add("modal-open");
    modalClose?.focus();
  };

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    lastTrigger?.focus?.();
  };

  document.querySelectorAll(".open-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".project-card");
      if (card) openModal(card.dataset.project, btn);
    });
  });

  modalLive?.addEventListener("click", () => {
    if (modalLive.getAttribute("href")?.startsWith("#")) closeModal();
  });

  modalClose?.addEventListener("click", closeModal);

  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) {
      closeModal();
    }
  });

  /* -------------------- 10. TOAST & COPY EMAIL -------------------- */
  const toast = document.getElementById("toast");
  let toastTimer = null;

  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  };

  const copyBtn = document.getElementById("copyEmailBtn");
  const emailVal = document.getElementById("emailValue");

  copyBtn?.addEventListener("click", async () => {
    const email = emailVal?.textContent?.trim();
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
      showToast("Email copied to clipboard");
    } catch {
      // Fallback for non-HTTPS local file previews
      const ta = document.createElement("textarea");
      ta.value = email;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast("Email copied to clipboard");
    }
  });

  /* -------------------- 11. CONTACT FORM VALIDATION -------------------- */
  const form = document.getElementById("contactForm");
  const submitBtn = document.getElementById("submitBtn");
  const formStatus = document.getElementById("formStatus");

  const setError = (fieldId, msg) => {
    const input = document.getElementById(fieldId);
    const err = document.getElementById(`${fieldId}Error`);
    input?.classList.toggle("invalid", Boolean(msg));
    if (err) err.textContent = msg;
  };

  const validateField = (fieldId) => {
    const el = document.getElementById(fieldId);
    if (!el) return true;
    const val = el.value.trim();

    if (!val) {
      setError(fieldId, "This field is required.");
      return false;
    }

    if (fieldId === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setError(fieldId, "Please enter a valid email address.");
      return false;
    }

    if (fieldId === "message" && val.length < 10) {
      setError(fieldId, "Please write at least 10 characters.");
      return false;
    }

    setError(fieldId, "");
    return true;
  };

  ["name", "email", "subject", "message"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", () => validateField(id));
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (formStatus) {
      formStatus.textContent = "";
      formStatus.className = "form-status";
    }

    const ok = ["name", "email", "subject", "message"].map(validateField).every(Boolean);
    if (!ok) {
      if (formStatus) {
        formStatus.textContent = "Please fix the highlighted fields above.";
        formStatus.classList.add("error");
      }
      return;
    }

    // Simulated submission — replace with Formspree, EmailJS, or your API endpoint
    const label = submitBtn?.querySelector(".btn-label");
    if (submitBtn) submitBtn.disabled = true;
    if (label) label.textContent = "Sending...";

    window.setTimeout(() => {
      if (submitBtn) submitBtn.disabled = false;
      if (label) label.textContent = "Send Message";
      form.reset();
      if (formStatus) {
        formStatus.textContent = "Thanks for reaching out! Your message has been queued (demo mode).";
        formStatus.classList.add("success");
      }
      showToast("Message sent successfully");
    }, 900);
  });
})();
