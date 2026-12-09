(function () {
  const institution = document.querySelector(".institution-bar");
  const menu = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".primary-nav");
  if (!institution || !nav) return;

  function setHeaderMetrics() {
    document.documentElement.style.setProperty("--sticky-utility-height", `${institution.offsetHeight}px`);
    document.documentElement.style.setProperty("--sticky-nav-height", `${nav.offsetHeight + (menu?.offsetHeight || 0)}px`);
  }

  setHeaderMetrics();
  const observer = new ResizeObserver(setHeaderMetrics);
  for (const row of [institution, menu, nav]) {
    if (row) observer.observe(row);
  }
})();
