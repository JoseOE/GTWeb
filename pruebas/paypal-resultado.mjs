// El resultado de un pago con PayPal lo decide PayPal, no quien paga: el
// servidor ignora datos.simular (lo mandaban las páginas y APK anteriores).
// También revisa un rechazo en la tienda y el mostrador, con la cuenta sin
// saldo del simulador interno (PAGOS_MODO=simulado, el del CI).
import fs from 'node:fs';
import { API, ESTADO, CONSENTIMIENTO } from './entorno.mjs';

const n = JSON.parse(fs.readFileSync(ESTADO, 'utf8'));
const TOKENS = n.tokens || {};
const cabeceras = userId => userId ? { 'X-User-Id': userId, ...(TOKENS[userId] ? { Authorization: 'Bearer ' + TOKENS[userId] } : {}) } : {};
let fallos = 0;
const ok = (cond, msg, extra) => { console.log((cond ? '  ✔ ' : '  ✘ ') + msg + (extra !== undefined ? ' → ' + JSON.stringify(extra) : '')); if (!cond) fallos++; };
async function api(metodo, ruta, cuerpo, userId) {
  const r = await fetch(API + ruta, { method: metodo, headers: { 'Content-Type': 'application/json', ...cabeceras(userId) }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
  let body = null; try { body = await r.json(); } catch {}
  return { status: r.status, body };
}
const { gymId, owner, member } = n;
const RETORNO = API + '/checkout.html?metodo=paypal&continuar=1';
const CANCELA = API + '/checkout.html?metodo=paypal&paypal=cancelado';
const agua = (await api('GET', `/api/tienda/${gymId}/productos`, null, member)).body.find(p => p.nombre.startsWith('Agua'));
const aguaV = agua.variantes[0];
const disponible = async () => (await api('GET', `/api/tienda/${gymId}/productos/${agua.id}`, null, member)).body.variantes[0].disponible;
async function carrito() {
  await api('DELETE', '/api/tienda/carrito?canal=web', null, member);
  return (await api('POST', '/api/tienda/carrito/items?canal=web', { varianteId: aguaV.id, cantidad: 1 }, member)).body;
}
const CON_SALDO = 'ana.compradora@sim-paypal.test', SIN_SALDO = 'sin-saldo@sim-paypal.test';
// Orden aprobada en el simulador de PayPal con esa cuenta: {token, payerId}.
async function aprobada(cuenta = CON_SALDO) {
  const orden = (await api('POST', '/api/pagos/paypal/ordenes?canal=web', { returnUrl: RETORNO, cancelUrl: CANCELA }, member)).body;
  const r = (await api('POST', `/api/simuladores/paypal/ordenes/${orden.id}/aprobar`, { cuenta })).body;
  return { token: orden.id, payerId: new URL(r.redirect).searchParams.get('PayerID') };
}
const pagar = (datos, total) => api('POST', '/api/tienda/carrito/checkout?canal=web', { metodo: 'paypal', datos, totalVisto: total, consentimiento: CONSENTIMIENTO }, member);

console.log('\n1. No se ofrece simular');
let r = await api('GET', '/api/pagos/modo');
ok(r.status === 200 && r.body.modo && !('simularPaypal' in r.body), 'GET /api/pagos/modo ya no trae simularPaypal (las APK anteriores ocultan el selector)', r.body);
r = await fetch(API + '/js/pagos/paypal-simular.js');
ok(r.status === 404, 'el script del selector ya no existe', r.status);
for (const pagina of ['/checkout.html', '/js/pagos/paypal.js', '/js/panel/13-mostrador.js']) {
  r = await fetch(API + pagina);
  ok(r.status === 200 && !/paypal-?simular/i.test(await r.text()), pagina + ' ya no usa el selector', r.status);
}

console.log('\n2. Tienda');
let c = await carrito();
const antes = await disponible();
r = await pagar(await aprobada(SIN_SALDO), c.total);
ok(r.status === 402 && r.body.error, 'cuenta sin saldo → 402 con el motivo', r.body?.error);
ok(await disponible() === antes, 'no se apartó nada del inventario');
r = await api('GET', '/api/tienda/carrito?canal=web', null, member);
ok(r.body.articulos === 1, 'el carrito sigue igual para intentarlo otra vez', r.body?.articulos);
r = await pagar({ ...(await aprobada(SIN_SALDO)), simular: 'aprobado' }, c.total);
ok(r.status === 402, 'pedir "aprobado" no salva una cuenta sin saldo', r.body?.error);
r = await pagar({ ...(await aprobada()), simular: 'sin_fondos' }, c.total);
ok(r.status === 200 && r.body.estado === 'pagado', 'pedir "sin_fondos" se ignora: se cobra normal', r.body?.estado || r.body?.error);

console.log('\n3. Mostrador');
const precio = aguaV.precio;
const ordenMostrador = async (cuenta = CON_SALDO) => {
  const o = (await api('POST', `/api/gyms/${gymId}/mostrador/paypal/orden`, { partidas: [{ varianteId: aguaV.id, cantidad: 1 }], totalVisto: precio,
    returnUrl: API + '/bienvenido.html?cobro=paypal', cancelUrl: API + '/bienvenido.html?cobro=cancelado&metodo=paypal' }, owner)).body;
  const a = (await api('POST', `/api/simuladores/paypal/ordenes/${o.id}/aprobar`, { cuenta })).body;
  return { token: o.id, payerId: new URL(a.redirect).searchParams.get('PayerID') };
};
r = await api('POST', `/api/gyms/${gymId}/mostrador/cobrar`, { partidas: [{ varianteId: aguaV.id, cantidad: 1 }], metodo: 'paypal',
  datos: await ordenMostrador(SIN_SALDO), totalVisto: precio }, owner);
ok(r.status === 402 && r.body.error, 'mostrador: cuenta sin saldo → 402', r.body?.error);
r = await api('POST', `/api/gyms/${gymId}/mostrador/cobrar`, { partidas: [{ varianteId: aguaV.id, cantidad: 1 }], metodo: 'paypal',
  datos: { ...(await ordenMostrador()), simular: 'cuenta_invalida' }, totalVisto: precio }, owner);
ok(r.status === 200 && r.body.pedido?.estado === 'pagado', 'mostrador: pedir "cuenta_invalida" se ignora y se cobra normal', r.body?.pedido?.estado || r.body?.error);

console.log(fallos ? `\n${fallos} prueba(s) fallaron` : '\nTodo bien');
if (fallos) process.exitCode = 1;
