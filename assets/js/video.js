(() => {
  const videos = [...document.querySelectorAll("video[data-poster]")];
  const video = videos.find((element) => getComputedStyle(element).display !== "none");
  if (!video) return;
  video.poster = video.dataset.poster;
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const wide = matchMedia("(min-width: 56.25em)").matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  if (!motion.matches || !wide || saveData || !("IntersectionObserver" in window)) return;
  let automated = true;
  const expected = { play: 0, pause: 0, volumechange: 0 };
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!automated) return;
      if (entry.intersectionRatio >= 0.5) {
        if (!video.paused) return;
        if (!video.muted) {
          expected.volumechange += 1;
          video.muted = true;
        }
        video.loop = true;
        expected.play += 1;
        video.play().catch(() => {});
      } else if (!video.paused) {
        expected.pause += 1;
        video.pause();
      }
    },
    { threshold: [0, 0.5] },
  );
  const stop = () => {
    automated = false;
    observer.disconnect();
  };
  for (const type of ["play", "pause", "volumechange"]) {
    video.addEventListener(type, () => {
      if (expected[type] > 0) expected[type] -= 1;
      else stop();
    });
  }
  video.addEventListener("seeked", () => {
    if (!(video.loop && video.currentTime < 1)) stop();
  });
  for (const type of ["pointerdown", "keydown"]) video.addEventListener(type, stop);
  motion.addEventListener("change", () => {
    if (motion.matches || !automated) return;
    stop();
    video.pause();
  });
  observer.observe(video);
})();
