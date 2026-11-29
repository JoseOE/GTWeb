/* ═══════════════════════════════════════
   Panel de administración del equipo de GymTrack (admin.html)
   ───────────────────────────────────────
   Todo sale de /api/admin (AdminController): solo responde a la cuenta de
   administrador, que se crea con ADMIN_EMAIL y ADMIN_PASSWORD. Aquí solo se
   lee, salvo ocultar o volver a mostrar una reseña u opinión.
═══════════════════════════════════════ */
(function () {
    // Cualquier otra cuenta va a su propio panel.
    if (localStorage.getItem('role') !== 'admin') {
        location.replace(Sesion.destino({ role: localStorage.getItem('role') }));
        return;
    }

    const POR_PAGINA = 50;
    const moneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
    const numero = new Intl.NumberFormat('es-MX');
    const datos = { resumen: null, gimnasios: null, usuarios: null, resenas: null, bitacora: null, suscripciones: null, ejemplo: null };
    const visibles = { cuentas: POR_PAGINA, resenas: POR_PAGINA, bitacora: POR_PAGINA };

    // ═══════════════════════════ AYUDANTES ═══════════════════════════

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str == null ? '' : String(str);
        return div.innerHTML;
    }

    function api(url, opciones) {
        return fetch(url, opciones).then(res => res.json().catch(() => ({})).then(cuerpo => {
            if (res.status === 403) {
                // La sesión es de otra cuenta (o la cuenta dejó de ser administrador).
                throw new Error(cuerpo.error || 'Solo el equipo de GymTrack puede ver esto.');
            }
            if (!res.ok) throw new Error(cuerpo.error || 'No pudimos cargar la información. Intenta de nuevo.');
            return cuerpo;
        }));
    }

    function cargando(el, texto, columnas) {
        const html = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>' + texto;
        el.innerHTML = columnas
            ? '<tr><td colspan="' + columnas + '" class="text-center text-body-secondary py-5">' + html + '</td></tr>'
            : '<div class="text-center text-body-secondary py-5">' + html + '</div>';
    }

    function error(el, mensaje, reintentar, columnas) {
        const html = '<i class="bx bx-error-circle fs-1 d-block mb-2 text-danger"></i>' + escapeHtml(mensaje)
            + '<div class="mt-3"><button type="button" class="btn btn-outline-primary btn-sm rounded-pill px-3">Reintentar</button></div>';
        el.innerHTML = columnas
            ? '<tr><td colspan="' + columnas + '" class="text-center text-body-secondary py-5">' + html + '</td></tr>'
            : '<div class="text-center text-body-secondary py-5">' + html + '</div>';
        el.querySelector('button').addEventListener('click', reintentar);
    }

    function vacio(texto, icono, columnas) {
        const html = '<i class="bx ' + icono + ' fs-1 d-block mb-2 opacity-50"></i>' + texto;
        return columnas
            ? '<tr><td colspan="' + columnas + '" class="text-center text-body-secondary py-5 px-4">' + html + '</td></tr>'
            : '<div class="dash-empty text-center text-body-secondary py-5 px-4">' + html + '</div>';
    }

    function fecha(valor, conHora) {
        if (!valor) return '<span class="text-body-secondary">—</span>';
        const f = new Date(valor);
        return f.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
            + (conHora ? '<div class="small text-body-secondary">' + f.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) + '</div>' : '');
    }

    function hace(valor) {
        if (!valor) return '<span class="text-body-secondary">Sin registro</span>';
        const dias = Math.floor((Date.now() - new Date(valor).getTime()) / 86400000);
        const texto = dias <= 0 ? 'Hoy' : dias === 1 ? 'Ayer' : 'Hace ' + dias + ' días';
        return texto + '<div class="small text-body-secondary">' + new Date(valor).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) + '</div>';
    }

    function estrellas(n) {
        let html = '<span class="admin-estrellas" role="img" aria-label="' + n + ' de 5 estrellas">';
        for (let i = 1; i <= 5; i++) html += '<i class="bx ' + (i <= n ? 'bxs-star' : 'bx-star') + '" aria-hidden="true"></i>';
        return html + '</span>';
    }

    function calificacion(c) {
        if (!c || !c.total) return '<span class="text-body-secondary small">Sin calificar</span>';
        return '<span class="text-nowrap"><i class="bx bxs-star admin-estrella" aria-hidden="true"></i> <strong>'
            + c.promedio.toFixed(1) + '</strong> <span class="small text-body-secondary">(' + c.total + ')</span></span>';
    }

    function iniciales(nombre) {
        const p = (nombre || '').trim().split(/\s+/).filter(Boolean);
        return ((p[0] || '?')[0] + (p.length > 1 ? p[1][0] : '')).toUpperCase();
    }

    function tile(t) {
        return `
            <div class="col-6 col-xl-3">
                <div class="kpi-tile h-100${t.color === 'icon-danger' && String(t.valor) !== '0' ? ' es-alerta' : ''}">
                    <div class="kpi-cabeza"><span class="kpi-titulo">${t.texto}</span>${t.ejemplo ? '<span class="ejemplo-chip">Ejemplo</span>' : '<i class="bx ' + t.icono + '" aria-hidden="true"></i>'}</div>
                    <div class="kpi-value">${t.valor}</div>
                    <small class="kpi-detalle">${t.nota || ''}</small>
                </div>
            </div>`;
    }

    function elegido(nombre) {
        const el = document.querySelector('input[name="' + nombre + '"]:checked');
        return el ? el.value : '';
    }

    function normal(s) {
        return (s || '').toString().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    }

    function contiene(texto, ...campos) {
        const q = normal(texto).trim();
        return !q || campos.some(c => normal(c).includes(q));
    }

    function avisar(texto) {
        document.getElementById('admin-aviso-texto').textContent = texto;
        bootstrap.Toast.getOrCreateInstance(document.getElementById('admin-aviso')).show();
    }

    function contar(n, uno, varios, total) {
        const base = n === 1 ? '1 ' + uno : numero.format(n) + ' ' + varios;
        return total > n ? base + ' · mostrando ' + numero.format(total) : base;
    }

    // ═══════════════════════════ PESTAÑAS ═══════════════════════════

    const navLinks = document.querySelectorAll('.dash-nav-link');
    const panels = document.querySelectorAll('.dash-panel');
    const content = document.querySelector('.dash-content');

    function mostrar(key) {
        panels.forEach(p => p.classList.toggle('active', p.dataset.panel === key));
        navLinks.forEach(l => {
            const activo = l.dataset.panel === key;
            l.classList.toggle('active', activo);
            l.setAttribute('aria-selected', String(activo));
        });
        content.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        CARGAS[key]();
    }

    navLinks.forEach(l => l.addEventListener('click', () => mostrar(l.dataset.panel)));
    document.addEventListener('click', e => {
        const destino = e.target.closest('[data-goto]');
        if (!destino) return;
        if (destino.dataset.calificacion) {
            const radio = document.querySelector('input[name="resenas-cal"][value="' + destino.dataset.calificacion + '"]');
            if (radio) radio.checked = true;
        }
        mostrar(destino.dataset.goto);
    });

    // ═══════════════════════════ DATOS REALES O EJEMPLO ═══════════════════════════

    // El ejemplo lo inventa el servidor (EjemploIngresosService) y no se guarda
    // en la base. Se recuerda solo en esta pestaña del navegador: al abrir otra
    // siempre salen los datos reales.
    const CLAVE_EJEMPLO = 'adminVistaEjemplo';
    let modoEjemplo = false;
    try { modoEjemplo = sessionStorage.getItem(CLAVE_EJEMPLO) === '1'; } catch { /* sin almacenamiento: datos reales */ }

    function pedirEjemplo() {
        if (!modoEjemplo || datos.ejemplo) return Promise.resolve(datos.ejemplo);
        return api('/api/admin/suscripciones/ejemplo').then(e => { datos.ejemplo = e; return e; });
    }

    function aplicarModo() {
        document.querySelectorAll('[data-solo-ejemplo]').forEach(el => el.classList.toggle('d-none', !modoEjemplo));
        document.querySelectorAll('[data-solo-real]').forEach(el => el.classList.toggle('d-none', modoEjemplo));
        document.querySelectorAll('[data-modo]').forEach(r => { r.checked = r.value === (modoEjemplo ? 'ejemplo' : 'real'); });
    }

    document.querySelectorAll('[data-modo]').forEach(r => r.addEventListener('change', () => {
        modoEjemplo = r.value === 'ejemplo';
        try { sessionStorage.setItem(CLAVE_EJEMPLO, modoEjemplo ? '1' : '0'); } catch { /* sin almacenamiento */ }
        aplicarModo();
        CARGAS[document.querySelector('.dash-panel.active').dataset.panel]();
    }));

    // ═══════════════════════════ RESUMEN ═══════════════════════════

    function cargarResumen(forzar) {
        const kpis = document.getElementById('resumen-kpis');
        const malas = document.getElementById('resumen-malas');
        const top = document.getElementById('resumen-top');
        if (!forzar && datos.resumen && datos.resenas && datos.gimnasios && (!modoEjemplo || datos.ejemplo)) return pintarResumen();
        kpis.innerHTML = '<div class="col-12" id="resumen-estado"></div>';
        cargando(document.getElementById('resumen-estado'), 'Cargando la plataforma…');
        cargando(malas, 'Cargando…');
        cargando(top, 'Cargando…');
        Promise.all([api('/api/admin/resumen'), api('/api/admin/resenas'), api('/api/admin/gimnasios'), pedirEjemplo()])
            .then(([r, resenas, gimnasios]) => {
                datos.resumen = r;
                datos.resenas = resenas;
                datos.gimnasios = gimnasios;
                pintarResumen();
                llenarGimnasiosFiltro();
                pintarInsigniaMalas();
            })
            .catch(err => {
                kpis.innerHTML = '<div class="col-12 dash-empty" id="resumen-estado"></div>';
                error(document.getElementById('resumen-estado'), err.message, () => cargarResumen(true));
                malas.innerHTML = '';
                top.innerHTML = '';
            });
    }

    function pintarResumen() {
        // Se cambió a Ejemplo mientras cargaba: lo pinta la carga que ya lo pidió.
        if (modoEjemplo && !datos.ejemplo) return;
        const r = datos.resumen;
        const ej = modoEjemplo ? datos.ejemplo : null;
        const malasTotal = r.resenas.malas + r.opiniones.malas;
        const cubiertos = datos.gimnasios.filter(g => g.suscripcion === 'AL_DIA' || g.suscripcion === 'POR_VENCER');
        const alDia = ej ? ej.conteo.AL_DIA + ej.conteo.POR_VENCER : cubiertos.length;
        const cortesias = cubiertos.filter(g => g.planSuscripcion === 'cortesia').length;
        const ingresos = ej || r;
        document.getElementById('resumen-kpis').innerHTML = [
            ej
                ? { valor: numero.format(ej.gimnasios.length), texto: 'Gimnasios', nota: 'Se han suscrito desde dic 2024', color: 'icon-brand', ejemplo: true }
                : { valor: numero.format(r.gimnasios), texto: 'Gimnasios', nota: numero.format(r.duenos) + ' dueños', icono: 'bx-store-alt', color: 'icon-brand' },
            { valor: numero.format(r.miembros), texto: 'Miembros', nota: numero.format(r.cuentasNuevas30) + ' cuentas nuevas en 30 días', icono: 'bx-group', color: 'icon-info' },
            { valor: moneda.format(ingresos.cobradoAnio), texto: 'Ingresos por suscripciones', nota: 'Este año · ' + moneda.format(ingresos.cobradoMes) + ' este mes', icono: 'bx-line-chart', color: 'icon-success', ejemplo: !!ej },
            { valor: numero.format(malasTotal), texto: 'Reseñas malas', nota: 'De ' + numero.format(r.resenas.total + r.opiniones.total) + ' reseñas y opiniones', icono: 'bx-error', color: malasTotal ? 'icon-danger' : 'icon-success' },
            { valor: r.resenas.total ? r.resenas.promedio.toFixed(1) + '★' : '—', texto: 'Productos', nota: numero.format(r.resenas.total) + ' reseñas', icono: 'bx-package', color: 'icon-warning' },
            { valor: r.opiniones.total ? r.opiniones.promedio.toFixed(1) + '★' : '—', texto: 'Gimnasios', nota: numero.format(r.opiniones.total) + ' opiniones', icono: 'bx-star', color: 'icon-warning' },
            { valor: numero.format(alDia), texto: 'Suscripciones al día', nota: ej ? contar(ej.conteo.GRACIA + ej.conteo.VENCIDA, 'vencida', 'vencidas', 0) : numero.format(cortesias) + ' con cortesía', icono: 'bx-badge-check', color: 'icon-success', ejemplo: !!ej },
            { valor: numero.format(r.resenas.buenas + r.opiniones.buenas), texto: 'Reseñas buenas', nota: 'De 4 y 5 estrellas', icono: 'bx-like', color: 'icon-success' }
        ].map(tile).join('');

        const malas = datos.resenas.filter(x => x.estrellas <= 2).slice(0, 5);
        document.getElementById('resumen-malas').innerHTML = malas.length
            ? '<ul class="list-unstyled mb-0">' + malas.map(x => `
                <li class="admin-fila">
                    <div class="d-flex justify-content-between gap-2">
                        <div style="min-width:0">
                            ${estrellas(x.estrellas)}
                            <span class="small text-body-secondary ms-1">${escapeHtml(x.tipo === 'producto' ? x.producto : 'Opinión del gimnasio')} · ${escapeHtml(x.gimnasio)}</span>
                            <div class="admin-texto-corto">${escapeHtml(x.texto || '(sin comentario)')}</div>
                        </div>
                        <small class="text-body-secondary text-nowrap">${new Date(x.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}</small>
                    </div>
                </li>`).join('') + '</ul>'
            : '<div class="text-center text-body-secondary py-5 px-4"><i class="bx bx-happy fs-1 d-block mb-2 opacity-50"></i>No hay reseñas malas. 🎉</div>';

        // Ya vienen ordenados por lo que han pagado; los que no han pagado no salen.
        const conPagos = ej
            ? [...ej.gimnasios].sort((a, b) => b.pagadoSuscripcion - a.pagadoSuscripcion).map(g => ({ ...g, planSuscripcion: g.plan }))
            : datos.gimnasios;
        const top = conPagos.filter(g => g.pagadoSuscripcion > 0).slice(0, 5);
        const maximo = Math.max(1, ...top.map(g => g.pagadoSuscripcion));
        document.getElementById('resumen-top').innerHTML = top.length
            ? '<ul class="list-unstyled mb-0">' + top.map((g, i) => `
                <li class="admin-fila">
                    <div class="d-flex justify-content-between align-items-baseline gap-2 mb-1">
                        <span class="fw-semibold text-truncate">${i + 1}. ${escapeHtml(g.nombre)}</span>
                        <span class="fw-semibold text-nowrap">${moneda.format(g.pagadoSuscripcion)}</span>
                    </div>
                    <div class="progress admin-barra" role="presentation"><div class="progress-bar" style="width:${Math.round(g.pagadoSuscripcion * 100 / maximo)}%"></div></div>
                    <small class="text-body-secondary">${contar(g.pagosSuscripcion, 'pago', 'pagos', 0)} · ${PLANES_SUSCRIPCION[g.planSuscripcion] || 'Sin plan'}</small>
                </li>`).join('') + '</ul>'
            : '<div class="text-center text-body-secondary py-5 px-4"><i class="bx bx-badge-check fs-1 d-block mb-2 opacity-50"></i>Todavía ningún gimnasio ha pagado su suscripción.</div>';
        if (ej) pintarGanancia(ej);
    }

    // ─── Ganancia estimada (solo en la vista de ejemplo) ───

    function mesTexto(periodo, formato) {
        return new Date(periodo + '-01T12:00:00Z').toLocaleDateString('es-MX', { ...formato, timeZone: 'UTC' });
    }

    function pintarGanancia(ej) {
        const { meses, anios, total } = ej.resultado;
        const s = ej.supuestos;
        const enCurso = meses.length - 1;
        const mesAnio = p => mesTexto(p, { month: 'short', year: 'numeric' });
        document.getElementById('ganancia-periodo').textContent =
            'De ' + mesAnio(meses[0].periodo) + ' al ' + fechaIso(ej.hoy) + ', con los precios actuales en todo el periodo.';

        // La cuenta completa: lo cobrado menos cada costo.
        const resta = n => (n ? '−' : '') + moneda.format(n);
        const renglon = (texto, valor, clase) => `<div class="${clase || ''}"><dt>${texto}</dt><dd>${valor}</dd></div>`;
        document.getElementById('ganancia-cuenta').innerHTML =
            renglon('Cobrado', moneda.format(total.cobrado))
            + renglon('IVA', resta(total.iva))
            + renglon('Comisiones', resta(total.comisiones))
            + renglon('Infraestructura', resta(total.infraestructura))
            + renglon('Ganancia estimada', moneda.format(total.ganancia), 'es-total');

        // Una barra por mes, con el mes en curso en tinta; abajo, el año de cada grupo.
        const mayor = Math.max(1, ...meses.map(m => m.cobrado));
        const lectura = (m, i) => mesTexto(m.periodo, { month: 'long', year: 'numeric' }) + (i === enCurso ? ' (en curso)' : '')
            + ' · ' + moneda.format(m.cobrado) + ' · ' + contar(m.pagos, 'pago', 'pagos', 0);
        const mejor = meses.reduce((a, m, i) => (m.cobrado > meses[a].cobrado ? i : a), 0);
        const reposo = 'Mejor mes: ' + lectura(meses[mejor], mejor);
        const caja = document.getElementById('ganancia-barras');
        caja.innerHTML = '<ol class="resumen-barras ganancia-barras">' + meses.map((m, i) => `
            <li class="${i === enCurso ? 'es-hoy' : ''}${m.cobrado ? '' : ' sin-venta'}" tabindex="0" data-texto="${escapeHtml(lectura(m, i))}" style="--alto:${(m.cobrado / mayor * 100).toFixed(1)}%;--orden:${i}">
                <span class="resumen-barra" aria-hidden="true"></span>
                <span class="resumen-barra-dia" aria-hidden="true">${mesTexto(m.periodo, { month: 'short' })[0].toUpperCase()}</span>
                <span class="visually-hidden">${escapeHtml(lectura(m, i))}</span>
            </li>`).join('') + '</ol>'
            + '<div class="ganancia-ejes" style="--meses:' + meses.length + '" aria-hidden="true">' + anios.map(a =>
                `<span class="${a.meses < 3 ? 'es-corto' : ''}" style="grid-column:span ${a.meses}">${a.periodo}</span>`).join('') + '</div>'
            + '<p class="resumen-barras-lectura small mb-0" id="ganancia-lectura">' + escapeHtml(reposo) + '</p>';
        const texto = document.getElementById('ganancia-lectura');
        const lista = caja.querySelector('.resumen-barras');
        const leer = e => { const li = e.target.closest('li'); if (li) texto.textContent = li.dataset.texto; };
        lista.addEventListener('mouseover', leer);
        lista.addEventListener('focusin', leer);
        lista.addEventListener('mouseleave', () => { texto.textContent = reposo; });
        lista.addEventListener('focusout', () => { texto.textContent = reposo; });

        // Las mismas cifras en tabla.
        const encabezado = periodo => `<tr><th scope="col" class="ps-4">${periodo}</th><th scope="col">Cobrado</th><th scope="col">IVA</th><th scope="col">Comisiones</th><th scope="col">Infraestructura</th><th scope="col" class="pe-4">Ganancia</th></tr>`;
        const fila = (titulo, c) => `<tr><th scope="row" class="ps-4">${titulo}</th>`
            + [moneda.format(c.cobrado), resta(c.iva), resta(c.comisiones), resta(c.infraestructura)].map(v => `<td>${v}</td>`).join('')
            + `<td class="pe-4 fw-bold">${c.ganancia < 0 ? resta(-c.ganancia) : moneda.format(c.ganancia)}</td></tr>`;
        const rango = (a, i) => {
            const delAnio = meses.filter(m => m.periodo.startsWith(a.periodo));
            const corto = p => mesTexto(p, { month: 'short' });
            if (delAnio.length === 12 && i < anios.length - 1) return a.periodo;
            const de = corto(delAnio[0].periodo);
            const hasta = corto(delAnio[delAnio.length - 1].periodo);
            return a.periodo + ' <span class="fw-normal text-body-secondary">(' + (de === hasta ? 'solo ' + de : de + '–' + hasta) + ')</span>';
        };
        document.getElementById('ganancia-encabezado').innerHTML = encabezado('Año');
        document.getElementById('ganancia-anios').innerHTML = anios.map((a, i) => fila(rango(a, i), a)).join('');
        document.getElementById('ganancia-total').innerHTML = fila('Total', total);
        document.getElementById('ganancia-encabezado-meses').innerHTML = encabezado('Mes');
        document.getElementById('ganancia-meses').innerHTML = meses.map((m, i) => fila(mesAnio(m.periodo) + (i === enCurso ? ' (en curso)' : ''), m)).join('');

        document.getElementById('ganancia-supuestos').textContent =
            'Supuestos: los precios incluyen ' + s.ivaPorcentaje + '% de IVA, que no es ganancia. Comisión de ' + s.comisionPorcentaje + '% + '
            + moneda.format(s.comisionFija) + ' por pago (tarjeta nacional en Stripe, sin su IVA). Infraestructura aproximada de ' + moneda.format(s.infraestructuraMes)
            + ' al mes: servidor, base de datos y correo. El mes en curso la incluye completa. No descuenta sueldos, publicidad ni impuestos sobre la renta.';
    }

    function pintarInsigniaMalas() {
        const insignia = document.getElementById('resenas-nav-malas');
        const n = datos.resenas.filter(x => x.estrellas <= 2 && !x.oculta).length;
        insignia.textContent = n;
        insignia.classList.toggle('d-none', !n);
    }

    // ═══════════════════════════ GIMNASIOS ═══════════════════════════

    function cargarGimnasios(forzar) {
        const tbody = document.getElementById('gimnasios-tbody');
        if (!forzar && datos.gimnasios) return pintarGimnasios();
        cargando(tbody, 'Cargando los gimnasios…', 6);
        api('/api/admin/gimnasios')
            .then(g => { datos.gimnasios = g; pintarGimnasios(); llenarGimnasiosFiltro(); })
            .catch(err => error(tbody, err.message, () => cargarGimnasios(true), 6));
    }

    function pintarGimnasios() {
        const q = document.getElementById('gimnasios-buscar').value;
        const lista = datos.gimnasios.filter(g => contiene(q, g.nombre, g.dueno && g.dueno.nombre, g.dueno && g.dueno.email));
        document.getElementById('gimnasios-conteo').textContent = contar(lista.length, 'gimnasio', 'gimnasios', 0);
        document.getElementById('gimnasios-tbody').innerHTML = lista.length ? lista.map(g => `
            <tr>
                <td class="ps-4 admin-celda-principal">
                    <div class="d-flex align-items-center gap-3">
                        ${g.foto || g.logo
                            ? '<img src="' + escapeHtml(g.foto || g.logo) + '" alt="" class="admin-miniatura" loading="lazy">'
                            : '<div class="admin-miniatura d-flex align-items-center justify-content-center" style="background:' + escapeHtml(g.colorPrimario || '#6c757d') + '"><i class="bx bx-dumbbell text-white" aria-hidden="true"></i></div>'}
                        <div style="min-width:0">
                            <div class="fw-semibold">${escapeHtml(g.nombre)}</div>
                            <div class="small text-body-secondary">${g.enDirectorio ? 'En el directorio' : 'Fuera del directorio'}${g.creado ? ' · desde ' + new Date(g.creado).toLocaleDateString('es-MX', { month: 'short', year: 'numeric' }) : ''}</div>
                        </div>
                    </div>
                </td>
                <td>${g.dueno ? escapeHtml(g.dueno.nombre) + '<div class="small text-body-secondary">' + escapeHtml(g.dueno.email) + '</div>' : '<span class="text-body-secondary">Sin dueño</span>'}</td>
                <td class="text-end">${numero.format(g.miembros)}</td>
                <td class="text-nowrap"><span class="suscripcion-chip ${ESTADOS_SUSCRIPCION[g.suscripcion].clase}">${ESTADOS_SUSCRIPCION[g.suscripcion].texto}</span>
                    <div class="small text-body-secondary mt-1">${PLANES_SUSCRIPCION[g.planSuscripcion] || 'Sin plan'} · ${g.pagosSuscripcion ? moneda.format(g.pagadoSuscripcion) + ' pagados' : 'sin pagos'}</div></td>
                <td>${calificacion(g.opiniones)}</td>
                <td class="pe-4">${calificacion(g.resenas)}</td>
            </tr>`).join('') : vacio('Ningún gimnasio coincide con la búsqueda.', 'bx-search', 6);
    }

    document.getElementById('gimnasios-buscar').addEventListener('input', () => datos.gimnasios && pintarGimnasios());

    // ═══════════════════════════ CUENTAS ═══════════════════════════

    const ROLES = {
        owner: ['Dueño', 'bg-primary-subtle text-primary-emphasis'],
        member: ['Miembro', 'bg-info-subtle text-info-emphasis'],
        admin: ['Administrador', 'bg-dark text-white']
    };
    const ESTADOS = { active: 'Activo', pending: 'Solicitud pendiente', inactive: 'Dado de baja', none: 'Sin gimnasio' };

    function cargarCuentas(forzar) {
        const tbody = document.getElementById('cuentas-tbody');
        if (!forzar && datos.usuarios) return pintarCuentas();
        cargando(tbody, 'Cargando las cuentas…', 5);
        api('/api/admin/usuarios')
            .then(u => { datos.usuarios = u; pintarCuentas(); })
            .catch(err => error(tbody, err.message, () => cargarCuentas(true), 5));
    }

    function pintarCuentas() {
        const q = document.getElementById('cuentas-buscar').value;
        const rol = elegido('cuentas-rol');
        const sinDemo = document.getElementById('cuentas-sin-demo').checked;
        const lista = datos.usuarios.filter(u => (!rol || u.rol === rol) && (!sinDemo || !u.demo)
            && contiene(q, u.nombre, u.email, u.gimnasio));
        document.getElementById('cuentas-conteo').textContent = contar(Math.min(lista.length, visibles.cuentas), 'cuenta', 'cuentas', 0)
            + (lista.length > visibles.cuentas ? ' de ' + numero.format(lista.length) : '');
        document.getElementById('cuentas-mas-caja').classList.toggle('d-none', lista.length <= visibles.cuentas);
        document.getElementById('cuentas-tbody').innerHTML = lista.length ? lista.slice(0, visibles.cuentas).map(u => {
            const [etiqueta, clase] = ROLES[u.rol] || [u.rol || '—', 'bg-secondary-subtle text-secondary-emphasis'];
            return `
                <tr>
                    <td class="ps-4 admin-celda-principal">
                        <div class="fw-semibold">${escapeHtml(u.nombre)}${u.demo ? ' <span class="badge rounded-pill bg-secondary-subtle text-secondary-emphasis ms-1">Demo</span>' : ''}</div>
                        <div class="small text-body-secondary">${escapeHtml(u.email)}${u.correoVerificado ? '' : ' · <span class="text-warning-emphasis">correo sin verificar</span>'}</div>
                    </td>
                    <td><span class="badge rounded-pill ${clase}">${etiqueta}</span>${u.rol === 'member' && u.estado ? '<div class="small text-body-secondary mt-1">' + escapeHtml(ESTADOS[u.estado] || u.estado) + '</div>' : ''}</td>
                    <td>${u.gimnasio ? escapeHtml(u.gimnasio) : '<span class="text-body-secondary">—</span>'}</td>
                    <td class="text-nowrap">${fecha(u.creado)}</td>
                    <td class="pe-4 text-nowrap">${hace(u.ultimoAcceso)}</td>
                </tr>`;
        }).join('') : vacio('Ninguna cuenta coincide con los filtros.', 'bx-search', 5);
    }

    document.getElementById('cuentas-buscar').addEventListener('input', () => { visibles.cuentas = POR_PAGINA; datos.usuarios && pintarCuentas(); });
    document.querySelectorAll('input[name="cuentas-rol"], #cuentas-sin-demo').forEach(el =>
        el.addEventListener('change', () => { visibles.cuentas = POR_PAGINA; datos.usuarios && pintarCuentas(); }));
    document.getElementById('cuentas-mas').addEventListener('click', () => { visibles.cuentas += POR_PAGINA; pintarCuentas(); });

    // ═══════════════════════════ RESEÑAS ═══════════════════════════

    function llenarGimnasiosFiltro() {
        const select = document.getElementById('resenas-gym');
        if (!datos.gimnasios || select.options.length > 1) return;
        datos.gimnasios.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
            .forEach(g => select.add(new Option(g.nombre, g.id)));
    }

    function cargarResenas(forzar) {
        const lista = document.getElementById('resenas-lista');
        if (!forzar && datos.resenas) { llenarGimnasiosFiltro(); return pintarResenas(); }
        cargando(lista, 'Cargando las reseñas…');
        Promise.all([api('/api/admin/resenas'), datos.gimnasios ? Promise.resolve(datos.gimnasios) : api('/api/admin/gimnasios')])
            .then(([r, g]) => { datos.resenas = r; datos.gimnasios = g; llenarGimnasiosFiltro(); pintarResenas(); pintarInsigniaMalas(); })
            .catch(err => error(lista, err.message, () => cargarResenas(true)));
    }

    function filtrarResenas() {
        const tipo = elegido('resenas-tipo');
        const cal = elegido('resenas-cal');
        const vis = elegido('resenas-vis');
        const gym = document.getElementById('resenas-gym').value;
        const q = document.getElementById('resenas-buscar').value;
        return datos.resenas.filter(x => (!tipo || x.tipo === tipo)
            && (!cal || (cal === 'buenas' ? x.estrellas >= 4 : cal === 'regulares' ? x.estrellas === 3 : x.estrellas <= 2))
            && (!vis || (vis === 'ocultas') === x.oculta)
            && (!gym || x.gymId === gym)
            && contiene(q, x.texto, x.autor, x.email, x.producto, x.gimnasio));
    }

    function pintarKpisResenas(lista) {
        const prom = l => l.length ? (l.reduce((s, x) => s + x.estrellas, 0) / l.length).toFixed(1) + '★' : '—';
        document.getElementById('resenas-kpis').innerHTML = [
            { valor: numero.format(lista.length), texto: 'Con estos filtros', nota: 'Promedio ' + prom(lista), icono: 'bx-filter-alt', color: 'icon-brand' },
            { valor: numero.format(lista.filter(x => x.estrellas >= 4).length), texto: 'Buenas', nota: 'De 4 y 5 estrellas', icono: 'bx-like', color: 'icon-success' },
            { valor: numero.format(lista.filter(x => x.estrellas === 3).length), texto: 'Regulares', nota: 'De 3 estrellas', icono: 'bx-meh', color: 'icon-warning' },
            { valor: numero.format(lista.filter(x => x.estrellas <= 2).length), texto: 'Malas', nota: 'De 1 y 2 estrellas', icono: 'bx-dislike', color: 'icon-danger' }
        ].map(tile).join('');
    }

    function tarjetaResena(x) {
        const esProducto = x.tipo === 'producto';
        const tono = x.estrellas >= 4 ? 'buena' : x.estrellas === 3 ? 'regular' : 'mala';
        const insignias = [
            esProducto
                ? '<span class="badge rounded-pill bg-warning-subtle text-warning-emphasis"><i class="bx bx-package"></i> Producto</span>'
                : '<span class="badge rounded-pill bg-primary-subtle text-primary-emphasis"><i class="bx bx-store-alt"></i> Gimnasio</span>',
            x.oculta ? '<span class="badge rounded-pill bg-secondary"><i class="bx bx-hide"></i> Oculta</span>' : '',
            !esProducto && x.enCarrusel ? '<span class="badge rounded-pill bg-success-subtle text-success-emphasis"><i class="bx bx-carousel"></i> En la portada</span>' : ''
        ].join(' ');
        return `
            <article class="admin-resena admin-resena-${tono}${x.oculta ? ' admin-resena-oculta' : ''}" data-id="${escapeHtml(x.id)}" data-tipo="${x.tipo}">
                <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                    <div>
                        ${estrellas(x.estrellas)}
                        <div class="small fw-semibold mt-1">${escapeHtml(esProducto ? x.producto : 'Opinión sobre el gimnasio')}<span class="text-body-secondary fw-normal"> · ${escapeHtml(x.gimnasio)}</span></div>
                    </div>
                    <div class="d-flex flex-wrap gap-1 justify-content-end">${insignias}</div>
                </div>
                <p class="mb-3 admin-resena-texto">${x.texto ? escapeHtml(x.texto) : '<span class="text-body-secondary fst-italic">Sin comentario, solo estrellas.</span>'}</p>
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <div class="small text-body-secondary" style="min-width:0">
                        <i class="bx bx-user" aria-hidden="true"></i> <span class="fw-semibold text-body">${escapeHtml(x.autor)}</span>${x.rolAutor ? ' (' + escapeHtml(x.rolAutor) + ')' : ''}
                        ${x.email ? ' · ' + escapeHtml(x.email) : ''}
                        · ${new Date(x.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                    <button type="button" class="btn btn-sm rounded-pill px-3 ${x.oculta ? 'btn-outline-success' : 'btn-outline-secondary'}" data-visibilidad="${x.oculta ? 'mostrar' : 'ocultar'}">
                        <i class="bx ${x.oculta ? 'bx-show' : 'bx-hide'}" aria-hidden="true"></i> ${x.oculta ? 'Volver a mostrar' : 'Ocultar'}
                    </button>
                </div>
            </article>`;
    }

    function pintarResenas() {
        const lista = filtrarResenas();
        pintarKpisResenas(lista);
        document.getElementById('resenas-conteo').textContent = lista.length
            ? (lista.length > visibles.resenas ? 'Mostrando ' + visibles.resenas + ' de ' + numero.format(lista.length) : contar(lista.length, 'resultado', 'resultados', 0)) + ', lo más reciente primero'
            : '';
        document.getElementById('resenas-mas-caja').classList.toggle('d-none', lista.length <= visibles.resenas);
        document.getElementById('resenas-lista').innerHTML = lista.length
            ? lista.slice(0, visibles.resenas).map(tarjetaResena).join('')
            : vacio('No hay reseñas con estos filtros.', 'bx-star');
    }

    document.querySelectorAll('input[name="resenas-tipo"], input[name="resenas-cal"], input[name="resenas-vis"], #resenas-gym').forEach(el =>
        el.addEventListener('change', () => { visibles.resenas = POR_PAGINA; datos.resenas && pintarResenas(); }));
    document.getElementById('resenas-buscar').addEventListener('input', () => { visibles.resenas = POR_PAGINA; datos.resenas && pintarResenas(); });
    document.getElementById('resenas-mas').addEventListener('click', () => { visibles.resenas += POR_PAGINA; pintarResenas(); });

    // Ocultar / volver a mostrar: la reseña deja de contar en el promedio del
    // producto; la opinión sale (o regresa) al carrusel de la portada.
    document.getElementById('resenas-lista').addEventListener('click', e => {
        const boton = e.target.closest('[data-visibilidad]');
        if (!boton) return;
        const tarjeta = boton.closest('.admin-resena');
        const x = datos.resenas.find(r => r.id === tarjeta.dataset.id && r.tipo === tarjeta.dataset.tipo);
        if (!x) return;
        const oculta = boton.dataset.visibilidad === 'ocultar';
        boton.disabled = true;
        const ruta = x.tipo === 'producto' ? '/api/admin/resenas/' : '/api/admin/opiniones/';
        api(ruta + encodeURIComponent(x.id) + '/visibilidad', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ oculta })
        }).then(r => {
            x.oculta = r.oculta;
            if ('enCarrusel' in r) x.enCarrusel = r.enCarrusel;
            pintarResenas();
            pintarInsigniaMalas();
            avisar(oculta
                ? (x.tipo === 'producto' ? 'Reseña oculta: ya no cuenta en el promedio del producto.' : 'Opinión oculta: ya no sale en la portada.')
                : (x.tipo === 'producto' ? 'La reseña se volvió a mostrar.' : 'La opinión se volvió a mostrar' + (x.enCarrusel ? ' y regresa a la portada.' : '.')));
        }).catch(err => { boton.disabled = false; avisar(err.message); });
    });

    // ═══════════════════════════ BITÁCORA ═══════════════════════════

    const SESION = ['LOGIN_EXITOSO', 'LOGIN_FALLIDO', 'LOGIN_BLOQUEADO', 'CONTRASENA_CAMBIADA', 'CONTRASENA_RESTABLECIDA', 'CORREO_CAMBIADO'];
    const ALERTA = ['LOGIN_FALLIDO', 'LOGIN_BLOQUEADO', 'ACCESO_DENEGADO'];
    const MODERACION = ['RESENA_MODERADA', 'OPINION_MODERADA'];
    const ICONOS = {
        LOGIN_EXITOSO: ['bx-log-in', 'icon-success'], LOGIN_FALLIDO: ['bx-error', 'icon-danger'],
        LOGIN_BLOQUEADO: ['bx-lock-alt', 'icon-danger'], ACCESO_DENEGADO: ['bx-block', 'icon-danger'],
        CONTRASENA_CAMBIADA: ['bx-key', 'icon-warning'], CONTRASENA_RESTABLECIDA: ['bx-key', 'icon-warning'],
        CORREO_CAMBIADO: ['bx-envelope', 'icon-info'], RESENA_MODERADA: ['bx-hide', 'icon-brand'],
        OPINION_MODERADA: ['bx-hide', 'icon-brand'], VENTA_MOSTRADOR: ['bx-store', 'icon-success'],
        PAGO_REGISTRADO: ['bx-credit-card', 'icon-success'], PEDIDO_REEMBOLSADO: ['bx-undo', 'icon-warning'],
        PEDIDO_CANCELADO: ['bx-x-circle', 'icon-warning'], PEDIDO_ENTREGADO: ['bx-package', 'icon-info']
    };

    function dispositivo(agente) {
        if (!agente) return 'Desconocido';
        if (/okhttp|CFNetwork|Expo|Dalvik/i.test(agente)) return 'App GymTrack';
        const so = /Android/i.test(agente) ? 'Android' : /iPhone|iPad/i.test(agente) ? 'iOS' : /Windows/i.test(agente) ? 'Windows' : /Mac OS/i.test(agente) ? 'macOS' : /Linux/i.test(agente) ? 'Linux' : '';
        const nav = /Edg\//.test(agente) ? 'Edge' : /OPR\//.test(agente) ? 'Opera' : /Chrome\//.test(agente) ? 'Chrome' : /Firefox\//.test(agente) ? 'Firefox' : /Safari\//.test(agente) ? 'Safari' : /node/i.test(agente) ? 'Script' : 'Otro';
        return nav + (so ? ' en ' + so : '');
    }

    function cargarBitacora(forzar) {
        const tbody = document.getElementById('bitacora-tbody');
        if (!forzar && datos.bitacora) return pintarBitacora();
        cargando(tbody, 'Cargando la bitácora…', 4);
        api('/api/admin/bitacora?limite=1000')
            .then(b => { datos.bitacora = b; pintarBitacora(); })
            .catch(err => error(tbody, err.message, () => cargarBitacora(true), 4));
    }

    function pintarBitacora() {
        const semana = datos.bitacora.filter(e => new Date(e.fecha).getTime() >= Date.now() - 7 * 86400000);
        const cuantos = tipos => numero.format(semana.filter(e => tipos.includes(e.tipo)).length);
        document.getElementById('bitacora-kpis').innerHTML = [
            { valor: cuantos(['LOGIN_EXITOSO']), texto: 'Inicios de sesión', nota: 'Últimos 7 días', icono: 'bx-log-in', color: 'icon-success' },
            { valor: cuantos(['LOGIN_FALLIDO', 'LOGIN_BLOQUEADO']), texto: 'Contraseñas incorrectas', nota: 'Últimos 7 días', icono: 'bx-error', color: 'icon-danger' },
            { valor: cuantos(['ACCESO_DENEGADO']), texto: 'Accesos negados', nota: 'Últimos 7 días', icono: 'bx-block', color: 'icon-warning' },
            { valor: numero.format(new Set(semana.filter(e => e.tipo === 'LOGIN_EXITOSO').map(e => e.userId)).size), texto: 'Cuentas activas', nota: 'Entraron en 7 días', icono: 'bx-user-check', color: 'icon-brand' }
        ].map(tile).join('');

        const tipo = elegido('bitacora-filtro');
        const q = document.getElementById('bitacora-buscar').value;
        const lista = datos.bitacora.filter(e => (!tipo
                || (tipo === 'alertas' && ALERTA.includes(e.tipo))
                || (tipo === 'sesion' && SESION.includes(e.tipo))
                || (tipo === 'admin' && MODERACION.includes(e.tipo)))
            && contiene(q, e.email, e.gimnasio, e.ip, e.descripcion));
        document.getElementById('bitacora-conteo').textContent = lista.length
            ? contar(lista.length, 'evento', 'eventos', 0) + (lista.length > visibles.bitacora ? ' · mostrando los ' + visibles.bitacora + ' más recientes' : '')
            : '';
        document.getElementById('bitacora-mas-caja').classList.toggle('d-none', lista.length <= visibles.bitacora);
        document.getElementById('bitacora-tbody').innerHTML = lista.length ? lista.slice(0, visibles.bitacora).map(e => {
            const [icono, color] = ICONOS[e.tipo] || ['bx-edit', 'icon-info'];
            return `
                <tr${e.ruta ? ' title="' + escapeHtml((e.metodo || '') + ' ' + e.ruta) + '"' : ''}>
                    <td class="ps-4">
                        <div class="d-flex align-items-center gap-3">
                            <div class="icon-circle ${color} rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width:36px;height:36px">
                                <i class='bx ${icono}' aria-hidden="true"></i>
                            </div>
                            <div style="min-width:0">
                                <div class="fw-semibold">${escapeHtml(e.descripcion)}${ALERTA.includes(e.tipo) ? ' <span class="badge rounded-pill bg-danger-subtle text-danger-emphasis ms-1">Alerta</span>' : ''}</div>
                                ${e.email ? '<div class="small text-body-secondary text-truncate" style="max-width:320px">' + escapeHtml(e.email) + '</div>' : ''}
                            </div>
                        </div>
                    </td>
                    <td class="text-nowrap">${fecha(e.fecha, true)}</td>
                    <td>${e.gimnasio ? escapeHtml(e.gimnasio) : '<span class="text-body-secondary">—</span>'}</td>
                    <td class="pe-4 text-nowrap">${escapeHtml(dispositivo(e.agente))}<div class="small text-body-secondary">${escapeHtml(e.ip || '')}</div></td>
                </tr>`;
        }).join('') : vacio('No hay eventos con estos filtros.', 'bx-shield', 4);
    }

    document.querySelectorAll('input[name="bitacora-filtro"]').forEach(el =>
        el.addEventListener('change', () => { visibles.bitacora = POR_PAGINA; datos.bitacora && pintarBitacora(); }));
    document.getElementById('bitacora-buscar').addEventListener('input', () => { visibles.bitacora = POR_PAGINA; datos.bitacora && pintarBitacora(); });
    document.getElementById('bitacora-mas').addEventListener('click', () => { visibles.bitacora += POR_PAGINA; pintarBitacora(); });

    // ═══════════════════════════ SUSCRIPCIONES ═══════════════════════════

    const ESTADOS_SUSCRIPCION = {
        AL_DIA: { texto: 'Al día', clase: 'es-al-dia' },
        POR_VENCER: { texto: 'Por vencer', clase: 'es-por-vencer' },
        GRACIA: { texto: 'En gracia', clase: 'es-gracia' },
        VENCIDA: { texto: 'Solo lectura', clase: 'es-vencida' }
    };
    const PLANES_SUSCRIPCION = { anual: 'Anual', mensual: 'Mensual', cortesia: 'Cortesía' };
    let cortesiaGym = null;

    function fechaIso(iso) {
        if (!iso) return '—';
        const d = new Date(String(iso).slice(0, 10) + 'T12:00:00Z');
        return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    }

    function cargarSuscripciones(forzar) {
        const tbody = document.getElementById('suscripciones-tbody');
        if (!forzar && datos.suscripciones && (!modoEjemplo || datos.ejemplo)) return pintarSuscripciones();
        // Al cambiar precios o dar cortesía, el Resumen y Gimnasios se vuelven a pedir al abrirlos.
        if (forzar) { datos.resumen = null; datos.gimnasios = null; datos.ejemplo = null; }
        cargando(tbody, 'Cargando las suscripciones…', 5);
        Promise.all([api('/api/admin/suscripciones'), pedirEjemplo()])
            .then(([s]) => { datos.suscripciones = s; pintarSuscripciones(); llenarPrecios(); })
            .catch(err => error(tbody, err.message, () => cargarSuscripciones(true), 5));
    }

    function pintarSuscripciones() {
        if (modoEjemplo && !datos.ejemplo) return;
        // La insignia del menú siempre cuenta los gimnasios reales.
        const reales = datos.suscripciones.conteo.GRACIA + datos.suscripciones.conteo.VENCIDA;
        const marca = document.getElementById('suscripciones-nav-vencidas');
        marca.textContent = reales;
        marca.classList.toggle('d-none', !reales);

        const s = modoEjemplo ? datos.ejemplo : datos.suscripciones;
        const c = s.conteo;
        const pendientes = c.GRACIA + c.VENCIDA;
        document.getElementById('suscripciones-kpis').innerHTML = [
            { valor: moneda.format(s.cobradoAnio), texto: 'Cobrado este año', nota: numero.format(s.pagosAnio) + ' pagos · ' + moneda.format(s.cobradoMes) + ' este mes', icono: 'bx-line-chart', color: 'icon-success' },
            { valor: numero.format(c.AL_DIA + c.POR_VENCER), texto: 'Al día', nota: numero.format(c.POR_VENCER) + ' vencen en 30 días o menos', icono: 'bx-check-circle', color: 'icon-success' },
            { valor: numero.format(pendientes), texto: 'Deben su suscripción', nota: numero.format(c.GRACIA) + ' en gracia · ' + numero.format(c.VENCIDA) + ' en solo lectura', icono: 'bx-error', color: pendientes ? 'icon-danger' : 'icon-success' },
            { valor: moneda.format(s.porCobrarAnual), texto: 'Por renovar el año siguiente', nota: numero.format(s.porRenovar) + ' gimnasios × ' + moneda.format(s.precios.anual), icono: 'bx-calendar', color: 'icon-brand' }
        ].map(t => tile({ ...t, ejemplo: modoEjemplo })).join('');

        const pagos = s.pagos || [];
        document.getElementById('suscripciones-pagos').innerHTML = pagos.length
            ? '<ul class="list-unstyled mb-0">' + pagos.slice(0, 6).map(p => `
                <li class="admin-fila d-flex justify-content-between gap-3">
                    <div style="min-width:0">
                        <div class="fw-semibold text-truncate">${escapeHtml(p.gimnasio || 'Gimnasio')}</div>
                        <div class="small text-body-secondary">${PLANES_SUSCRIPCION[p.plan] || p.plan} · ${p.metodo === 'paypal' ? 'PayPal' : 'Tarjeta'} · cubre hasta ${fechaIso(p.hasta)}</div>
                    </div>
                    <div class="text-end text-nowrap"><strong>${moneda.format(p.monto)}</strong><div class="small text-body-secondary">${fechaIso(p.pagadoEn)}</div></div>
                </li>`).join('') + '</ul>'
            : '<p class="text-body-secondary px-4 pb-4 mb-0">Todavía ningún gimnasio ha pagado su suscripción.</p>';

        const q = document.getElementById('suscripciones-buscar').value;
        const lista = s.gimnasios.filter(g => contiene(q, g.nombre, g.dueno && g.dueno.nombre, g.dueno && g.dueno.email));
        document.getElementById('suscripciones-tbody').innerHTML = lista.length ? lista.map(g => {
            const e = ESTADOS_SUSCRIPCION[g.estado];
            const dias = g.diasRestantes;
            const cuando = g.nuncaPagada ? 'Nunca ha pagado'
                : dias >= 0 ? (dias === 0 ? 'Vence hoy' : 'Faltan ' + numero.format(dias) + (dias === 1 ? ' día' : ' días'))
                : 'Venció hace ' + numero.format(-dias) + (dias === -1 ? ' día' : ' días');
            return `
            <tr>
                <td class="ps-4 admin-celda-principal">
                    <div class="fw-semibold">${escapeHtml(g.nombre || 'Sin nombre')}</div>
                    <div class="small text-body-secondary">${modoEjemplo ? contar(g.pagosSuscripcion, 'pago', 'pagos', 0) + ' · ' + moneda.format(g.pagadoSuscripcion) : g.dueno ? escapeHtml(g.dueno.nombre) + ' · ' + escapeHtml(g.dueno.email) : 'Sin dueño'}</div>
                </td>
                <td><span class="suscripcion-chip ${e.clase}">${e.texto}</span></td>
                <td>${PLANES_SUSCRIPCION[g.plan] || '<span class="text-body-secondary">Sin plan</span>'}</td>
                <td class="text-nowrap">${fechaIso(g.hasta)}<div class="small text-body-secondary">${cuando}</div></td>
                <td class="pe-4 text-end">${modoEjemplo ? '<span class="text-body-secondary">—</span>' : `<button type="button" class="btn btn-outline-secondary btn-sm rounded-pill px-3" data-cortesia="${escapeHtml(g.id)}">Dar cortesía</button>`}</td>
            </tr>`;
        }).join('') : vacio('Ningún gimnasio coincide con la búsqueda.', 'bx-search', 5);
    }

    function llenarPrecios() {
        const p = datos.suscripciones.precios;
        document.getElementById('precio-anual').value = p.anual;
        document.getElementById('precio-mensual').value = p.mensual;
        document.getElementById('precio-gracia').value = p.diasGracia;
        document.getElementById('precios-nota').textContent = p.ahorroAnual > 0
            ? 'Con estos precios, pagar el año ahorra ' + moneda.format(p.ahorroAnual) + ' contra 12 mensualidades.'
            : 'Ojo: el plan anual cuesta igual o más que 12 mensualidades.';
    }

    document.getElementById('suscripciones-actualizar').addEventListener('click', () => cargarSuscripciones(true));
    document.getElementById('suscripciones-buscar').addEventListener('input', () => datos.suscripciones && pintarSuscripciones());

    document.getElementById('precios-form').addEventListener('submit', e => {
        e.preventDefault();
        const boton = document.getElementById('precios-guardar');
        boton.disabled = true;
        api('/api/admin/suscripciones/precios', {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                anual: Number(document.getElementById('precio-anual').value),
                mensual: Number(document.getElementById('precio-mensual').value),
                diasGracia: Number(document.getElementById('precio-gracia').value)
            })
        }).then(() => { avisar('Precios guardados.'); cargarSuscripciones(true); })
          .catch(err => avisar(err.message))
          .finally(() => { boton.disabled = false; });
    });

    document.getElementById('suscripciones-tbody').addEventListener('click', e => {
        const boton = e.target.closest('[data-cortesia]');
        if (!boton) return;
        cortesiaGym = datos.suscripciones.gimnasios.find(g => g.id === boton.dataset.cortesia);
        if (!cortesiaGym) return;
        document.getElementById('cortesia-gimnasio').innerHTML = '<strong>' + escapeHtml(cortesiaGym.nombre) + '</strong> · pagado hasta el ' + fechaIso(cortesiaGym.hasta);
        const base = new Date(Math.max(Date.now(), new Date(String(cortesiaGym.hasta) + 'T12:00:00Z').getTime()));
        base.setUTCMonth(base.getUTCMonth() + 1);
        document.getElementById('cortesia-hasta').value = base.toISOString().slice(0, 10);
        document.getElementById('cortesia-error').classList.add('d-none');
        bootstrap.Modal.getOrCreateInstance(document.getElementById('cortesiaModal')).show();
    });

    document.getElementById('cortesia-form').addEventListener('submit', e => {
        e.preventDefault();
        const boton = document.getElementById('cortesia-guardar');
        const aviso = document.getElementById('cortesia-error');
        boton.disabled = true;
        api('/api/admin/suscripciones/' + encodeURIComponent(cortesiaGym.id) + '/cortesia', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ hasta: document.getElementById('cortesia-hasta').value })
        }).then(r => {
            bootstrap.Modal.getOrCreateInstance(document.getElementById('cortesiaModal')).hide();
            avisar(r.nombre + ' queda sin cobro hasta el ' + fechaIso(r.hasta) + '.');
            cargarSuscripciones(true);
        }).catch(err => {
            aviso.textContent = err.message;
            aviso.classList.remove('d-none');
        }).finally(() => { boton.disabled = false; });
    });

    // ═══════════════════════════ ARRANQUE ═══════════════════════════

    const CARGAS = { resumen: cargarResumen, gimnasios: cargarGimnasios, cuentas: cargarCuentas, resenas: cargarResenas, bitacora: cargarBitacora, suscripciones: cargarSuscripciones };

    const nombre = localStorage.getItem('userName') || 'equipo';
    document.getElementById('nav-user-name').textContent = nombre;
    document.getElementById('nav-avatar').textContent = iniciales(nombre);
    document.getElementById('dash-user-name').textContent = nombre;
    document.getElementById('cerrar-sesion').addEventListener('click', e => { e.preventDefault(); Sesion.cerrar(); });
    document.getElementById('actualizar-todo').addEventListener('click', () => {
        Object.keys(datos).forEach(k => { datos[k] = null; });
        cargarResumen(true);
    });

    aplicarModo();
    cargarResumen();
})();
