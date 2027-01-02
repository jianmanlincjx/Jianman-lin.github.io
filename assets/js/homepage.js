document.addEventListener("DOMContentLoaded", () => {
  const siteNav = document.getElementById("site-nav");
  const masthead = document.querySelector(".masthead");
  const root = document.documentElement;
  // Keep the current section when changing languages; links also work without JS.
  const languageSwitch = document.querySelector("[data-language-switch]");
  if (languageSwitch && window.location.hash) {
    languageSwitch.hash = window.location.hash;
  }
  window.addEventListener("hashchange", () => {
    if (languageSwitch) languageSwitch.hash = window.location.hash;
  });

  const copyWeChat = document.getElementById("copy-wechat");
  if (copyWeChat) {
    const id = document.getElementById("wechat-id");
    const status = copyWeChat.nextElementSibling;
    let reset;
    copyWeChat.hidden = false;
    copyWeChat.title = copyWeChat.getAttribute("aria-label");
    copyWeChat.addEventListener("click", async () => {
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(id.textContent.trim());
        status.textContent = copyWeChat.dataset.done;
      } catch {
        // In-app browsers may disallow clipboard access. Select just the ID.
        const selection = window.getSelection();
        selection?.selectAllChildren(id);
        status.textContent = copyWeChat.dataset.manual;
      }
      reset = setTimeout(() => { status.textContent = ""; }, 2400);
    });
  }

  const demos = new Map();
  for (const id of ["packaging-demo", "packaging-recovery", "sorting-demo"]) {
    const panel = document.getElementById(id);
    const video = panel?.querySelector("video");
    if (!video) continue;
    demos.set("#" + id, video);
    video.addEventListener("play", () => {
      if (video.paused) return;
      demos.forEach((other) => {
        if (other !== video && !other.paused) other.pause();
      });
    });
    const chapters = panel.querySelector(`[data-chapters-for="${id}"]`);
    if (!chapters) continue;
    chapters.querySelectorAll("button[data-time]").forEach((button) => {
      button.addEventListener("click", () => {
        video.currentTime = Number(button.dataset.time);
        video.play().catch(() => video.focus());
      });
    });
    chapters.hidden = false;
  }

  const playDemo = (hash) => {
    const video = demos.get(hash);
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.play().catch(() => {});
  };
  playDemo(location.hash);
  window.addEventListener("hashchange", () => playDemo(location.hash));

  const mapMyVisitorsRenderTimers = new WeakMap();

  const initializeVisitorCountWidgets = () => {
    const visitorWidgets = Array.from(document.querySelectorAll("[data-visitor-count-widget]"));

    if (visitorWidgets.length === 0) {
      return;
    }

    const syncVisitorWidgetTheme = () => {
      const styles = window.getComputedStyle(root);
      const mode = root.dataset.theme === "dark" ? "dark" : "light";
      const accent = styles.getPropertyValue("--global-accent-color").trim() || "#6E59CF";

      visitorWidgets.forEach((widget) => {
        widget.setAttribute("mode", mode);
        widget.setAttribute("accent", accent);
      });
    };

    syncVisitorWidgetTheme();

    const observer = new MutationObserver(syncVisitorWidgetTheme);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  };

  const initializeMapMyVisitorsWidgets = () => {
    const mapMyVisitorsWidgets = Array.from(document.querySelectorAll("[data-mapmyvisitors-widget]"));

    if (mapMyVisitorsWidgets.length === 0) {
      return;
    }

    const clampChannel = (value) => Math.max(0, Math.min(255, Math.round(value)));

    const normalizeHexColor = (value) => {
      if (typeof value !== "string") {
        return null;
      }

      const trimmed = value.trim();

      if (/^#?[0-9a-f]{3}$/i.test(trimmed)) {
        const source = trimmed.replace("#", "");
        return `#${source
          .split("")
          .map((char) => `${char}${char}`)
          .join("")
          .toLowerCase()}`;
      }

      if (/^#?[0-9a-f]{6}$/i.test(trimmed)) {
        return `#${trimmed.replace("#", "").toLowerCase()}`;
      }

      return null;
    };

    const rgbColorToHex = (value) => {
      if (typeof value !== "string") {
        return null;
      }

      const match = value
        .trim()
        .match(/^rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*[0-9.]+\s*)?\)$/i);

      if (!match) {
        return null;
      }

      const [, red, green, blue] = match;
      return `#${[red, green, blue]
        .map((channel) => clampChannel(Number.parseFloat(channel)).toString(16).padStart(2, "0"))
        .join("")}`;
    };

    const readCssHexColor = (styles, propertyName, fallback) =>
      normalizeHexColor(styles.getPropertyValue(propertyName)) ||
      rgbColorToHex(styles.getPropertyValue(propertyName)) ||
      fallback;

    const mixHexColors = (first, second, ratio) => {
      const from = normalizeHexColor(first);
      const to = normalizeHexColor(second);

      if (!from || !to) {
        return from || to || "#ffffff";
      }

      const weight = Math.max(0, Math.min(1, ratio));
      const firstChannels = [1, 3, 5].map((offset) => Number.parseInt(from.slice(offset, offset + 2), 16));
      const secondChannels = [1, 3, 5].map((offset) => Number.parseInt(to.slice(offset, offset + 2), 16));

      return `#${firstChannels
        .map((channel, index) =>
          clampChannel(channel + (secondChannels[index] - channel) * weight)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")}`;
    };

    const buildMapMyVisitorsConfig = () => {
      const styles = window.getComputedStyle(root);
      const mode = root.dataset.theme === "dark" ? "dark" : "light";
      const footerBackground = readCssHexColor(
        styles,
        "--global-footer-bg-color",
        mode === "dark" ? "#1f2937" : "#2d78ad",
      );
      const footerText = readCssHexColor(styles, "--global-text-color-light", "#ffffff");
      const accent = readCssHexColor(styles, "--global-accent-color", "#2d78ad");
      const accentStrong = readCssHexColor(styles, "--global-accent-color-strong", accent);

      return {
        cl: footerText,
        co: mixHexColors(footerBackground, accent, mode === "dark" ? 0.3 : 0.18),
        ct: footerText,
        cmo: mixHexColors(accentStrong, "#3acc3a", mode === "dark" ? 0.28 : 0.38),
        cmn: mixHexColors(accent, "#ff5353", mode === "dark" ? 0.48 : 0.62),
      };
    };

    const renderMapMyVisitorsWidget = (host) => {
      const tokenValue = host.getAttribute("data-mapmyvisitors-token") || "";
      const token = typeof tokenValue === "string" ? tokenValue.trim() : "";
      const image = host.querySelector("[data-mapmyvisitors-image]");

      if (!token || !(image instanceof HTMLImageElement)) {
        return;
      }

      const palette = buildMapMyVisitorsConfig();
      const mapMyVisitorsType = "m";
      const signature = [
        palette.cl,
        palette.co,
        palette.ct,
        palette.cmo,
        palette.cmn,
        mapMyVisitorsType,
      ].join("|");

      if (image.dataset.mapmyvisitorsSignature === signature) {
        return;
      }

      const params = new URLSearchParams({
        cl: palette.cl.slice(1),
        w: "150",
        t: mapMyVisitorsType,
        d: token,
        co: palette.co.slice(1),
        ct: palette.ct.slice(1),
        cmo: palette.cmo.slice(1),
        cmn: palette.cmn.slice(1),
      });

      image.dataset.mapmyvisitorsSignature = signature;
      image.src = `https://mapmyvisitors.com/map.png?${params.toString()}`;
    };

    const cancelScheduledMapMyVisitorsRender = (host) => {
      const previousTimer = mapMyVisitorsRenderTimers.get(host);

      if (previousTimer) {
        window.clearTimeout(previousTimer);
        mapMyVisitorsRenderTimers.delete(host);
      }
    };

    const scheduleMapMyVisitorsRender = (host) => {
      cancelScheduledMapMyVisitorsRender(host);

      const timer = window.setTimeout(() => {
        mapMyVisitorsRenderTimers.delete(host);
        renderMapMyVisitorsWidget(host);
      }, 180);

      mapMyVisitorsRenderTimers.set(host, timer);
    };

    mapMyVisitorsWidgets.forEach((host) => {
      renderMapMyVisitorsWidget(host);

      if ("ResizeObserver" in window) {
        const resizeObserver = new ResizeObserver(() => {
          scheduleMapMyVisitorsRender(host);
        });

        resizeObserver.observe(host);
      } else {
        window.addEventListener("resize", () => {
          scheduleMapMyVisitorsRender(host);
        });
      }
    });

    const themeObserver = new MutationObserver(() => {
      mapMyVisitorsWidgets.forEach((host) => {
        cancelScheduledMapMyVisitorsRender(host);
        renderMapMyVisitorsWidget(host);
      });
    });

    themeObserver.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  };

  const initializeSectionNavigation = () => {
    if (!siteNav || !masthead) {
      return;
    }

    const sectionLinks = Array.from(siteNav.querySelectorAll("a[data-nav-section]"));

    if (sectionLinks.length === 0) {
      return;
    }

    const sectionEntries = Array.from(
      new Map(
        sectionLinks
          .map((link) => {
            const sectionId = link.dataset.navSection;

            if (!sectionId) {
              return null;
            }

            const element = document.getElementById(sectionId);

            if (!element) {
              return null;
            }

            return [sectionId, { sectionId, element }];
          })
          .filter(Boolean),
      ).values(),
    );

    if (sectionEntries.length === 0) {
      return;
    }

    let activeSectionId = null;
    let rafId = null;

    const setActiveSection = (sectionId) => {
      if (!sectionId || activeSectionId === sectionId) {
        return;
      }

      activeSectionId = sectionId;

      sectionLinks.forEach((link) => {
        const isActive = link.dataset.navSection === sectionId;
        link.classList.toggle("is-current-section", isActive);

        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const getActivationOffset = () => masthead.offsetHeight + Math.min(window.innerHeight * 0.18, 140);

    const getActiveSectionId = () => {
      const scrollMarker = window.scrollY + getActivationOffset();
      let currentSectionId = sectionEntries[0].sectionId;

      sectionEntries.forEach(({ sectionId, element }) => {
        if (element.offsetTop <= scrollMarker) {
          currentSectionId = sectionId;
        }
      });

      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        return sectionEntries[sectionEntries.length - 1].sectionId;
      }

      return currentSectionId;
    };

    const updateActiveSection = () => {
      rafId = null;
      setActiveSection(getActiveSectionId());
    };

    const requestUpdate = () => {
      if (rafId !== null) {
        return;
      }

      rafId = window.requestAnimationFrame(updateActiveSection);
    };

    sectionLinks.forEach((link) => {
      link.addEventListener("click", () => {
        setActiveSection(link.dataset.navSection);
      });
    });

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    window.addEventListener("orientationchange", requestUpdate);
    window.addEventListener("hashchange", requestUpdate);

    requestUpdate();
    window.setTimeout(requestUpdate, 160);
  };

  // Live GitHub star counts on "Code" chips (data-github-repo="owner/repo").
  // Unauthenticated API: 60 requests/hour per client, so results are cached in localStorage.
  const initializeGitHubStars = () => {
    const chips = Array.from(document.querySelectorAll("[data-github-repo]"));

    if (chips.length === 0 || typeof window.fetch !== "function") {
      return;
    }

    const cacheTtlMs = 6 * 60 * 60 * 1000;
    const formatCount = (value) => {
      if (value >= 1000) {
        const compact = value >= 10000 ? Math.round(value / 1000) : Math.round(value / 100) / 10;
        return `${compact}k`;
      }
      return String(value);
    };

    const readCache = (repo) => {
      try {
        const raw = window.localStorage.getItem(`github-stars:${repo}`);
        if (!raw) {
          return null;
        }
        const parsed = JSON.parse(raw);
        return Date.now() - parsed.at < cacheTtlMs ? parsed.stars : null;
      } catch (error) {
        return null;
      }
    };

    const writeCache = (repo, stars) => {
      try {
        window.localStorage.setItem(`github-stars:${repo}`, JSON.stringify({ stars, at: Date.now() }));
      } catch (error) {
        /* storage unavailable; ignore */
      }
    };

    const apply = (repo, stars) => {
      chips
        .filter((chip) => chip.dataset.githubRepo === repo)
        .forEach((chip) => {
          const metric = chip.querySelector("[data-github-stars]");
          const value = chip.querySelector("[data-github-stars-value]");
          if (!metric || !value) {
            return;
          }
          value.textContent = formatCount(stars);
          metric.setAttribute("aria-label", `${stars} ${metric.dataset.starsLabel || "GitHub stars"}`);
          metric.hidden = false;
        });
    };

    const repos = Array.from(new Set(chips.map((chip) => chip.dataset.githubRepo)));

    // shields.io reports "1.2k"-style values; turn them back into numbers.
    const parseShieldsValue = (text) => {
      const match = /^([\d.]+)\s*([kKmM]?)$/.exec(String(text).trim());
      if (!match) {
        return NaN;
      }
      const scale = { k: 1e3, K: 1e3, m: 1e6, M: 1e6 }[match[2]] || 1;
      return Math.round(Number.parseFloat(match[1]) * scale);
    };

    const fromGitHubApi = (repo) =>
      window
        .fetch(`https://api.github.com/repos/${repo}`, { headers: { Accept: "application/vnd.github+json" } })
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => (data && Number.isFinite(data.stargazers_count) ? data.stargazers_count : null));

    // Fallback for clients whose shared IP has exhausted the unauthenticated API quota.
    const fromShields = (repo) =>
      window
        .fetch(`https://img.shields.io/github/stars/${repo}.json`)
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
          const stars = data ? parseShieldsValue(data.value || data.message) : NaN;
          return Number.isFinite(stars) ? stars : null;
        });

    repos.forEach((repo) => {
      const cached = readCache(repo);
      if (cached !== null) {
        apply(repo, cached);
        return;
      }

      fromGitHubApi(repo)
        .catch(() => null)
        .then((stars) => (stars === null ? fromShields(repo) : stars))
        .then((stars) => {
          if (stars !== null) {
            writeCache(repo, stars);
            apply(repo, stars);
          }
        })
        .catch(() => {
          /* offline: keep whatever is rendered */
        });
    });
  };

  initializeVisitorCountWidgets();
  initializeMapMyVisitorsWidgets();
  initializeSectionNavigation();
  initializeGitHubStars();

  const publicationButtons = Array.from(document.querySelectorAll("[data-publication-switch]"));
  const publicationViews = Array.from(document.querySelectorAll("[data-publication-view]"));
  let refreshPublicationVideos = () => {};

  const setPublicationView = (viewName) => {
    publicationButtons.forEach((button) => {
      const isActive = button.dataset.publicationSwitch === viewName;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-selected", String(isActive));
    });

    publicationViews.forEach((view) => {
      view.hidden = view.dataset.publicationView !== viewName;
    });

    window.requestAnimationFrame(() => {
      refreshPublicationVideos();
    });
  };

  publicationButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setPublicationView(button.dataset.publicationSwitch);
    });
  });

  if (publicationButtons.length && publicationViews.length) {
    setPublicationView("selected");
  }

  const initializeCollapsibleList = (list) => {
    if (!(list instanceof HTMLElement) || !list.id) {
      return;
    }

    const toggle = Array.from(document.querySelectorAll("[data-list-toggle]")).find(
      (candidate) => candidate.getAttribute("aria-controls") === list.id,
    );

    if (!toggle) {
      return;
    }

    const items = Array.from(list.children);
    const limit = Number.parseInt(list.dataset.initialLimit || "5", 10);
    const collapsibleItems = items.slice(limit);
    const controls = toggle.closest(".home-news__controls");
    const expandLabel = list.dataset.expandLabel || "Expand list";
    const collapseLabel = list.dataset.collapseLabel || "Collapse list";
    let expanded = false;
    let extraList = null;

    if (collapsibleItems.length > 0 && controls) {
      extraList = document.createElement("ul");
      extraList.className = `${list.className} home-news__list--extra`;
      extraList.setAttribute("aria-hidden", "true");

      collapsibleItems.forEach((item) => {
        extraList.appendChild(item);
      });

      controls.parentNode.insertBefore(extraList, controls);
    }

    const updateState = () => {
      const canToggle = Boolean(extraList);
      toggle.hidden = !canToggle;
      toggle.setAttribute("aria-expanded", String(expanded));
      toggle.setAttribute("aria-label", expanded ? collapseLabel : expandLabel);
      list.classList.toggle("is-collapsed", canToggle && !expanded);

      if (!extraList) {
        return;
      }

      if (expanded) {
        extraList.classList.add("is-expanded");
        extraList.setAttribute("aria-hidden", "false");
        extraList.style.maxHeight = `${extraList.scrollHeight}px`;
      } else {
        extraList.classList.remove("is-expanded");
        extraList.setAttribute("aria-hidden", "true");
        extraList.style.maxHeight = "0px";
      }
    };

    toggle.addEventListener("click", () => {
      expanded = !expanded;
      updateState();
    });

    updateState();

    if (extraList) {
      window.addEventListener("resize", () => {
        if (expanded) {
          extraList.style.maxHeight = `${extraList.scrollHeight}px`;
        }
      });
    }
  };

  Array.from(document.querySelectorAll("[data-collapsible-list]")).forEach((list) => {
    initializeCollapsibleList(list);
  });

  const autoplayVideo = (video) => {
    if (!(video instanceof HTMLVideoElement)) {
      return;
    }

    video.autoplay = true;
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.disablePictureInPicture = true;
    video.setAttribute("autoplay", "");
    video.setAttribute("muted", "");
    video.setAttribute("loop", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.setAttribute("disablepictureinpicture", "");
    video.setAttribute("disableremoteplayback", "");
    video.setAttribute("preload", "metadata");

    if (video.readyState === 0) {
      video.load();
    }

    const playPromise = video.play();

    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  };

  const publicationVideos = Array.from(document.querySelectorAll("video[data-playback-rate]"));

  publicationVideos.forEach((video) => {
    const playbackRate = Number.parseFloat(video.dataset.playbackRate || "1");

    if (!Number.isFinite(playbackRate) || playbackRate <= 0) {
      return;
    }

    const applyPlaybackRate = () => {
      if (video.playbackRate !== playbackRate) {
        video.playbackRate = playbackRate;
      }
    };

    video.addEventListener("loadedmetadata", applyPlaybackRate);
    video.addEventListener("play", applyPlaybackRate);
    video.addEventListener("ratechange", applyPlaybackRate);
    video.addEventListener("loadeddata", () => autoplayVideo(video));
    video.addEventListener("canplay", () => autoplayVideo(video));
    video.preload = "metadata";
    applyPlaybackRate();
  });

  if (publicationVideos.length > 0) {
    const isVideoVisible = (video) => {
      if (!(video instanceof HTMLVideoElement) || video.closest("[hidden]")) {
        return false;
      }

      const rect = video.getBoundingClientRect();
      return (
        rect.bottom > 0 &&
        rect.right > 0 &&
        rect.top < window.innerHeight &&
        rect.left < window.innerWidth
      );
    };

    const replayVisibleVideos = () => {
      publicationVideos.forEach((video) => {
        if (isVideoVisible(video)) {
          autoplayVideo(video);
        } else {
          video.pause();
        }
      });
    };

    refreshPublicationVideos = replayVisibleVideos;

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !entry.target.closest("[hidden]")) {
              autoplayVideo(entry.target);
            }
          });
        },
        {
          threshold: 0.2,
          rootMargin: "80px 0px",
        },
      );

      publicationVideos.forEach((video) => observer.observe(video));
    } else {
      window.addEventListener("scroll", replayVisibleVideos, { passive: true });
    }

    const retryAutoplayOnce = () => {
      replayVisibleVideos();
      window.removeEventListener("touchstart", retryAutoplayOnce);
      window.removeEventListener("pointerdown", retryAutoplayOnce);
    };

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        replayVisibleVideos();
      }
    });

    window.addEventListener("pageshow", replayVisibleVideos);
    window.addEventListener("resize", replayVisibleVideos);
    window.addEventListener("orientationchange", replayVisibleVideos);
    window.addEventListener("touchstart", retryAutoplayOnce, { passive: true });
    window.addEventListener("pointerdown", retryAutoplayOnce, { passive: true });
    window.setTimeout(replayVisibleVideos, 160);
  }
});
