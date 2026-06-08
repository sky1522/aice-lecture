/* 전 일차 공통 스크립트 - 진행바/목차/reveal (dayN.js보다 먼저 로드) */
(function () {
  const bar = document.querySelector('.progress-bar');
  const sections = [...document.querySelectorAll('section.block')];
  const links = [...document.querySelectorAll('.toc a')];
  function onScroll() {
    const h = document.documentElement;
    const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
    if (bar) bar.style.width = (scrolled * 100) + '%';
    let current = '';
    sections.forEach(s => { if (s.getBoundingClientRect().top <= 120) current = s.id; });
    links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
(function () {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('reveal'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));
})();
