// Suwak „przed / po": przeciągnięcie w poziomie odsłania jedną z dwóch wersji ekranu.
// Położenie trzyma zmienna --pos na .cs-compare__stage; ukryty input[type=range] obsługuje klawiaturę.
document.querySelectorAll('.cs-compare__stage').forEach((stage) => {
  const range = stage.querySelector('.cs-compare__range');
  const set = (value) => {
    const pos = Math.min(100, Math.max(0, value));
    stage.style.setProperty('--pos', pos + '%');
    return pos;
  };
  const fromPointer = (e) => {
    const box = stage.getBoundingClientRect();
    range.value = Math.round(set(((e.clientX - box.left) / box.width) * 100));
  };

  let dragging = false;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    dragging = true;
    stage.classList.add('is-dragging');
    // przechwycenie wskaźnika trzyma przeciąganie także poza ramką; bez niego suwak nadal działa w jej obrębie
    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* brak aktywnego wskaźnika */ }
    fromPointer(e);
  });
  stage.addEventListener('pointermove', (e) => {
    if (dragging) fromPointer(e);
  });
  const stop = () => {
    dragging = false;
    stage.classList.remove('is-dragging');
  };
  stage.addEventListener('pointerup', stop);
  stage.addEventListener('pointercancel', stop);
  stage.addEventListener('lostpointercapture', stop);

  range.addEventListener('input', () => set(Number(range.value)));
});
