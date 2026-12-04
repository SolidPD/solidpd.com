/* Solid Product Design -- site navigation.
 *
 * One copy for every page, replacing the mobile-menu block that was pasted
 * inline into all seven. Added with the multipage nav (2026-12).
 *
 * Submenus already open on hover and on focus from CSS alone, so this file
 * only handles what CSS cannot: the disclosure buttons, Escape, and clicking
 * away. Below 768px the CSS hover rules are deliberately cancelled -- touch
 * hover sticks -- which leaves the buttons as the only way to open a submenu.
 *
 * labs.html shares this file but has no submenus; the submenu code is a no-op
 * there.
 */
(function () {
  'use strict';

  var navToggle = document.querySelector('.nav-toggle');
  var navMenu = document.querySelector('.nav-menu');
  var submenuToggles = [].slice.call(
    document.querySelectorAll('.nav-submenu-toggle')
  );

  function closeSubmenus(except) {
    submenuToggles.forEach(function (btn) {
      if (btn !== except) {
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function closeMenu() {
    if (navMenu) {
      navMenu.classList.remove('active');
    }
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', 'false');
    }
    closeSubmenus(null);
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      var open = navMenu.classList.toggle('active');
      navToggle.setAttribute('aria-expanded', String(open));
      if (!open) {
        closeSubmenus(null);
      }
    });
  }

  submenuToggles.forEach(function (btn) {
    btn.addEventListener('click', function (event) {
      // The button sits next to a real link; don't let the click reach it.
      event.preventDefault();
      event.stopPropagation();
      var open = btn.getAttribute('aria-expanded') === 'true';
      closeSubmenus(btn);
      btn.setAttribute('aria-expanded', String(!open));
    });
  });

  // Following a link closes the panel, so coming back via the back button
  // doesn't land on a page with the menu still open.
  if (navMenu) {
    [].slice.call(navMenu.querySelectorAll('a')).forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') {
      return;
    }
    var openToggle = submenuToggles.filter(function (btn) {
      return btn.getAttribute('aria-expanded') === 'true';
    })[0];
    if (openToggle) {
      closeSubmenus(null);
      openToggle.focus();
      return;
    }
    if (navMenu && navMenu.classList.contains('active')) {
      closeMenu();
      if (navToggle) {
        navToggle.focus();
      }
    }
  });

  document.addEventListener('click', function (event) {
    if (!event.target.closest('.nav-item-has-menu')) {
      closeSubmenus(null);
    }
  });
})();
