/* ==================================================================
   CHARLY EN LOS JUEGOS
   Va en juegos-material.html y juegos-free.html, antes de </body>:
       <script src="charly-juegos.js"></script>
   Le avisa a Charly, que está en el campus, cómo va y cómo terminó la partida.
   No cambia nada del juego y no manda datos a ningún otro lado.
   ================================================================== */
(function(){
  'use strict';
  const juego = (/^#e-([a-z]+)/.exec(location.hash) || [])[1];
  if (!juego || window.parent === window) return;    // solo cuando el juego está dentro del campus

  function resultado(pantalla){
    const texto = pantalla.textContent, puntaje = (pantalla.querySelector('.big') || {}).textContent || '';
    const nivel = /Pas[aá]s al nivel (\d+)/.exec(texto), cuenta = /(\d+)\s*\/\s*(\d+)/.exec(puntaje);
    const proporcion = cuenta && +cuenta[2] ? cuenta[1] / cuenta[2] : null;
    if (/nivel m[aá]ximo/i.test(texto)) return { tipo:'maximo' };
    if (nivel) return { tipo: 'nivel', n:+nivel[1] };
    if (/Se acab[oó] el tiempo/.test(texto)) return { tipo:'tiempo' };
    if (/sin vidas|Te ganaron|Ca[ií]ste en la primera/.test(texto)) return { tipo:'perdio' };
    if (pantalla.querySelector('.perf')) return { tipo:'perfecto' };
    if (/Segundo puesto|Tercer puesto/.test(texto)) return { tipo:'casi' };
    if (proporcion !== null) return { tipo: proporcion >= .8 ? 'gano' : proporcion >= .5 ? 'casi' : 'perdio' };
    if (/¡Ganaste|¡Aprobaste|¡Escapaste|¡Completaste|resuelta|r[eé]cord!/.test(texto)) return { tipo:'gano' };
    return { tipo:'listo' };
  }

  /* Terminó el juego sin ningún error */
  function impecable(pantalla){
    const texto = (pantalla.querySelector('.big') || {}).textContent || '';
    const cuenta = /(\d+)\s*\/\s*(\d+)/.exec(texto), porciento = /(\d+)\s*%/.exec(texto);
    if (/\b[1-9]\d* error/.test(pantalla.textContent)) return false;
    if (errores || (cuenta && +cuenta[1] < +cuenta[2]) || (porciento && +porciento[1] < 100)) return false;
    return aciertos > 0 && ['nivel', 'maximo', 'perfecto', 'gano', 'listo'].includes(resultado(pantalla).tipo);
  }

  const avisar = datos => window.parent.postMessage({ juego, ...datos }, '*');

  /* Aciertos y errores: los dos archivos de juegos le ponen "feliz" o "triste" al dibujo del juego con cada respuesta */
  let ultimo = 0, aciertos = 0, errores = 0;
  new MutationObserver(cambios => {
    for (const c of cambios){
      if (!c.target.matches('#jA, nav button')) continue;
      const antes = ` ${c.oldValue || ''} `, ahora = c.target.classList;
      const nuevo = ['feliz', 'triste'].find(k => ahora.contains(k) && !antes.includes(` ${k} `));
      if (!nuevo) continue;
      if (nuevo === 'triste') errores++; else aciertos++;
      if (Date.now() - ultimo < 140) continue;
      ultimo = Date.now();
      const bien = nuevo === 'feliz';
      setTimeout(() => {      // si con esta respuesta terminó la partida, habla del final y no de la respuesta
        const fin = [...document.querySelectorAll('.final,.diploma')].some(f => f.offsetParent && f.querySelector('.big'));
        if (!fin) avisar({ charly:'respuesta', bien });
      }, 120);
    }
  }).observe(document.body, { subtree:true, attributes:true, attributeFilter:['class'], attributeOldValue:true });

  /* Jugadas que no son ni acierto ni error: tocar una letra, pedir un estudio, dar vuelta una página */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('main button');
    if (b && b.closest('.niv,.nivs')) aciertos = errores = 0;      // cambió de nivel: arranca otra partida
    if (b && !b.closest('.niv,.nivs,.chip,.aud,.final,.diploma')) avisar({ charly:'accion' });
  }, true);
  document.addEventListener('input', e => { if (e.target.value) avisar({ charly:'accion' }); }, true);

  const vistas = new WeakSet();
  new MutationObserver(cambios => {
    for (const c of cambios) for (const n of c.addedNodes){
      if (n.nodeType !== 1) continue;
      const pantalla = n.matches('.final,.diploma') ? n : n.querySelector('.final,.diploma');
      if (!pantalla || vistas.has(pantalla)) continue;
      /* algunos juegos usan el mismo cartel para la pantalla de inicio: esa no cuenta */
      if (!pantalla.matches('.diploma') && !pantalla.querySelector('.big')) continue;
      vistas.add(pantalla);
      /* espera un instante: el cartel de "pasás de nivel" se agrega después */
      setTimeout(() => {
        avisar({ charly:'fin', ...resultado(pantalla), sinErrores:impecable(pantalla) });
        aciertos = errores = 0;
        /* cuando el cartel se va, empieza otra partida: Charly tiene que dejar lugar */
        const espera = setInterval(() => { if (!pantalla.isConnected || !pantalla.offsetParent){ clearInterval(espera); aciertos = errores = 0; avisar({ charly:'sigue' }); } }, 250);
      }, 350);
    }
  }).observe(document.body, { childList:true, subtree:true });
})();
