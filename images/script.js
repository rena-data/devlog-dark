/**
 * DevLog Dark — Tistory Skin Script
 * Dark/Light mode toggle, Mobile sidebar, Visitor chart, TOC, Shortcuts, Cat follower
 */

(() => {
  'use strict';

  const html = document.documentElement;

  // ===== Canonical URL =====
  if (!document.querySelector('link[rel="canonical"]')) {
    const link = document.createElement('link');
    link.rel = 'canonical';
    link.href = location.origin + location.pathname;
    document.head.appendChild(link);
  }

  // ===== Visitor Chart — Custom Chart.js (using Tistory's chartData) =====
  let visitorChart = null;

  function getChartColors() {
    const cs = getComputedStyle(html);
    const accent = cs.getPropertyValue('--accent').trim() || '#7c3aed';
    const accentLt = cs.getPropertyValue('--accent-light').trim() || '#a78bfa';
    const fillAbove = accentLt.includes('rgb')
      ? accentLt.replace(')', ',0.15)').replace('rgb', 'rgba')
      : `${accent}1A`;
    return {
      accent,
      accentLt,
      fillAbove,
      textMuted: cs.getPropertyValue('--text-muted').trim() || '#6b7280',
      borderLight: cs.getPropertyValue('--border-light').trim() || '#2d333b',
      bgCard: cs.getPropertyValue('--bg-card').trim() || '#1c2333',
    };
  }

  function updateVisitorChartTheme() {
    if (!visitorChart) return;
    const c = getChartColors();
    const ds = visitorChart.data.datasets[0];
    ds.borderColor = c.accentLt;
    ds.pointBackgroundColor = c.accent;
    ds.pointBorderColor = c.accentLt;
    ds.pointHoverBackgroundColor = c.accent;
    ds.pointHoverBorderColor = c.accentLt;
    ds.fill.above = c.fillAbove;

    const { scales, plugins } = visitorChart.options;
    scales.y.grid.color = c.borderLight;
    scales.y.ticks.color = c.textMuted;
    scales.x.ticks.color = c.textMuted;
    plugins.tooltip.backgroundColor = c.bgCard;
    plugins.tooltip.titleColor = c.textMuted;
    plugins.tooltip.bodyColor = c.accentLt;
    plugins.tooltip.borderColor = c.borderLight;

    visitorChart.update('none');
  }

  function createVisitorChart() {
    const canvas = document.getElementById('visitorChartCustom');
    const data = window.chartData;
    if (!canvas || typeof Chart === 'undefined' || !data?.length) return false;

    const c = getChartColors();
    let prevMon = -1;
    const xLabels = data.map((d, i) => {
      const dt = new Date(d.timestamp);
      const mon = dt.getMonth() + 1;
      const day = dt.getDate();
      const label = i === 0 || mon !== prevMon ? `${mon}/${day}` : `${day}`;
      prevMon = mon;
      return label;
    });

    visitorChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: xLabels,
        datasets: [{
          data: data.map((d) => d.count),
          borderColor: c.accentLt,
          borderWidth: 2,
          pointStyle: 'circle',
          pointRadius: 3,
          pointBackgroundColor: c.accent,
          pointBorderColor: c.accentLt,
          pointBorderWidth: 2,
          pointHoverRadius: 4,
          pointHoverBorderWidth: 2,
          pointHoverBackgroundColor: c.accent,
          pointHoverBorderColor: c.accentLt,
          fill: { target: 'origin', above: c.fillAbove },
          tension: 0.3,
        }],
      },
      options: {
        maintainAspectRatio: false,
        devicePixelRatio: 2,
        interaction: { mode: 'index', intersect: false },
        scales: {
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: c.borderLight },
            ticks: { color: c.textMuted, font: { size: 9 }, precision: 0, maxTicksLimit: 4 },
          },
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: { color: c.textMuted, font: { size: 9 } },
          },
        },
        layout: { padding: { left: 2, right: 6, bottom: 0, top: 4 } },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: c.bgCard,
            titleColor: c.textMuted,
            bodyColor: c.accentLt,
            borderColor: c.borderLight,
            borderWidth: 1,
            titleFont: { size: 10 },
            bodyFont: { size: 12, weight: '600' },
            padding: 8,
            displayColors: false,
            callbacks: {
              title: (ctx) => ctx[0].label,
              label: (ctx) => `${ctx.parsed.y} visitors`,
            },
          },
        },
      },
    });
    return true;
  }

  let chartAttempts = 0;
  const chartTimer = setInterval(() => {
    if (createVisitorChart() || ++chartAttempts > 20) clearInterval(chartTimer);
  }, 250);

  // ===== Dark / Light Mode Toggle (initial theme set in <head>) =====
  const STORAGE_KEY = 'devlog-theme';
  const toggleBtn = document.getElementById('themeToggle');

  function setTheme(theme) {
    html.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {}
    updateVisitorChartTheme();
  }

  toggleBtn?.addEventListener('click', () => {
    setTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  // ===== Mobile Sidebar Toggle =====
  const sidebarToggle = document.getElementById('mobileSidebarToggle');
  const sidebarLeft = document.querySelector('.sidebar-left');
  const overlay = document.getElementById('mobileOverlay');

  function setSidebarOpen(open) {
    sidebarLeft?.classList.toggle('open', open);
    overlay?.classList.toggle('active', open);
    if (sidebarToggle) {
      sidebarToggle.setAttribute('aria-expanded', String(open));
      sidebarToggle.innerHTML = `<i class="fa-solid ${open ? 'fa-xmark' : 'fa-bars'}"></i>`;
    }
  }

  sidebarToggle?.addEventListener('click', () => {
    setSidebarOpen(!sidebarLeft?.classList.contains('open'));
  });
  overlay?.addEventListener('click', () => setSidebarOpen(false));
  sidebarLeft?.addEventListener('click', (e) => {
    if (e.target.closest('a')) setSidebarOpen(false);
  });

  // ===== Profile Links — auto icon mapping =====
  const iconMap = {
    newpost: 'fa-solid fa-pen-to-square',
    manage: 'fa-solid fa-gear',
    linkedin: 'fa-brands fa-linkedin-in',
    github: 'fa-brands fa-github',
    instagram: 'fa-brands fa-instagram',
    facebook: 'fa-brands fa-facebook-f',
    twitter: 'fa-brands fa-x-twitter',
    youtube: 'fa-brands fa-youtube',
    tistory: 'fa-solid fa-blog',
    mail: 'fa-solid fa-envelope',
    email: 'fa-solid fa-envelope',
  };
  const iconEntries = Object.entries(iconMap);

  document.querySelectorAll('.profile-links a').forEach((link) => {
    const href = (link.href || '').toLowerCase();
    const title = (link.title || link.textContent || '').toLowerCase();
    const found = iconEntries.find(([k]) => href.includes(k) || title.includes(k));
    link.innerHTML = `<i class="${found ? found[1] : 'fa-solid fa-link'}"></i>`;
  });

  // ===== Scroll Buttons (Top / Bottom) =====
  document.getElementById('backToTop')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  document.getElementById('backToBottom')?.addEventListener('click', () => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  });

  // ===== Post Manage Dropdown =====
  const manageBtn = document.getElementById('postManageBtn');
  const manageMenu = document.getElementById('postManageMenu');

  function closeManageMenu() {
    if (!manageMenu || !manageBtn) return;
    manageMenu.classList.remove('open');
    manageBtn.setAttribute('aria-expanded', 'false');
  }

  if (manageBtn && manageMenu) {
    const entryId = window.T?.entryInfo?.entryId ?? null;
    const blogUrl = window.TistoryBlog?.url || '';
    const isOwner = window.T?.config?.ROLE === 'owner';

    if (isOwner && entryId) {
      const editLink = document.getElementById('postEditLink');
      if (editLink) editLink.href = `${blogUrl}/manage/newpost/${entryId}?type=post`;

      document.getElementById('postPrivateLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        if (!confirm('이 글을 비공개로 변경하시겠습니까?')) return;
        fetch(`${blogUrl}/manage/post/visibility.json`, {
          method: 'POST',
          body: new URLSearchParams({ entryId: String(entryId), visibility: '0' }),
        }).then(() => location.reload());
      });

      document.getElementById('postDeleteLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        if (confirm('이 글을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
          location.href = `${blogUrl}/manage/post/delete/${entryId}`;
        }
      });

      manageBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = manageMenu.classList.toggle('open');
        manageBtn.setAttribute('aria-expanded', String(isOpen));
      });

      document.addEventListener('click', closeManageMenu);
    } else {
      const postManage = document.getElementById('postManage');
      if (postManage) postManage.style.display = 'none';
    }
  }

  // ===== Single Post Body (shared ref) =====
  const singleBody = document.querySelector('.post-single .post-body');

  // ===== Reading Progress Bar (single post only) =====
  const progressBar = document.getElementById('readingProgress');
  if (progressBar && singleBody) {
    window.addEventListener('scroll', () => {
      const rect = singleBody.getBoundingClientRect();
      const scrolled = -rect.top + window.innerHeight * 0.3;
      const pct = Math.min(Math.max((scrolled / singleBody.scrollHeight) * 100, 0), 100);
      progressBar.style.width = `${pct}%`;
    }, { passive: true });
  }

  // ===== Code Block Copy Button =====
  document.querySelectorAll('.post-body pre').forEach((pre) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy-btn';
    btn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
    btn.addEventListener('click', () => {
      const text = (pre.querySelector('code') || pre).textContent;
      navigator.clipboard.writeText(text).then(() => {
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
        setTimeout(() => {
          btn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
        }, 1500);
      });
    });
    pre.appendChild(btn);
  });

  // ===== TOC Auto Generation + Floating =====
  if (singleBody) {
    const tocContainer = document.getElementById('tocContainer');
    const headings = singleBody.querySelectorAll('h2, h3');

    if (tocContainer && headings.length >= 2) {
      const tocTitle = document.createElement('strong');
      tocTitle.className = 'toc-title';
      tocTitle.textContent = 'Table of Contents';

      const tocList = document.createElement('ol');
      tocList.className = 'toc-list';

      const tocItems = [];
      headings.forEach((h, idx) => {
        const id = `toc-${idx}`;
        h.id = id;
        const li = document.createElement('li');
        if (h.tagName === 'H3') li.className = 'toc-h3';
        li.dataset.tocId = id;
        const a = document.createElement('a');
        a.href = `#${id}`;
        a.textContent = h.textContent;
        li.appendChild(a);
        tocList.appendChild(li);
        tocItems.push(li);
      });

      tocContainer.replaceChildren(tocTitle, tocList);
      tocContainer.classList.add('has-items');

      const tocTrigger = document.getElementById('tocTrigger');
      const postSingle = document.querySelector('.post-card.post-single');
      let tocHideTimer = null;

      function positionToc() {
        if (!tocTrigger || !postSingle) return;
        const { right } = postSingle.getBoundingClientRect();
        tocTrigger.style.left = `${right - 18}px`;
        tocContainer.style.left = `${right + 20}px`;
      }

      const showPanel = () => {
        clearTimeout(tocHideTimer);
        tocContainer.classList.add('toc-panel-open');
      };
      const hidePanel = () => {
        tocHideTimer = setTimeout(() => tocContainer.classList.remove('toc-panel-open'), 200);
      };

      tocTrigger?.addEventListener('mouseenter', showPanel);
      tocTrigger?.addEventListener('mouseleave', hidePanel);
      tocContainer.addEventListener('mouseenter', showPanel);
      tocContainer.addEventListener('mouseleave', hidePanel);

      positionToc();
      let resizeTimer;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(positionToc, 100);
      });

      window.addEventListener('scroll', () => {
        const bodyRect = singleBody.getBoundingClientRect();
        if (tocTrigger) {
          const visible = bodyRect.top < 200 && bodyRect.bottom > 300;
          tocTrigger.classList.toggle('toc-visible', visible);
          if (!visible) tocContainer.classList.remove('toc-panel-open');
        }

        let activeIdx = -1;
        headings.forEach((h, idx) => {
          if (h.getBoundingClientRect().top <= 100) activeIdx = idx;
        });
        tocItems.forEach((li, idx) => li.classList.toggle('toc-active', idx === activeIdx));
      }, { passive: true });
    }
  }

  // ===== Font Size Controls =====
  const fontInc = document.getElementById('fontIncrease');
  const fontDec = document.getElementById('fontDecrease');
  if (fontInc && fontDec && singleBody) {
    let currentSize = 15;
    fontInc.addEventListener('click', () => {
      if (currentSize < 22) singleBody.style.fontSize = `${++currentSize}px`;
    });
    fontDec.addEventListener('click', () => {
      if (currentSize > 12) singleBody.style.fontSize = `${--currentSize}px`;
    });
  }

  // ===== 분류 전체보기 → 전체 글 =====
  const catAllLink = document.querySelector('#category_0 a');
  if (catAllLink) {
    catAllLink.href = '/';
    catAllLink.innerHTML = catAllLink.innerHTML.replace('분류 전체보기', '전체 글');
  }
  const listTitle = document.querySelector('.list-title');
  if (listTitle) {
    listTitle.childNodes.forEach((node) => {
      if (node.nodeType === 3 && node.textContent.includes('분류 전체보기')) {
        node.textContent = node.textContent.replace('분류 전체보기', '전체 글');
      }
    });
  }

  // ===== Keyboard Shortcuts & Escape Handler =====
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (sidebarLeft?.classList.contains('open')) setSidebarOpen(false);
      if (manageMenu?.classList.contains('open')) closeManageMenu();
      return;
    }

    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
    if (e.ctrlKey || e.metaKey) return;

    if (e.key === '/') {
      e.preventDefault();
      const si = document.querySelector('.search-box input');
      if (si) {
        si.focus();
        si.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } else if (e.key === 't') {
      toggleBtn?.click();
    }
  });

  // ===== Share Buttons =====
  const pageUrl = encodeURIComponent(location.href);
  const pageTitle = encodeURIComponent(document.title);

  const copyBtn = document.getElementById('shareCopyUrl');
  copyBtn?.addEventListener('click', () => {
    navigator.clipboard.writeText(location.href).then(() => {
      copyBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
      setTimeout(() => { copyBtn.innerHTML = '<i class="fa-solid fa-link"></i>'; }, 1500);
    });
  });

  const shareUrls = {
    shareTwitter: `https://twitter.com/intent/tweet?url=${pageUrl}&text=${pageTitle}`,
    shareFacebook: `https://www.facebook.com/sharer/sharer.php?u=${pageUrl}`,
    shareLinkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${pageUrl}`,
    shareNaver: `https://blog.naver.com/openapi/share?url=${pageUrl}&title=${pageTitle}`,
  };
  Object.entries(shareUrls).forEach(([id, url]) => {
    const el = document.getElementById(id);
    if (el) el.href = url;
  });

  document.getElementById('shareKakao')?.addEventListener('click', (e) => {
    e.preventDefault();
    if (navigator.share) {
      navigator.share({ title: document.title, url: location.href });
    } else {
      window.open(
        `https://accounts.kakao.com/login?continue=https://sharer.kakao.com/talk/friends/picker/link?url=${pageUrl}`,
        '_blank',
        'width=600,height=500'
      );
    }
  });

  // ===== Badges: NEW first, HOT second (좌→우) =====
  const now = new Date();
  document.querySelectorAll('.post-list-item').forEach((item) => {
    const titleEl = item.querySelector('.post-title');
    if (!titleEl) return;

    let isNew = false;
    let isHot = false;

    item.querySelectorAll('.post-meta-item').forEach((meta) => {
      if (meta.querySelector('.fa-calendar')) {
        const parts = meta.textContent.trim().replace(/\./g, '-').replace(/\s/g, '').match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
        if (parts) {
          const diffDays = (now - new Date(parts[1], parts[2] - 1, parts[3])) / 86400000;
          if (diffDays <= 7 && diffDays >= 0) isNew = true;
        }
      }
      if (meta.querySelector('.fa-comment')) {
        const cnt = parseInt(meta.textContent.replace(/\D/g, ''), 10) || 0;
        if (cnt >= 5) isHot = true;
      }
    });

    const appendBadge = (cls, text) => {
      const span = document.createElement('span');
      span.className = cls;
      span.textContent = text;
      titleEl.appendChild(span);
    };
    if (isNew) appendBadge('new-badge', 'NEW');
    if (isHot) appendBadge('hot-badge', 'HOT');
  });

  // ===== SVG Cat Character Follower =====
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (!('ontouchstart' in window) && !reducedMotion) {
    const catEl = document.createElement('div');
    catEl.className = 'svg-cat';
    catEl.innerHTML =
      '<svg viewBox="0 0 64 50" width="64" height="50" xmlns="http://www.w3.org/2000/svg">' +
        '<path class="cat-tail" d="M54,22 Q62,14 58,6" fill="none" stroke="#E8922D" stroke-width="2.5" stroke-linecap="round"/>' +
        '<ellipse cx="38" cy="28" rx="16" ry="10" fill="#F4A030"/>' +
        '<ellipse cx="36" cy="31" rx="10" ry="5" fill="#FDE8B0"/>' +
        '<path d="M30,20 L32,25" stroke="#D4851C" stroke-width="1.5" stroke-linecap="round"/>' +
        '<path d="M36,19 L37,24" stroke="#D4851C" stroke-width="1.5" stroke-linecap="round"/>' +
        '<path d="M42,20 L42,25" stroke="#D4851C" stroke-width="1.5" stroke-linecap="round"/>' +
        '<rect class="cat-leg-bl" x="46" y="35" width="4" height="9" rx="2" fill="#E8922D"/>' +
        '<rect x="46" y="42" width="5" height="2.5" rx="1.2" fill="#FDE8B0"/>' +
        '<rect class="cat-leg-fl" x="26" y="35" width="4" height="9" rx="2" fill="#E8922D"/>' +
        '<rect x="25" y="42" width="5" height="2.5" rx="1.2" fill="#FDE8B0"/>' +
        '<rect class="cat-leg-br" x="50" y="35" width="4" height="9" rx="2" fill="#F4A030"/>' +
        '<rect x="50" y="42" width="5" height="2.5" rx="1.2" fill="#FDE8B0"/>' +
        '<rect class="cat-leg-fr" x="22" y="35" width="4" height="9" rx="2" fill="#F4A030"/>' +
        '<rect x="21" y="42" width="5" height="2.5" rx="1.2" fill="#FDE8B0"/>' +
        '<circle cx="16" cy="18" r="13" fill="#F4A030"/>' +
        '<path d="M12,6 L14,12" stroke="#D4851C" stroke-width="1.5" stroke-linecap="round"/>' +
        '<path d="M17,5.5 L17,11" stroke="#D4851C" stroke-width="1.5" stroke-linecap="round"/>' +
        '<path d="M22,7 L20,12" stroke="#D4851C" stroke-width="1.5" stroke-linecap="round"/>' +
        '<polygon points="5,12 3,1 12,8" fill="#F4A030"/>' +
        '<polygon points="6,10 5,4 10,8" fill="#FABD6E"/>' +
        '<polygon points="27,12 29,1 20,8" fill="#F4A030"/>' +
        '<polygon points="26,10 27,4 22,8" fill="#FABD6E"/>' +
        '<ellipse cx="10" cy="21" rx="5" ry="4" fill="#FDE8B0"/>' +
        '<ellipse cx="22" cy="21" rx="5" ry="4" fill="#FDE8B0"/>' +
        '<g class="cat-eyes-open">' +
          '<ellipse cx="11" cy="18" rx="3" ry="3.2" fill="white"/>' +
          '<ellipse cx="21" cy="18" rx="3" ry="3.2" fill="white"/>' +
          '<circle class="cat-pupil-l" cx="12" cy="18" r="2" fill="#2D2D2D"/>' +
          '<circle class="cat-pupil-r" cx="22" cy="18" r="2" fill="#2D2D2D"/>' +
          '<circle class="cat-highlight-l" cx="12.5" cy="17.2" r="0.7" fill="white"/>' +
          '<circle class="cat-highlight-r" cx="22.5" cy="17.2" r="0.7" fill="white"/>' +
        '</g>' +
        '<g class="cat-eyes-closed" style="display:none">' +
          '<path d="M8,18 Q11,20 14,18" fill="none" stroke="#2D2D2D" stroke-width="1.5" stroke-linecap="round"/>' +
          '<path d="M18,18 Q21,20 24,18" fill="none" stroke="#2D2D2D" stroke-width="1.5" stroke-linecap="round"/>' +
        '</g>' +
        '<ellipse cx="16" cy="22" rx="2" ry="1.5" fill="#F28C9A"/>' +
        '<path d="M16,23.5 Q13,26 11,24" fill="none" stroke="#C96A50" stroke-width="1" stroke-linecap="round"/>' +
        '<path d="M16,23.5 Q19,26 21,24" fill="none" stroke="#C96A50" stroke-width="1" stroke-linecap="round"/>' +
        '<line x1="1" y1="20" x2="8" y2="21" stroke="#D4851C" stroke-width="0.7"/>' +
        '<line x1="1" y1="23" x2="8" y2="23" stroke="#D4851C" stroke-width="0.7"/>' +
        '<line x1="24" y1="21" x2="31" y2="20" stroke="#D4851C" stroke-width="0.7"/>' +
        '<line x1="24" y1="23" x2="31" y2="23" stroke="#D4851C" stroke-width="0.7"/>' +
        '<text class="cat-zzz" x="28" y="6" font-size="7" font-weight="bold" fill="#F4A030" style="display:none">z</text>' +
      '</svg>';
    catEl.style.display = 'none';
    document.body.appendChild(catEl);

    const eyesOpen = catEl.querySelector('.cat-eyes-open');
    const eyesClosed = catEl.querySelector('.cat-eyes-closed');
    const catZzz = catEl.querySelector('.cat-zzz');
    const catTail = catEl.querySelector('.cat-tail');
    const pupilL = catEl.querySelector('.cat-pupil-l');
    const pupilR = catEl.querySelector('.cat-pupil-r');
    const hlL = catEl.querySelector('.cat-highlight-l');
    const hlR = catEl.querySelector('.cat-highlight-r');
    const legs = catEl.querySelectorAll('.cat-leg-fr, .cat-leg-bl');
    const legs2 = catEl.querySelectorAll('.cat-leg-fl, .cat-leg-br');

    let catX = -80, catY = -80, catTX = -80, catTY = -80;
    let facing = 1;
    let walkFrame = 0, walkTimer = 0;
    let catHasMoved = false;
    let catRafId = null;

    function animateSvgCat() {
      catX += (catTX - catX) * 0.07;
      catY += (catTY - catY) * 0.07;

      const toMouse = catTX - catX;
      if (toMouse < -2) facing = 1;
      else if (toMouse > 2) facing = -1;

      catEl.style.transform = `translate3d(${catX + 8}px, ${catY + 8}px, 0) scaleX(${facing})`;

      const dist = Math.abs(catTX - catX) + Math.abs(catTY - catY);
      const isIdle = dist < 2;

      eyesOpen.style.display = isIdle ? 'none' : '';
      eyesClosed.style.display = isIdle ? '' : 'none';
      catZzz.style.display = isIdle ? '' : 'none';

      if (!isIdle) {
        const headCX = catX + 8 + (facing === 1 ? 16 : 48);
        const headCY = catY + 8 + 18;
        const angle = Math.atan2(catTY - headCY, (catTX - headCX) * facing);
        const px = Math.cos(angle) * 1.2;
        const py = Math.sin(angle) * 1.2;
        pupilL.setAttribute('cx', 11 + px);
        pupilL.setAttribute('cy', 18 + py);
        pupilR.setAttribute('cx', 21 + px);
        pupilR.setAttribute('cy', 18 + py);
        hlL.setAttribute('cx', 11.5 + px);
        hlL.setAttribute('cy', 17.2 + py);
        hlR.setAttribute('cx', 21.5 + px);
        hlR.setAttribute('cy', 17.2 + py);
      }

      walkTimer++;
      if (walkTimer % 10 === 0) walkFrame = (walkFrame + 1) % 2;
      const shift = isIdle ? 0 : (walkFrame === 0 ? -2 : 2);
      legs.forEach((l) => l.setAttribute('y', 35 + shift));
      legs2.forEach((l) => l.setAttribute('y', 35 - shift));
      catTail.setAttribute('d', `M54,22 Q62,${isIdle ? 14 : (walkFrame === 0 ? 6 : 14)} 58,6`);

      if (isIdle) {
        catRafId = null;
      } else {
        catRafId = requestAnimationFrame(animateSvgCat);
      }
    }

    document.addEventListener('mousemove', (e) => {
      if (!catHasMoved) {
        catHasMoved = true;
        catX = e.clientX;
        catY = e.clientY;
        catEl.style.display = '';
      }
      catTX = e.clientX;
      catTY = e.clientY;
      if (!catRafId) catRafId = requestAnimationFrame(animateSvgCat);
    });
  }
})();
