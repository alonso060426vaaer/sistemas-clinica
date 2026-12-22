/* Portafolio · menú, filtros, ventana de detalle y animaciones.
   JavaScript sin compilar: se entiende en navegadores de ~6 años (sin ?. ni ??). */
(function () {
  'use strict';

  var doc = document;

  function todos(selector, raiz) {
    return Array.prototype.slice.call((raiz || doc).querySelectorAll(selector));
  }

  /* ---------- Barra: sólida al bajar, menú del teléfono ---------- */
  var nav = doc.getElementById('nav');
  var botonMenu = doc.getElementById('nav-boton');
  var arriba = doc.getElementById('arriba');

  function alBajar() {
    var y = window.pageYOffset || doc.documentElement.scrollTop;
    if (nav) nav.classList.toggle('solida', y > 40);
    if (arriba) arriba.classList.toggle('visible', y > 700);
  }
  window.addEventListener('scroll', alBajar, { passive: true });
  alBajar();

  if (botonMenu && nav) {
    botonMenu.addEventListener('click', function () {
      var abierta = nav.classList.toggle('abierta');
      botonMenu.setAttribute('aria-expanded', abierta ? 'true' : 'false');
      botonMenu.setAttribute('aria-label', abierta ? 'Cerrar menú' : 'Abrir menú');
    });
    var cerrarMenu = function () {
      nav.classList.remove('abierta');
      botonMenu.setAttribute('aria-expanded', 'false');
      botonMenu.setAttribute('aria-label', 'Abrir menú');
    };
    todos('.nav__menu a').forEach(function (a) { a.addEventListener('click', cerrarMenu); });
    /* también se cierra al tocar fuera o con Escape */
    doc.addEventListener('click', function (e) { if (!nav.contains(e.target)) cerrarMenu(); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.keyCode === 27) cerrarMenu(); });
  }

  /* ---------- Sección activa en el menú ---------- */
  var enlaces = todos('.nav__menu a');
  var secciones = enlaces.map(function (a) {
    return doc.getElementById(a.getAttribute('href').slice(1));
  });

  function marcarActivo() {
    var y = (window.pageYOffset || doc.documentElement.scrollTop) + 120;
    var actual = -1;
    secciones.forEach(function (s, i) {
      if (s && s.offsetTop <= y) actual = i;
    });
    enlaces.forEach(function (a, i) { a.classList.toggle('activo', i === actual); });
  }
  window.addEventListener('scroll', marcarActivo, { passive: true });
  marcarActivo();

  /* ---------- Filtros de proyectos ---------- */
  var tarjetas = todos('.proyecto');
  var filtros = todos('.filtro');
  var grilla = doc.querySelector('.proyectos');
  var verMas = doc.getElementById('ver-mas');
  var verMasTexto = doc.getElementById('ver-mas-texto');
  var LIMITE_TELEFONO = 6;   /* en el teléfono se ven 6 y el resto con «Ver los 15» (el CSS lo aplica solo < 640 px) */
  var expandido = false;
  var filtroActual = 'todos';

  function recortar() {
    var recorta = !expandido && filtroActual === 'todos' && tarjetas.length > LIMITE_TELEFONO;
    tarjetas.forEach(function (t, i) { t.classList.toggle('extra', recorta && i >= LIMITE_TELEFONO); });
    if (grilla) grilla.classList.toggle('recortado', recorta);
  }
  if (verMasTexto) verMasTexto.textContent = 'Ver los ' + tarjetas.length + ' proyectos';
  if (verMas) {
    verMas.addEventListener('click', function () {
      expandido = true;
      recortar();
      tarjetas.forEach(function (t) { t.classList.add('visto'); });
    });
  }
  recortar();

  filtros.forEach(function (boton) {
    var tipo = boton.getAttribute('data-filtro');
    var cuenta = tipo === 'todos' ? tarjetas.length : tarjetas.filter(function (t) {
      return (' ' + t.getAttribute('data-cat') + ' ').indexOf(' ' + tipo + ' ') !== -1;
    }).length;
    var marca = boton.querySelector('span');
    if (marca) marca.textContent = cuenta;

    boton.addEventListener('click', function () {
      filtroActual = tipo;
      recortar();
      filtros.forEach(function (f) {
        f.classList.toggle('activo', f === boton);
        f.setAttribute('aria-pressed', f === boton ? 'true' : 'false');
      });
      /* en el teléfono la fila se desliza: deja a la vista el filtro tocado */
      var fila = boton.parentNode;
      fila.scrollLeft = boton.offsetLeft - (fila.clientWidth - boton.offsetWidth) / 2;
      tarjetas.forEach(function (t) {
        var cats = ' ' + t.getAttribute('data-cat') + ' ';
        var ver = tipo === 'todos' || cats.indexOf(' ' + tipo + ' ') !== -1;
        t.classList.toggle('escondido', !ver);
        if (ver) t.classList.add('visto');
      });
    });
  });

  /* ---------- Ventana de detalle ---------- */
  var modal = doc.getElementById('modal');
  var modalCuerpo = doc.getElementById('modal-cuerpo');
  var modalCerrar = doc.getElementById('modal-cerrar');
  var ultimoFoco = null;

  function abrirDetalle(tarjeta) {
    var detalle = tarjeta.querySelector('.proyecto__detalle');
    if (!detalle || !modal) return;
    var titulo = tarjeta.querySelector('h3');
    var tipo = tarjeta.querySelector('.proyecto__tipo');
    var acciones = tarjeta.querySelector('.proyecto__acciones');

    modalCuerpo.innerHTML = '';
    if (tipo) modalCuerpo.appendChild(tipo.cloneNode(true));
    if (titulo) {
      var h = doc.createElement('h3');
      h.id = 'modal-titulo';
      h.textContent = titulo.textContent;
      modalCuerpo.appendChild(h);
    }
    var copia = detalle.cloneNode(true);
    copia.className = '';
    modalCuerpo.appendChild(copia);

    if (acciones) {
      var accionesCopia = acciones.cloneNode(true);
      todos('[data-detalle]', accionesCopia).forEach(function (b) { b.parentNode.removeChild(b); });
      if (accionesCopia.children.length) modalCuerpo.appendChild(accionesCopia);
    }

    ultimoFoco = doc.activeElement;
    modal.classList.add('abierto');
    modal.setAttribute('aria-hidden', 'false');
    doc.body.classList.add('sin-scroll');
    modal.querySelector('.modal__caja').scrollTop = 0;
    modalCerrar.focus();
  }

  function cerrarDetalle() {
    if (!modal || !modal.classList.contains('abierto')) return;
    modal.classList.remove('abierto');
    modal.setAttribute('aria-hidden', 'true');
    doc.body.classList.remove('sin-scroll');
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  }

  todos('[data-detalle]').forEach(function (boton) {
    boton.addEventListener('click', function () {
      var tarjeta = boton;
      while (tarjeta && !(tarjeta.classList && tarjeta.classList.contains('proyecto'))) tarjeta = tarjeta.parentNode;
      if (tarjeta) abrirDetalle(tarjeta);
    });
  });
  if (modalCerrar) modalCerrar.addEventListener('click', cerrarDetalle);
  if (modal) {
    modal.addEventListener('click', function (e) { if (e.target === modal) cerrarDetalle(); });
  }
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.keyCode === 27) cerrarDetalle();
  });

  /* ---------- Aparición al bajar y barras de habilidades ---------- */
  var animados = todos('.aparece');
  var barras = todos('.barras__lleno');

  function llenarBarras() {
    barras.forEach(function (b) { b.style.width = b.getAttribute('data-nivel') + '%'; });
  }

  /* Se revisa al bajar con getBoundingClientRect: funciona en cualquier navegador
     y no depende de que IntersectionObserver dispare (en pestañas ocultas a veces no lo hace). */
  var hab = doc.getElementById('habilidades');
  var barrasLlenas = false;
  var pendiente = false;

  function revisarVisibles() {
    pendiente = false;
    var alto = window.innerHeight || doc.documentElement.clientHeight;
    var quedan = [];
    animados.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < alto * 0.94 && r.bottom > 0) {
        el.classList.add('visto');
      } else if (r.top < 0) {
        el.classList.add('visto');   /* ya quedó arriba (salto con un enlace) */
      } else {
        quedan.push(el);
      }
    });
    animados = quedan;
    if (!barrasLlenas && hab && hab.getBoundingClientRect().top < alto * 0.9) {
      barrasLlenas = true;
      llenarBarras();
    }
  }
  function programarRevision() {
    if (pendiente) return;
    pendiente = true;
    setTimeout(revisarVisibles, 60);
  }
  window.addEventListener('scroll', programarRevision, { passive: true });
  window.addEventListener('resize', programarRevision);
  window.addEventListener('load', revisarVisibles);
  revisarVisibles();

  /* ---------- Año del pie ---------- */
  var anio = doc.getElementById('anio');
  if (anio) anio.textContent = new Date().getFullYear();
})();
