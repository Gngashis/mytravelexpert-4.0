/**
 * Shared body scroll-lock with nesting support.
 *
 * Several overlays (concierge salon, INDEX drawer, quick-enquiry modal,
 * sanctuary gallery, shortlist) can be open at the same time. Each caller
 * receives an unlock function; the body is only restored when the LAST
 * lock is released, so closing one overlay never prematurely unlocks
 * scrolling while another overlay is still active.
 *
 * Scroll position is preserved across lock/unlock cycles.
 */

let lockCount = 0;
let savedScrollY = 0;
let savedHtmlOverflow = '';
let savedBodyOverflow = '';
let savedBodyPaddingRight = '';

export function lockBodyScroll(): () => void {
  lockCount += 1;

  if (lockCount === 1) {
    const body = document.body;
    const html = document.documentElement;
    savedScrollY = window.scrollY;
    savedHtmlOverflow = html.style.overflow;
    savedBodyOverflow = body.style.overflow;
    savedBodyPaddingRight = body.style.paddingRight;

    // Compensate for the disappearing scrollbar so the layout does not shift.
    const scrollbarWidth = window.innerWidth - html.clientWidth;
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount = Math.max(0, lockCount - 1);

    if (lockCount === 0) {
      const body = document.body;
      const html = document.documentElement;
      html.style.overflow = savedHtmlOverflow;
      body.style.overflow = savedBodyOverflow;
      body.style.paddingRight = savedBodyPaddingRight;
      // Restore the exact scroll position (covers mobile scroll drift).
      if (window.scrollY !== savedScrollY) {
        window.scrollTo(0, savedScrollY);
      }
    }
  };
}

/** Current number of active scroll locks (useful for tests/debugging). */
export function activeScrollLocks(): number {
  return lockCount;
}
