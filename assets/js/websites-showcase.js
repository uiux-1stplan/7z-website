(() => {
  const root = document.querySelector('.z7-web-showcase');
  if (!root) return;

  const motionOff = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.querySelectorAll('[data-web-project]').forEach((project) => {
    project.querySelectorAll('[data-web-view]').forEach((button) => {
      button.addEventListener('click', () => {
        project.dataset.view = button.dataset.webView;
        project.querySelectorAll('[data-web-view]').forEach((item) => {
          item.setAttribute('aria-pressed', String(item === button));
        });
      });
    });
  });

  // Subtle, uniform playback speed (~1.2x)
  const SHOWCASE_PLAYBACK_RATE = 1.2;

  const loadVideo = (video) => {
    if (!video.src && video.dataset.webSrc) {
      video.src = video.dataset.webSrc;
      video.playbackRate = SHOWCASE_PLAYBACK_RATE;
      video.load();
    }
    video.playbackRate = SHOWCASE_PLAYBACK_RATE;
  };

  const playProject = (project) => {
    const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;
    const view = project.dataset.view || 'duo';
    project.querySelectorAll('video[data-web-src]').forEach((video) => {
      const isPhone = Boolean(video.closest('.ws-phone'));
      // Prevent duplicate video downloads on mobile devices
      if (isMobileViewport && !isPhone) {
        video.pause();
        return;
      }
      const visible = view === 'duo' || (view === 'mobile' ? isPhone : !isPhone);
      if (!visible) {
        video.pause();
        return;
      }
      const vp = video.closest('.ws-browser__viewport, .ws-phone__viewport');
      if (vp && vp.classList.contains('is-loading')) return;
      loadVideo(video);
      if (!motionOff) {
        video.playbackRate = SHOWCASE_PLAYBACK_RATE;
        video.play().then(() => {
          video.playbackRate = SHOWCASE_PLAYBACK_RATE;
        }).catch(() => {});
      }
    });
  };

  // Ensure playbackRate sticks on all video events & reliable looping
  root.querySelectorAll('video').forEach((video) => {
    video.loop = true;
    video.playbackRate = SHOWCASE_PLAYBACK_RATE;
    video.addEventListener('play', () => { video.playbackRate = SHOWCASE_PLAYBACK_RATE; });
    video.addEventListener('loadedmetadata', () => { video.playbackRate = SHOWCASE_PLAYBACK_RATE; });
    video.addEventListener('timeupdate', () => {
      if (video.playbackRate !== SHOWCASE_PLAYBACK_RATE) {
        video.playbackRate = SHOWCASE_PLAYBACK_RATE;
      }
    });
    video.addEventListener('ended', () => {
      const project = video.closest('[data-web-project]');
      const playBtn = project ? project.querySelector('[data-web-playback]') : null;
      if (!playBtn || playBtn.getAttribute('aria-pressed') !== 'true') {
        video.currentTime = 0;
        video.playbackRate = SHOWCASE_PLAYBACK_RATE;
        video.play().catch(() => {});
      }
    });
  });

  const allProjects = [...root.querySelectorAll('[data-web-project]')];
  let activeProject = allProjects[0] || null;

  const setActiveProject = (target) => {
    activeProject = target;
    allProjects.forEach((proj) => {
      const isActive = proj === target;
      proj.setAttribute('data-ws-active', isActive ? 'true' : 'false');
      if (!isActive) {
        proj.querySelectorAll('video').forEach((v) => v.pause());
      }
    });
    if (target) {
      const playBtn = target.querySelector('[data-web-playback]');
      if (!playBtn || playBtn.getAttribute('aria-pressed') !== 'true') {
        playProject(target);
      }
    }
  };

  if ('IntersectionObserver' in window) {
    const projectObserver = new IntersectionObserver((entries) => {
      let best = null;
      let bestRatio = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          entry.target.querySelectorAll('video').forEach((video) => video.pause());
        } else if (entry.intersectionRatio > bestRatio) {
          bestRatio = entry.intersectionRatio;
          best = entry.target;
        }
      });
      if (best) setActiveProject(best);
    }, { rootMargin: '-10% 0px -10% 0px', threshold: [0.05, 0.25, 0.5] });
    allProjects.forEach((project) => projectObserver.observe(project));
  } else {
    setActiveProject(activeProject);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      allProjects.forEach((p) => p.querySelectorAll('video').forEach((v) => v.pause()));
    } else if (activeProject) {
      setActiveProject(activeProject);
    }
  });

  root.querySelectorAll('[data-web-view]').forEach((button) => {
    button.addEventListener('click', () => {
      const project = button.closest('[data-web-project]');
      if (project && project.getBoundingClientRect().top < innerHeight && project.getBoundingClientRect().bottom > 0) playProject(project);
    });
  });

  const stages = root.querySelectorAll('[data-web-stage]');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (!motionOff && finePointer.matches) {
    stages.forEach((stage) => {
      let frame = 0;
      stage.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const rect = stage.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width;
          const y = (event.clientY - rect.top) / rect.height;
          // Dynamic lighting & 3D perspective tilt
          stage.style.setProperty('--ws-glow-x', `${(x * 100).toFixed(1)}%`);
          stage.style.setProperty('--ws-glow-y', `${(y * 100).toFixed(1)}%`);
          stage.style.setProperty('--ws-tilt-x', `${((0.5 - y) * 4.8).toFixed(2)}deg`);
          stage.style.setProperty('--ws-tilt-y', `${((x - 0.5) * 5.6).toFixed(2)}deg`);
          stage.style.setProperty('--ws-glow-alpha', '0.38');
        });
      });
      stage.addEventListener('pointerleave', () => {
        stage.style.setProperty('--ws-glow-x', '50%');
        stage.style.setProperty('--ws-glow-y', '46%');
        stage.style.setProperty('--ws-tilt-x', '0deg');
        stage.style.setProperty('--ws-tilt-y', '0deg');
        stage.style.setProperty('--ws-glow-alpha', '0.18');
      });
    });
  }

  const projectLinks = [...root.querySelectorAll('.ws-project-nav a[href^="#"]')];
  if ('IntersectionObserver' in window && projectLinks.length) {
    const linksById = new Map(projectLinks.map((link) => [link.hash.slice(1), link]));
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const link = linksById.get(entry.target.id);
        if (link && entry.isIntersecting) {
          projectLinks.forEach((item) => item.removeAttribute('aria-current'));
          link.setAttribute('aria-current', 'location');
        }
      });
    }, { rootMargin: '-22% 0px -58% 0px', threshold: 0 });
    root.querySelectorAll('[data-web-project]').forEach((project) => navObserver.observe(project));
  }

  root.querySelectorAll('[data-web-playback]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const project = btn.closest('[data-web-project]');
      if (!project) return;
      const isPaused = btn.getAttribute('aria-pressed') === 'true';
      const videos = [...project.querySelectorAll('video[data-web-src]')];
      if (isPaused) {
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = 'PAUSE';
        playProject(project);
      } else {
        btn.setAttribute('aria-pressed', 'true');
        btn.textContent = 'PLAY';
        videos.forEach((v) => v.pause());
      }
    });
  });

  // Unified 7Z Project Reel chapters (Ercan -> Elcon -> SCMC)
  const reel = root.querySelector('#project-reel');
  if (reel) {
    const CHAPTERS = {
      ercan: {
        index: '01',
        toplineLeft: '01 / PRIVATE CLIENT WEBSITE',
        toplineRight: 'CONTRACTING · SAUDI ARABIA',
        kicker: 'CLARITY BUILT INTO EVERY DETAIL',
        title: 'ERCAN',
        desc: 'A confident digital presence for a company shaping ambitious places. Clear pathways, considered rhythm and a visual language built around trust.',
        live: 'https://www.ercanco.com/',
        address: 'ercanco.com',
        desktopPoster: '/media/website-portfolio/ercan-desktop.webp',
        desktopSrc: '/media/website-portfolio/ercan-desktop.mp4',
        mobilePoster: '/media/website-portfolio/ercan-mobile.webp',
        mobileSrc: '/media/website-portfolio/ercan-mobile.mp4',
        craft: ['STRATEGY', 'DESIGN SYSTEM', 'DEVELOPMENT']
      },
      elcon: {
        index: '02',
        toplineLeft: '02 / BUILDING SYSTEMS',
        toplineRight: 'CONSTRUCTION TECHNOLOGY · SAUDI ARABIA',
        kicker: 'ENGINEERED FOR WHAT COMES NEXT',
        title: 'ELCON',
        desc: 'A digital platform for integrated building systems, translating technical expertise into a clear, modern story for every screen.',
        live: 'https://elcon-arabia.com/en',
        address: 'elcon-arabia.com / en',
        desktopPoster: '/media/website-portfolio/elcon-desktop.webp',
        desktopSrc: '/media/website-portfolio/elcon-desktop.mp4',
        mobilePoster: '/media/website-portfolio/elcon-mobile.webp',
        mobileSrc: '/media/website-portfolio/elcon-mobile.mp4',
        craft: ['TECHNICAL STORYTELLING', 'INTERFACE DESIGN', 'FRONT-END ENGINEERING']
      },
      scmc: {
        index: '03',
        toplineLeft: '03 / HEALTHCARE EXPERIENCE',
        toplineRight: 'MEDICAL CENTER · RAS AL KHAIMAH',
        kicker: 'A WARMER WAY TO FIND CARE',
        title: 'SCMC',
        desc: 'An approachable healthcare experience that brings specialists, services and appointments into one calm, accessible journey.',
        live: 'https://smilecare.ae/en',
        address: 'smilecare.ae / en',
        desktopPoster: '/media/website-portfolio/scmc-desktop-2.webp',
        desktopSrc: '/media/website-portfolio/scmc-desktop-2.mp4',
        mobilePoster: '/media/website-portfolio/scmc-mobile.webp',
        mobileSrc: '/media/website-portfolio/scmc-mobile.mp4',
        craft: ['CONTENT ARCHITECTURE', 'BILINGUAL UX', 'RESPONSIVE BUILD']
      }
    };

    let activeChapterToken = 0;

    const swapVideoSource = (video, posterUrl, srcUrl, token) => {
      if (!video) return;
      const vp = video.closest('.ws-browser__viewport, .ws-phone__viewport');
      if (vp) vp.classList.add('is-loading');
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.poster = posterUrl;
      video.dataset.webSrc = srcUrl;
      video.src = srcUrl;
      video.loop = true;

      if (video._wsOnMeta) video.removeEventListener('loadedmetadata', video._wsOnMeta);
      if (video._wsOnReady) video.removeEventListener('canplay', video._wsOnReady);

      const onMeta = () => {
        if (token !== activeChapterToken) return;
        video.currentTime = 0;
        if (video.videoWidth && video.videoHeight && vp) {
          vp.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
        }
      };
      const onReady = () => {
        if (token !== activeChapterToken) return;
        if (vp) vp.classList.remove('is-loading');
        const playBtn = reel.querySelector('[data-web-playback]');
        if (!playBtn || playBtn.getAttribute('aria-pressed') !== 'true') {
          playProject(reel);
        }
      };

      video._wsOnMeta = onMeta;
      video._wsOnReady = onReady;
      video.addEventListener('loadedmetadata', onMeta, { once: true });
      video.addEventListener('canplay', onReady, { once: true });
      video.load();
    };

    const selectChapter = (key) => {
      const data = CHAPTERS[key];
      if (!data) return;
      const token = ++activeChapterToken;
      reel.classList.add('is-switching');
      reel.setAttribute('data-active-chapter', key);

      reel.querySelectorAll('[data-reel-chapter]').forEach((tab) => {
        tab.setAttribute('aria-selected', String(tab.getAttribute('data-reel-chapter') === key));
      });
      projectLinks.forEach((link) => {
        if (link.hash === `#${key}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });

      const setText = (sel, val) => { const el = reel.querySelector(sel); if (el) el.textContent = val; };
      setText('[data-reel-index]', data.index);
      setText('[data-reel-topline-left]', data.toplineLeft);
      setText('[data-reel-topline-right]', data.toplineRight);
      setText('[data-reel-kicker]', data.kicker);
      const titleEl = reel.querySelector('[data-reel-title]');
      if (titleEl) titleEl.innerHTML = `${data.title}<span class="ws-period">.</span>`;
      setText('[data-reel-desc]', data.desc);
      setText('[data-reel-address]', data.address);
      const liveEl = reel.querySelector('[data-reel-live]');
      if (liveEl) liveEl.href = data.live;
      const craftEl = reel.querySelector('[data-reel-craft]');
      if (craftEl) craftEl.innerHTML = data.craft.map((c) => `<span>${c}</span>`).join('<i></i>');

      swapVideoSource(reel.querySelector('[data-reel-desktop-video]'), data.desktopPoster, data.desktopSrc, token);
      swapVideoSource(reel.querySelector('[data-reel-mobile-video]'), data.mobilePoster, data.mobileSrc, token);

      setTimeout(() => {
        if (token === activeChapterToken) reel.classList.remove('is-switching');
      }, motionOff ? 0 : 180);
    };

    reel.querySelectorAll('[data-reel-chapter]').forEach((tab) => {
      tab.addEventListener('click', () => selectChapter(tab.getAttribute('data-reel-chapter')));
    });

    projectLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        const key = link.hash.slice(1);
        if (CHAPTERS[key]) {
          e.preventDefault();
          selectChapter(key);
          reel.scrollIntoView({ behavior: motionOff ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });

    // Preserve intrinsic aspect ratio on loadedmetadata
    reel.querySelectorAll('video').forEach((v) => {
      v.addEventListener('loadedmetadata', () => {
        if (v.videoWidth && v.videoHeight) {
          const vp = v.closest('.ws-browser__viewport, .ws-phone__viewport');
          if (vp) vp.style.aspectRatio = `${v.videoWidth} / ${v.videoHeight}`;
        }
      });
    });

    // Responsive view controls: hide DUO VIEW on <= 1024px and switch to DESKTOP if active
    const mqTablet = window.matchMedia('(max-width: 1024px)');
    const syncResponsiveViews = () => {
      const duoBtn = reel.querySelector('[data-web-view="duo"]');
      const deskBtn = reel.querySelector('[data-web-view="desktop"]');
      if (mqTablet.matches) {
        if (duoBtn) {
          duoBtn.hidden = true;
          duoBtn.setAttribute('aria-hidden', 'true');
          duoBtn.setAttribute('tabindex', '-1');
        }
        if (reel.dataset.view === 'duo') {
          reel.dataset.view = 'desktop';
          reel.querySelectorAll('[data-web-view]').forEach((b) => {
            b.setAttribute('aria-pressed', String(b === deskBtn));
          });
          playProject(reel);
        }
      } else if (duoBtn) {
        duoBtn.hidden = false;
        duoBtn.removeAttribute('aria-hidden');
        duoBtn.removeAttribute('tabindex');
      }
    };
    syncResponsiveViews();
    if (mqTablet.addEventListener) mqTablet.addEventListener('change', syncResponsiveViews);
  }
})();
