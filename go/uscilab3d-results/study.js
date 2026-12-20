const split = document.getElementById('split');
const comparison = document.getElementById('comparison');
function setSplit() {
  comparison.style.setProperty('--cut', split.value + '%');
  split.setAttribute('aria-valuetext', split.value + '% before, ' + (100 - split.value) + '% after filtering');
}
split.addEventListener('input', setSplit);
setSplit();

const film = document.querySelector('video');
const play = document.getElementById('play');
const fallback = document.getElementById('fallback');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
function showFallback() {
  play.hidden = true;
  fallback.hidden = false;
}
function startFilm() {
  film.muted = true;
  film.play().catch(() => {
    if (film.error) showFallback();
    else film.controls = true;
  });
}
film.addEventListener('playing', () => {
  film.controls = true;
  play.hidden = true;
});
film.addEventListener('error', showFallback);
film.querySelector('source:last-child').addEventListener('error', showFallback);
if (film.canPlayType('video/webm; codecs="vp9"') || film.canPlayType('video/mp4; codecs="avc1.42E01E"')) {
  film.controls = false;
  play.hidden = false;
  play.addEventListener('click', startFilm);
  document.querySelector('a[href="#demo"]').addEventListener('click', startFilm);
  if (location.hash === '#demo' && !reduced.matches) {
    requestAnimationFrame(startFilm);
  }
} else {
  showFallback();
}
