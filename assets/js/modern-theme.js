/**
 * modern-theme.js
 * Portfolio pro upgrade — shared transformations for all 3 dark themes.
 * Handles: project tables → cards, skills → badges, typewriter, scroll animations.
 */
(function () {
  'use strict';

  /* ─── 1. PROJECT TABLES → CARDS ─────────────────────────────────────── */
  function transformProjectTables() {
    var container = document.querySelector('#projects .exp-container');
    if (!container) return;

    var tables = container.querySelectorAll('table');
    if (!tables.length) return;

    var cards = [];

    tables.forEach(function (table) {
      var rows = table.querySelectorAll('tr');
      if (rows.length < 1) return;

      // Row 0: number | project name
      var firstRowCells = rows[0].querySelectorAll('td');
      var numberText = firstRowCells[0] ? firstRowCells[0].innerText.trim() : '';
      var projectName = firstRowCells[1] ? firstRowCells[1].innerText.trim() : '';

      // Row 1: "Technologies" | tech list
      var techText = '';
      if (rows[1]) {
        var techCells = rows[1].querySelectorAll('td');
        techText = techCells[1] ? techCells[1].innerText.trim() : '';
      }

      // Row 2+: "Description" | description (may span multiple rows)
      var descText = '';
      for (var i = 2; i < rows.length; i++) {
        var descCells = rows[i].querySelectorAll('td');
        if (descCells[1]) {
          descText += descCells[1].innerText.trim() + ' ';
        } else if (descCells[0] && i > 2) {
          descText += descCells[0].innerText.trim() + ' ';
        }
      }
      descText = descText.trim();

      // Build tech tag chips
      var techChips = '';
      if (techText) {
        var techs = techText.split(',').map(function (t) { return t.trim(); }).filter(Boolean);
        var shown = techs.slice(0, 8);
        var hidden = techs.slice(8);
        techChips = shown.map(function (t) {
          return '<span class="tech-tag">' + escapeHtml(t) + '</span>';
        }).join('');
        if (hidden.length > 0) {
          // Hidden tags rendered in DOM, revealed on click
          var hiddenHtml = hidden.map(function (t) {
            return '<span class="tech-tag">' + escapeHtml(t) + '</span>';
          }).join('');
          techChips +=
            '<span class="tech-tags-overflow" style="display:none">' + hiddenHtml + '</span>' +
            '<span class="tech-tag tech-tag-more" role="button" tabindex="0">+' + hidden.length + ' more</span>';
        }
      }

      // Truncate description to ~280 chars for card preview
      var shortDesc = descText;
      var fullDesc = descText;
      var truncated = false;
      if (shortDesc.length > 280) {
        shortDesc = shortDesc.substring(0, 280).replace(/\s+\S*$/, '') + '…';
        truncated = true;
      }

      var card = '<div class="project-card reveal-card">' +
        '<div class="project-card-header">' +
        '<span class="proj-num">' + escapeHtml(numberText) + '</span>' +
        '<h3 class="proj-name">' + escapeHtml(projectName) + '</h3>' +
        '</div>' +
        (techChips ? '<div class="proj-tech-tags">' + techChips + '</div>' : '') +
        '<p class="proj-desc">' +
        (truncated
          ? escapeHtml(shortDesc) + ' <a class="proj-read-more" href="#">read more</a>'
          : escapeHtml(shortDesc)) +
        '</p>' +
        (truncated ? '<p class="proj-desc-full" style="display:none">' + escapeHtml(fullDesc) + ' <a class="proj-read-less" href="#">show less</a></p>' : '') +
        '</div>';

      cards.push({ table: table, cardHtml: card });
    });

    // Build the card grid HTML
    var gridHtml = '<div class="project-cards-grid">' +
      cards.map(function (c) { return c.cardHtml; }).join('') +
      '</div>';

    // Wipe the entire container (removes tables AND any foster-parented <p> orphans
    // that the browser may have placed outside the tables due to malformed Word HTML)
    container.innerHTML = gridHtml;

    var grid = container.querySelector('.project-cards-grid');

    // Event delegation for all card interactions
    grid.addEventListener('click', function (e) {
      // Description expand/collapse
      if (e.target.classList.contains('proj-read-more')) {
        e.preventDefault();
        var card = e.target.closest('.project-card');
        card.querySelector('.proj-desc').style.display = 'none';
        card.querySelector('.proj-desc-full').style.display = '';
      }
      if (e.target.classList.contains('proj-read-less')) {
        e.preventDefault();
        var card = e.target.closest('.project-card');
        card.querySelector('.proj-desc').style.display = '';
        card.querySelector('.proj-desc-full').style.display = 'none';
      }
      // Tech tags expand
      if (e.target.classList.contains('tech-tag-more')) {
        e.preventDefault();
        var tagsRow = e.target.closest('.proj-tech-tags');
        var overflow = tagsRow.querySelector('.tech-tags-overflow');
        if (overflow) {
          // 'contents' makes the span invisible to layout so its
          // child .tech-tag elements slot directly into the flex row
          overflow.style.display = 'contents';
          e.target.style.display = 'none';
        }
      }
    });
  }

  /* ─── 2. SKILLS → TECH BADGE CHIPS ──────────────────────────────────── */
  function transformSkillBars() {
    var skillBars = document.querySelectorAll('.skill-bar-container');
    if (!skillBars.length) return;

    var badges = [];

    skillBars.forEach(function (bar) {
      var nameEl = bar.querySelector('.skill-name-container div');
      var skillName = nameEl ? nameEl.innerText.trim() : '';
      var levelSpan = bar.querySelector('.skill-bar');
      var levelClass = '';
      if (levelSpan) {
        var classes = levelSpan.className.split(' ');
        classes.forEach(function (c) { if (c.startsWith('level')) levelClass = c; });
      }
      var levelNum = parseInt(levelClass.replace('level', ''), 10) || 0;
      var tier = levelNum >= 60 ? 'hot' : (levelNum >= 40 ? 'mid' : 'learning');
      badges.push({ name: skillName, tier: tier, level: levelNum });
    });

    // Build badge grid
    var grid = document.createElement('div');
    grid.className = 'tech-badge-grid';
    grid.innerHTML = badges.map(function (b) {
      return '<div class="tech-badge tier-' + b.tier + '">' +
        '<span class="badge-name">' + escapeHtml(b.name) + '</span>' +
        '<span class="badge-level">' + b.level + '%</span>' +
        '</div>';
    }).join('');

    var firstBar = skillBars[0];
    firstBar.parentNode.insertBefore(grid, firstBar);
    skillBars.forEach(function (b) { b.parentNode && b.parentNode.removeChild(b); });
  }

  /* ─── 3. TYPEWRITER EFFECT ───────────────────────────────────────────── */
  function initTypewriter() {
    var el = document.querySelector('.hero-sub-heading, #home .contents > p');
    if (!el) return;

    var phrases = [
      el.innerText.trim(),
      'Building AI-powered enterprise solutions.',
      'Full-stack engineer. Agentic AI mindset.',
      'LangChain · FastAPI · Angular · Kubernetes.'
    ];

    var phraseIdx = 0;
    var charIdx = 0;
    var deleting = false;
    var pauseCounter = 0;
    var PAUSE = 60; // ticks to pause at full phrase

    el.innerText = '';
    el.style.borderRight = '2px solid currentColor';
    el.style.paddingRight = '3px';

    function tick() {
      var current = phrases[phraseIdx];
      if (!deleting && charIdx <= current.length) {
        el.innerText = current.substring(0, charIdx);
        charIdx++;
        if (charIdx > current.length) {
          pauseCounter = PAUSE;
          deleting = true;
        }
        setTimeout(tick, 45);
      } else if (deleting && charIdx >= 0) {
        if (pauseCounter > 0) {
          pauseCounter--;
          setTimeout(tick, 20);
          return;
        }
        el.innerText = current.substring(0, charIdx);
        charIdx--;
        if (charIdx < 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
          charIdx = 0;
        }
        setTimeout(tick, 25);
      }
    }

    setTimeout(tick, 800);
  }

  /* ─── 4. SCROLL-REVEAL ANIMATIONS (replaces WOW.js) ─────────────────── */
  function initScrollReveal() {
    // Remove WOW classes that might interfere
    document.querySelectorAll('[class*="wow"]').forEach(function (el) {
      el.style.visibility = 'visible';
      el.style.animationName = 'none';
    });

    var targets = document.querySelectorAll(
      '.project-card, .tech-badge, .timeline li .content-text, ' +
      '#about .img-thumb, #about .profile-wrapper, ' +
      '.section-title, .achievements-item, .achievement-content'
    );

    targets.forEach(function (el, i) {
      el.classList.add('scroll-hidden');
      el.style.transitionDelay = Math.min(i % 6, 5) * 0.08 + 's';
    });

    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.classList.add('scroll-visible'); });
      return;
    }

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('scroll-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    targets.forEach(function (el) { obs.observe(el); });
  }

  /* ─── 5. NAVBAR SCROLL BEHAVIOUR ────────────────────────────────────── */
  function initNavbar() {
    var navbar = document.querySelector('.navbar');
    if (!navbar) return;
    window.addEventListener('scroll', function () {
      if (window.scrollY > 60) {
        navbar.classList.add('nav-scrolled');
      } else {
        navbar.classList.remove('nav-scrolled');
      }
    }, { passive: true });
  }

  /* ─── 6. HERO PARTICLE CANVAS (V3 only — detect via body class) ──────── */
  function initParticles() {
    var hero = document.querySelector('#home.particles-hero');
    if (!hero) return;

    var canvas = document.createElement('canvas');
    canvas.id = 'particles-canvas';
    canvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:1;';
    hero.style.position = 'relative';
    hero.insertBefore(canvas, hero.firstChild);

    var ctx = canvas.getContext('2d');
    var dots = [];
    var NUM = 80;

    function resize() {
      canvas.width = hero.offsetWidth;
      canvas.height = hero.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    for (var i = 0; i < NUM; i++) {
      dots.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.5 + 0.5,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        alpha: Math.random() * 0.5 + 0.2
      });
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      dots.forEach(function (d) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0) d.x = canvas.width;
        if (d.x > canvas.width) d.x = 0;
        if (d.y < 0) d.y = canvas.height;
        if (d.y > canvas.height) d.y = 0;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245,158,11,' + d.alpha + ')';
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ─── UTILITY ────────────────────────────────────────────────────────── */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ─── INIT ───────────────────────────────────────────────────────────── */
  function init() {
    transformProjectTables();
    transformSkillBars();
    initTypewriter();
    initScrollReveal();
    initNavbar();
    initParticles();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
