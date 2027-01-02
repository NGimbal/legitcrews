// Some WebKit sessions wait for a play request even for muted inline video.
const film = document.querySelector('.hero-film')
const control = document.querySelector('[data-film-control]')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
function updateFilmControl() {
  control.hidden = motion.matches
  control.textContent = film.paused ? 'Play film' : 'Pause film'
}
function startFilm() {
  film.muted = true
  film.play().catch(updateFilmControl) // Autoplay can be blocked until the first tap.
}
film.addEventListener('play', updateFilmControl)
film.addEventListener('pause', updateFilmControl)
control.addEventListener('click', () => film.paused ? startFilm() : film.pause())
motion.addEventListener('change', () => {
  film.pause()
  film.load()
  if (!motion.matches) startFilm()
  updateFilmControl()
})
updateFilmControl()
if (!motion.matches && film.paused) startFilm()
// WebKit can evaluate <source media> before the mobile viewport has settled.
// Retry source selection after layout only if it never chose a URL.
window.addEventListener('load', () => {
  if (!motion.matches && !film.currentSrc && film.networkState === film.NETWORK_NO_SOURCE) {
    film.load()
    startFilm()
  }
}, { once: true })
