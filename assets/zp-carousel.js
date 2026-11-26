/**
 * Zepto demo theme: horizontal card carousel built on native scroll snapping.
 * Arrows scroll by one card; optional autoplay pauses on hover, focus and when off screen.
 */
class ZpCarousel extends HTMLElement {
  connectedCallback() {
    this.track = this.querySelector('.zp-carousel__track');
    if (!this.track) return;
    this.prev = this.querySelector('.zp-carousel__prev');
    this.next = this.querySelector('.zp-carousel__next');
    this.prev?.addEventListener('click', () => this.go(-1));
    this.next?.addEventListener('click', () => this.go(1));
    this.track.addEventListener('scroll', () => this.update(), { passive: true });
    this.update();

    const delay = Number(this.dataset.autoplay || 0);
    if (delay > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.paused = false;
      ['mouseenter', 'focusin'].forEach((e) => this.addEventListener(e, () => (this.paused = true)));
      ['mouseleave', 'focusout'].forEach((e) => this.addEventListener(e, () => (this.paused = false)));
      this.observer = new IntersectionObserver(([entry]) => (this.visible = entry.isIntersecting));
      this.observer.observe(this);
      this.timer = setInterval(() => {
        if (this.paused || !this.visible) return;
        const atEnd = this.track.scrollLeft + this.track.clientWidth >= this.track.scrollWidth - 4;
        atEnd ? this.track.scrollTo({ left: 0, behavior: 'smooth' }) : this.go(1);
      }, delay);
    }
  }

  disconnectedCallback() {
    clearInterval(this.timer);
    this.observer?.disconnect();
  }

  go(direction) {
    const slide = this.track.querySelector('.zp-carousel__slide');
    if (!slide) return;
    const gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
    this.track.scrollBy({ left: direction * (slide.getBoundingClientRect().width + gap), behavior: 'smooth' });
  }

  update() {
    if (!this.prev || !this.next) return;
    const { scrollLeft, clientWidth, scrollWidth } = this.track;
    this.prev.disabled = scrollLeft <= 2;
    this.next.disabled = scrollLeft + clientWidth >= scrollWidth - 2;
  }
}

if (!customElements.get('zp-carousel')) customElements.define('zp-carousel', ZpCarousel);
