const stickyHeader = document.querySelector('body > header');

if (stickyHeader && 'ResizeObserver' in window) {
  const updateScrollPadding = () => {
    const height = Math.ceil(stickyHeader.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--sticky-header-height', `${height}px`);
  };

  updateScrollPadding();
  new ResizeObserver(updateScrollPadding).observe(stickyHeader);
}
