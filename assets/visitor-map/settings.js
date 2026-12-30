// Classic deferred script. The standalone settings page never loads either counter.
(() => {
  'use strict';
  const {siteId, vercountOrigin} = document.currentScript.dataset;
  const key = '_fp_ignore_' + siteId;
  const settings = document.querySelector('[data-visitor-settings]');
  const indicator = document.querySelector('[data-ignored]');
  const button = document.getElementById('visitor-toggle');
  const status = document.getElementById('visitor-status');
  const detail = document.getElementById('visitor-detail');
  const error = document.getElementById('visitor-error');
  const isChinese = document.documentElement.lang.startsWith('zh');
  const label = indicator?.textContent;

  function read() {
    try {
      return localStorage.getItem(key) === '1';
    } catch {
      return null;
    }
  }

  function render(ignored, failed = false) {
    if (indicator) {
      indicator.hidden = ignored === false;
      indicator.textContent = ignored === null
        ? (isChinese ? '浏览器存储不可用，无法确认排除设置' : 'Storage unavailable. Exclusion could not be verified.')
        : label;
    }
    if (!settings) return;
    error.hidden = ignored !== null && !failed;
    error.textContent = error.hidden ? '' : '无法读取或保存设置。请允许此网站使用本地存储，刷新后重试。';
    button.hidden = ignored === null;
    if (ignored === null) {
      status.textContent = '无法确认当前统计设置';
      detail.textContent = '当前浏览器的访问仍可能被统计。';
      return;
    }
    status.textContent = ignored ? '本浏览器已排除' : '本浏览器尚未排除';
    detail.textContent = ignored
      ? '下次打开中英文主页时，FeedPulse 和 Vercount 都不会计入这次访问。你仍可查看公开的访客地图。'
      : '开启排除后，FeedPulse 和 Vercount 将跳过来自本浏览器的后续访问。';
    button.textContent = ignored ? '恢复统计' : '排除本浏览器的访问';
    button.onclick = () => {
      try {
        if (ignored) localStorage.removeItem(key);
        else localStorage.setItem(key, '1');
      } catch {
        render(read(), true);
        return;
      }
      const saved = read();
      render(saved, saved !== !ignored);
    };
  }

  const ignored = read();
  render(ignored);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) render(read());
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) render(read());
  });

  // Never load Vercount on settings, local previews, or if the preference cannot be read.
  if (settings || ignored !== false || location.protocol !== 'https:' || location.origin !== vercountOrigin) return;
  const counter = document.createElement('script');
  counter.src = 'https://events.vercount.one/js';
  document.head.appendChild(counter);
})();
