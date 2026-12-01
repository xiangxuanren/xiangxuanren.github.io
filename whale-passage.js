// Keep the tail and its ribbon inside one ordinary link.
(() => {
  const passage = document.querySelector('.whale-passage');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let crossing;

  passage.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || reduced.matches) return;

    event.preventDefault();
    if (crossing !== undefined) return;
    passage.classList.add('is-diving');
    crossing = setTimeout(() => {
      location.assign(passage.href);
    }, 820);
  });

  addEventListener('pageshow', () => {
    clearTimeout(crossing);
    crossing = undefined;
    passage.classList.remove('is-diving');
  });
})();
