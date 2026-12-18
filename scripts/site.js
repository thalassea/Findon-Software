import { availability } from './release.js';

document.addEventListener("DOMContentLoaded", function () {
  var navBar = document.getElementById("tmNav");
  var heroSection = document.getElementById("infinite");
  var cookieBanner = document.getElementById("cookieBanner");
  var cookieAcceptButton = document.getElementById("cookieAcceptAll");
  var cookieRejectButton = document.getElementById("cookieRejectOptional");
  var cookieCloseButton = document.getElementById("closeCookieBanner");
  var cookiePrefsLink = document.getElementById("cookiePrefsLink");
  var videoFrame = document.getElementById("widget2");
  var videoFrameWrap = document.getElementById("videoFrameWrap");
  var videoPlaceholder = document.getElementById("videoPlaceholder");
  var videoAcceptButton = document.getElementById("videoAcceptCookiesBtn");
  var cookieStorageKey = "fs_cookie_consent_v1";

  const menu = document.getElementById('site-links');
  const toggle = document.getElementById('menu-toggle');
  function showMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
  }
  toggle.hidden = false;
  menu.classList.add('collapsible');
  toggle.addEventListener('click', () => showMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', () => showMenu(false));
  navBar.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      showMenu(false);
      toggle.focus();
    }
  });
  navBar.addEventListener('focusout', event => {
    if (!navBar.contains(event.relatedTarget)) showMenu(false);
  });

  function updateAvailability() {
    for (const item of document.querySelectorAll('[data-status]')) {
      const { label, action } = availability(item.dataset);
      item.querySelector('[data-label]').textContent = label;
      const link = item.querySelector('[data-playstation]');
      if (link) link.textContent = action;
    }
  }
  updateAvailability();
  window.addEventListener('pageshow', updateAvailability);
  document.addEventListener('visibilitychange', updateAvailability);
  if (document.querySelector('[data-status="auto"]')) setInterval(updateAvailability, 60000);

  const viewer = document.querySelector('#viewer');
  if (viewer) {
    const images = [...document.querySelectorAll('.screens a')];
    let current;
    function show(index) {
      current = (index + images.length) % images.length;
      const image = viewer.querySelector('img');
      image.src = images[current].href;
      image.alt = images[current].querySelector('img').alt;
      viewer.querySelector('p').textContent = `${current + 1} / ${images.length} — ${image.alt}`;
    }
    images.forEach((link, i) => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      show(i);
      viewer.showModal();
    }));
    viewer.querySelector('[data-prev]').onclick = () => show(current - 1);
    viewer.querySelector('[data-next]').onclick = () => show(current + 1);
    viewer.onkeydown = event => {
      if (event.key === 'ArrowLeft') show(current - 1);
      if (event.key === 'ArrowRight') show(current + 1);
    };
  }

  function updateNavFade() {
    if (!navBar || !heroSection) {
      return;
    }

    var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
    var heroHeight = heroSection.offsetHeight || window.innerHeight || 1;
    var fadeEnd = Math.max(heroHeight - 80, 1);
    var alpha = Math.min(Math.max(scrollTop / fadeEnd, 0), 1);

    navBar.style.setProperty("--tm-nav-bg-alpha", alpha.toFixed(3));
    navBar.classList.toggle('scroll', scrollTop > 120);
  }

  updateNavFade();
  window.addEventListener("scroll", updateNavFade, { passive: true });
  window.addEventListener("resize", updateNavFade);

  function getConsentChoice() {
    try {
      return localStorage.getItem(cookieStorageKey);
    } catch (error) {
      return null;
    }
  }

  function applyConsentChoice(choice) {
    var allowOptional = choice === "accepted";

    if (videoFrame) {
      var videoSource = videoFrame.getAttribute("data-consent-src");

      if (allowOptional && videoSource) {
        if (videoFrame.getAttribute("src") !== videoSource) {
          videoFrame.setAttribute("src", videoSource);
        }

        if (videoFrameWrap) {
          videoFrameWrap.classList.add("is-loaded");
        }

        if (videoPlaceholder) {
          videoPlaceholder.classList.add("is-hidden");
        }
      } else {
        videoFrame.setAttribute("src", "about:blank");

        if (videoFrameWrap) {
          videoFrameWrap.classList.remove("is-loaded");
        }

        if (videoPlaceholder) {
          videoPlaceholder.classList.remove("is-hidden");
        }
      }
    }
  }

  function saveConsentChoice(choice) {
    try {
      localStorage.setItem(cookieStorageKey, choice);
    } catch (error) {
      // Ignore storage errors and still apply in-session behaviour.
    }

    applyConsentChoice(choice);

    if (cookieBanner) {
      cookieBanner.style.display = "none";
    }
  }

  var existingConsentChoice = getConsentChoice();

  if (existingConsentChoice === "accepted" || existingConsentChoice === "rejected") {
    applyConsentChoice(existingConsentChoice);

    if (cookieBanner) {
      cookieBanner.style.display = "none";
    }
  } else {
    applyConsentChoice("rejected");

    if (cookieBanner) {
      cookieBanner.style.display = "block";
    }
  }

  if (cookieAcceptButton) {
    cookieAcceptButton.addEventListener("click", function () {
      saveConsentChoice("accepted");
    });
  }

  if (videoAcceptButton) {
    videoAcceptButton.addEventListener("click", function () {
      saveConsentChoice("accepted");
    });
  }

  if (cookieRejectButton) {
    cookieRejectButton.addEventListener("click", function () {
      saveConsentChoice("rejected");
    });
  }

  if (cookieCloseButton) {
    cookieCloseButton.addEventListener("click", function () {
      saveConsentChoice("rejected");
    });
  }

  if (cookiePrefsLink && cookieBanner) {
    cookiePrefsLink.addEventListener("click", function (event) {
      event.preventDefault();
      cookieBanner.style.display = "block";
      cookieRejectButton.focus();
    });
  }
});
