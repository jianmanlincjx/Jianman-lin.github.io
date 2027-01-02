// This decoration only observes input. Links, selection and video controls keep their normal behavior.
(() => {
  const pet = document.querySelector('.whale-pet');
  if (!pet) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let target, frame, nod;

  function paint() {
    frame = null;
    const box = pet.getBoundingClientRect();
    if (!box.width) return;
    // Eye midpoint in the source illustration is (280, 398), with a 4% bottom inset.
    const dx = target ? target.clientX - box.left - box.width * .46 : 0;
    const dy = target ? target.clientY - box.top - box.height * .69 : 0;
    const distance = Math.hypot(dx, dy, .45 * box.width);
    const x = dx / distance;
    const y = dy / distance;
    pet.style.setProperty('--gaze-x', (x * (x < 0 ? 10 : 7)).toFixed(2) + 'px');
    pet.style.setProperty('--gaze-y', (y * (y < 0 ? 15 : 4)).toFixed(2) + 'px');
    pet.style.setProperty('--lean', (reduce.matches ? 0 : x * 3.3).toFixed(2) + 'deg');
  }

  function aim(event) {
    target = event && { clientX: event.clientX, clientY: event.clientY };
    if (!frame) frame = requestAnimationFrame(paint);
  }

  document.addEventListener('pointermove', event => {
    if (!reduce.matches && event.pointerType !== 'touch' && !event.buttons) aim(event);
  }, { passive: true });
  document.addEventListener('click', event => {
    if (!event.detail) return;
    aim(event);
    if (reduce.matches || !pet.animate) return;
    nod?.cancel();
    nod = pet.animate([
      {transform: 'translateY(0)'}, {transform: 'translateY(4%)', offset: .35},
      {transform: 'translateY(0)'}
    ], {duration: 320, easing: 'ease-out'});
  }, { capture: true, passive: true });

  document.documentElement.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') aim(null);
  });
  window.addEventListener('blur', () => aim(null));
  window.addEventListener('resize', () => aim(target), { passive: true });
  reduce.addEventListener('change', () => aim(null));
})();
