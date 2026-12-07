(function () {
  'use strict';

  function initToolsCarousel() {
    const track = document.querySelector('.tools-track');
    const marquee = document.querySelector('.tools-marquee');
    const firstGroup = track && track.querySelector('.tools-group');

    if (!track || !marquee || !firstGroup) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const SPEED = 40;

    let offset = 0;
    let paused = false;
    let lastTime = null;
    let groupWidth = 0;

    function measure() {
      groupWidth = firstGroup.getBoundingClientRect().width;
    }

    function tick(time) {
      if (lastTime === null) lastTime = time;
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      if (!paused && groupWidth > 0) {
        offset += SPEED * delta;

        if (offset >= groupWidth) {
          offset = offset % groupWidth;
        }

        track.style.transform = 'translate3d(-' + offset + 'px, 0, 0)';
      }

      requestAnimationFrame(tick);
    }

    marquee.addEventListener('mouseenter', function () {
      paused = true;
    });
    marquee.addEventListener('mouseleave', function () {
      paused = false;
    });

    let resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        const previous = groupWidth;
        measure();
        if (previous > 0 && groupWidth > 0) {
          offset = (offset / previous) * groupWidth;
          if (offset >= groupWidth) offset = offset % groupWidth;
        }
      }, 100);
    });

    track.style.animation = 'none';
    track.style.willChange = 'transform';

    const images = Array.from(firstGroup.querySelectorAll('img'));

    function start() {
      measure();
      if (groupWidth > 0) {
        requestAnimationFrame(tick);
      }
    }

    if (images.length === 0) {
      start();
      return;
    }

    let loaded = 0;
    const total = images.length;

    function onImageDone() {
      loaded += 1;
      if (loaded >= total) {
        requestAnimationFrame(function () {
          requestAnimationFrame(start);
        });
      }
    }

    images.forEach(function (img) {
      if (img.complete && img.naturalWidth > 0) {
        onImageDone();
      } else {
        img.addEventListener('load', onImageDone, { once: true });
        img.addEventListener('error', onImageDone, { once: true });
      }
    });

    setTimeout(function () {
      if (loaded < total) {
        loaded = total;
        start();
      }
    }, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initToolsCarousel);
  } else {
    initToolsCarousel();
  }
})();
