/* Fit the 9:16 scene to the visible viewport without changing its 4K backing. */
(function (global) {
  'use strict';

  const LOGICAL_WIDTH = 720;
  const LOGICAL_HEIGHT = 1280;
  const BACKING_WIDTH = 2160;
  const BACKING_HEIGHT = 3840;
  const EDGE = 4;
  const installs = new WeakMap();

  function positive(value, fallback) {
    return Number.isFinite(value) && value > 0 ? value : fallback;
  }

  function nonnegative(value) {
    return Number.isFinite(value) ? Math.max(0, value) : 0;
  }

  global.installChristmasViewport = function installChristmasViewport(canvas, stage) {
    if (!canvas || !stage || !canvas.style || !stage.style) {
      throw new TypeError('A canvas and its stage element are required.');
    }
    const previous = installs.get(canvas);
    if (previous) previous();

    const document = canvas.ownerDocument || global.document;
    const root = document.documentElement;
    const probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;'
      + 'box-sizing:content-box;visibility:hidden;pointer-events:none;'
      + 'padding-top:env(safe-area-inset-top,0px);'
      + 'padding-right:env(safe-area-inset-right,0px);'
      + 'padding-bottom:env(safe-area-inset-bottom,0px);'
      + 'padding-left:env(safe-area-inset-left,0px);';
    (document.body || root).appendChild(probe);

    // Explicit boxes avoid Grid's intrinsic min-content sizing of a 4K canvas.
    Object.assign(stage.style, {
      position: 'fixed', display: 'block', margin: '0', padding: '0', border: '0',
      minWidth: '0', minHeight: '0', maxWidth: 'none', maxHeight: 'none',
      overflow: 'hidden', boxSizing: 'border-box', transform: 'none'
    });
    Object.assign(canvas.style, {
      position: 'absolute', display: 'block', margin: '0', padding: '0', border: '0',
      minWidth: '0', minHeight: '0', maxWidth: 'none', maxHeight: 'none',
      transform: 'none', objectFit: 'contain', touchAction: 'manipulation'
    });

    let disposed = false;
    let frame = 0;
    const timers = new Set();
    const visual = global.visualViewport;

    function fit() {
      frame = 0;
      if (disposed) return;

      const fallbackWidth = positive(global.innerWidth, positive(root.clientWidth, 1));
      const fallbackHeight = positive(global.innerHeight, positive(root.clientHeight, 1));
      const viewport = {
        left: visual ? nonnegative(visual.offsetLeft) : 0,
        top: visual ? nonnegative(visual.offsetTop) : 0,
        width: visual ? positive(visual.width, fallbackWidth) : fallbackWidth,
        height: visual ? positive(visual.height, fallbackHeight) : fallbackHeight
      };
      const computed = global.getComputedStyle(probe);
      const rawInsets = {
        top: nonnegative(parseFloat(computed.paddingTop)),
        right: nonnegative(parseFloat(computed.paddingRight)),
        bottom: nonnegative(parseFloat(computed.paddingBottom)),
        left: nonnegative(parseFloat(computed.paddingLeft))
      };
      // Reserve room for the touch controls as well as the device safe area.
      const minimumInsets = {top:8,right:8,bottom:viewport.height<=500?64:92,left:8};
      const layoutInsets = {};
      for (const side of ['top', 'right', 'bottom', 'left']) layoutInsets[side]=Math.max(rawInsets[side],minimumInsets[side]);
      const insetScale = Math.min(1,
        Math.max(0, viewport.width - 1) / Math.max(1, layoutInsets.left + layoutInsets.right + EDGE * 2),
        Math.max(0, viewport.height - 1) / Math.max(1, layoutInsets.top + layoutInsets.bottom + EDGE * 2));
      const insets = {};
      for (const side of ['top', 'right', 'bottom', 'left']) {
        insets[side] = (layoutInsets[side] + EDGE) * insetScale;
      }

      const availableWidth = Math.max(1, viewport.width - insets.left - insets.right);
      const availableHeight = Math.max(1, viewport.height - insets.top - insets.bottom);
      const scale = Math.min(availableWidth / LOGICAL_WIDTH, availableHeight / LOGICAL_HEIGHT);
      const width = LOGICAL_WIDTH * scale;
      const height = LOGICAL_HEIGHT * scale;
      const left = insets.left + (availableWidth - width) / 2;
      const top = insets.top + (availableHeight - height) / 2;

      stage.style.left = viewport.left + 'px';
      stage.style.top = viewport.top + 'px';
      stage.style.width = viewport.width + 'px';
      stage.style.height = viewport.height + 'px';
      canvas.style.left = left + 'px';
      canvas.style.top = top + 'px';
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';

      // Do not assign canvas.width or canvas.height: resizing its backing clears
      // the drawing state and would discard the renderer's 3x transform.
      const rect = canvas.getBoundingClientRect();
      const tolerance = 1;
      const fullyVisible = rect.left >= viewport.left + insets.left - tolerance
        && rect.top >= viewport.top + insets.top - tolerance
        && rect.right <= viewport.left + viewport.width - insets.right + tolerance
        && rect.bottom <= viewport.top + viewport.height - insets.bottom + tolerance;
      global.christmasViewport = {
        viewport, safeInsets: rawInsets, fittedInsets: insets,
        logical: { width: LOGICAL_WIDTH, height: LOGICAL_HEIGHT },
        css: { left, top, width, height, scale },
        observed: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom,
          width: rect.width, height: rect.height },
        backing: { width: canvas.width, height: canvas.height,
          is4K: canvas.width === BACKING_WIDTH && canvas.height === BACKING_HEIGHT },
        fullyVisible
      };
    }

    function schedule() {
      if (!disposed && !frame) frame = global.requestAnimationFrame(fit);
    }

    function orientation() {
      schedule();
      // Mobile browsers can publish final viewport dimensions after the event.
      for (const delay of [80, 320]) {
        const timer = global.setTimeout(function () { timers.delete(timer); schedule(); }, delay);
        timers.add(timer);
      }
    }

    const passive = { passive: true };
    global.addEventListener('resize', schedule, passive);
    global.addEventListener('orientationchange', orientation, passive);
    if (visual) {
      visual.addEventListener('resize', schedule, passive);
      visual.addEventListener('scroll', schedule, passive);
    }

    function cleanup() {
      if (disposed) return;
      disposed = true;
      if (frame) global.cancelAnimationFrame(frame);
      timers.forEach(timer => global.clearTimeout(timer));
      timers.clear();
      global.removeEventListener('resize', schedule);
      global.removeEventListener('orientationchange', orientation);
      if (visual) {
        visual.removeEventListener('resize', schedule);
        visual.removeEventListener('scroll', schedule);
      }
      probe.remove();
      if (installs.get(canvas) === cleanup) installs.delete(canvas);
    }
    cleanup.refresh = schedule;
    installs.set(canvas, cleanup);
    fit();
    return cleanup;
  };
})(window);
