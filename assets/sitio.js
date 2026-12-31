/* guion comun del sitio: menu de celular y escenas que se deslizan */
/* fluidez: cada lienzo pregunta aqui su definicion. Se empieza en la mas alta; si el equipo no llega a moverla suave, baja un escalon y se queda ahi */
(function () {
  var dpr = window.devicePixelRatio || 1, tope = Math.min(4, Math.max(2, dpr * 1.5)), piso = Math.max(1, dpr * 0.6), esc = tope;
  var llave = 'opEsc' + location.pathname;
  try { var g = parseFloat(localStorage.getItem(llave)); if (g >= piso && g <= tope) esc = g; } catch (e) {}
  window.__esc = function () { return esc; };
  var ant = 0, lentos = 0, vistos = 0, suma = 0, espera = 30;
  function mide(t) {
    requestAnimationFrame(mide);
    var dt = t - ant; ant = t;
    if (document.hidden || dt > 250 || dt <= 0) { lentos = vistos = suma = 0; return; }
    if (espera > 0) { espera--; return; }
    vistos++; suma += dt; if (dt > 21) lentos++;
    if (vistos >= 24) {
      if (lentos >= 12 && esc > piso) { esc = Math.max(piso, esc * (suma / vistos > 33 ? 0.65 : 0.82)); espera = 12; try { localStorage.setItem(llave, esc.toFixed(3)); } catch (e) {} }
      lentos = vistos = suma = 0;
    }
  }
  requestAnimationFrame(mide);
})();
(function () {
  var nav = document.querySelector('header.sitio nav');
  if (nav) {
    var btn = document.createElement('button'); btn.className = 'mv-btn'; btn.setAttribute('aria-label', 'Menu'); btn.innerHTML = '<i></i><i></i>';
    nav.appendChild(btn);
    var menu = document.createElement('div'); menu.className = 'mv-menu';
    var html = '<button class="mv-x" aria-label="Close"></button>';
    [].forEach.call(nav.querySelectorAll(':scope > a'), function (a) { html += '<a class="mv-l' + (a.classList.contains('activo') ? ' activo' : '') + '" href="' + a.getAttribute('href') + '">' + a.textContent.trim().toLowerCase().replace(/(^|\s)\S/g, function (m) { return m.toUpperCase(); }) + '</a>'; });
    var redes = nav.querySelector('.redes'); html += '<div class="mv-redes">' + (redes ? redes.innerHTML : '') + '</div>';
    menu.innerHTML = html; document.body.appendChild(menu);
    function pon(v) { menu.classList.toggle('abierto', v); document.body.classList.toggle('mv-fijo', v); }
    btn.addEventListener('click', function () { pon(true); });
    menu.addEventListener('click', function (e) { if (e.target.closest('.mv-x') || e.target.closest('a')) pon(false); });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') pon(false); });
  }
  // en celular las escenas con texto fino se pueden deslizar de lado
  if (window.matchMedia('(max-width: 700px)').matches) {
    [].forEach.call(document.querySelectorAll('.mapa2, .tw-marco, #inCapas, #inEquipo, #inSeg'), function (el) {
      var dentro = el.id === 'inEquipo', esc = dentro ? el : (el.tagName === 'CANVAS' ? el.closest('.in-marco') || el : el);
      if (!esc || esc.parentElement.classList.contains('desliza')) return;
      var caja = document.createElement('div'); caja.className = 'desliza' + (dentro ? ' dentro' : ''); esc.parentNode.insertBefore(caja, esc); caja.appendChild(esc);
      var pista = document.createElement('div'); pista.className = 'desliza-pista' + (dentro ? ' clara' : ''); pista.textContent = 'Swipe to explore'; caja.parentNode.insertBefore(pista, caja.nextSibling);
      caja.addEventListener('scroll', function () { pista.style.opacity = 0; }, { passive: true, once: true });
    });
    window.dispatchEvent(new Event('resize'));
    // punto de partida: el mapa centrado en su nucleo, la torre en el Dashboard
    setTimeout(function () {
      [].forEach.call(document.querySelectorAll('.desliza'), function (c) {
        var q = c.querySelector('.tw-q');
        if (q) c.scrollLeft = Math.max(0, q.getBoundingClientRect().left - c.getBoundingClientRect().left + c.scrollLeft - 34);
        else if (c.querySelector('.mapa2')) c.scrollLeft = (c.scrollWidth - c.clientWidth) / 2;
      });
    }, 400);
  }
})();