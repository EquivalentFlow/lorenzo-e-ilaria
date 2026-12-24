const nav = document.querySelector('.site-nav');
const button = nav.querySelector('.toggle');
const params = new URLSearchParams(location.search);
const options = new URLSearchParams();
for (const [key, choices] of Object.entries({font:['moderno','classico'], divisori:['punti','rombo','spazio']})) {
  const value = params.get(key);
  if (choices.includes(value)) {
    document.documentElement.dataset[key] = value;
    options.set(key, value);
  }
}
if (options.size) nav.querySelectorAll('a:not([href^="#"])').forEach(a => a.search = options);
nav.classList.add('ready');
const closeMenu = () => button.setAttribute('aria-expanded','false');
button.onclick = () => button.setAttribute('aria-expanded',button.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (!button.contains(e.target)) closeMenu(); });
document.addEventListener('focusin', e => { if (!nav.contains(e.target)) closeMenu(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    button.focus();
  }
});
matchMedia('(max-width: 800px)').addEventListener('change',closeMenu);
