/* Wiring for resume.html: the print button and one cat on the paper. */
(() => {
  const { actor } = Portfolio;
  document.querySelector('#print').addEventListener('click', () => print());
  document.querySelector('.sheet-cat').append(actor.petButton('Pet Lambda the calico cat', { coat: 'calico', pose: 'loaf', watches: true }).button);
})();
