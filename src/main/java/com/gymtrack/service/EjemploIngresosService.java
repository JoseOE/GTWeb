package com.gymtrack.service;

import com.gymtrack.model.Gym;
import com.gymtrack.model.PagoSuscripcion;
import com.gymtrack.model.PreciosSuscripcion;
import com.gymtrack.util.Fechas;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

// Vista de EJEMPLO del panel del equipo: cómo se verían los ingresos y la
// ganancia si GymTrack cobrara suscripciones desde diciembre de 2024.
//
//  - Los gimnasios y los pagos son inventados. Se calculan al momento: no se
//    lee ni se guarda nada en la base, así que no se mezclan con los reales
//    ni aparecen en el panel de ningún dueño.
//  - Lo que paga cada uno sale de SuscripcionService.cotizar() con los precios
//    vigentes: el mismo cobro proporcional que a un gimnasio real.
//  - La ganancia es una estimación, antes de sueldos e impuestos sobre la renta.
@Service
public class EjemploIngresosService {

    static final LocalDate INICIO = LocalDate.of(2024, 12, 1);

    // Supuestos de la ganancia (el panel los muestra junto al resultado).
    // Los precios ya incluyen IVA: esa parte no es de GymTrack.
    static final double IVA = 0.16;
    // Tarjeta nacional en Stripe México, sin IVA: stripe.com/mx/pricing (nov 2026).
    static final double COMISION = 0.036;
    static final double COMISION_FIJA = 3;
    // Servidor, base de datos y correo, en pesos al mes (aproximado).
    static final double INFRAESTRUCTURA_MES = 1500;

    // Un gimnasio inventado. anticipo: cuántos días antes de vencer renueva
    // (negativo = paga tarde, en sus días de gracia). baja: desde ese día ya
    // no renueva (null = sigue).
    private record Alta(LocalDate fecha, String plan, int anticipo, LocalDate baja) {}

    private static final List<Alta> ALTAS = List.of(
            alta("2024-12-03", SuscripcionService.MENSUAL, 4, null),
            alta("2024-12-12", SuscripcionService.ANUAL, 10, null),
            alta("2025-01-15", SuscripcionService.ANUAL, 20, null),
            alta("2025-02-04", SuscripcionService.MENSUAL, 2, "2025-08-31"),
            alta("2025-02-20", SuscripcionService.ANUAL, -3, null),
            alta("2025-03-11", SuscripcionService.MENSUAL, 5, null),
            alta("2025-04-08", SuscripcionService.ANUAL, 6, null),
            alta("2025-05-06", SuscripcionService.MENSUAL, -2, null),
            alta("2025-05-27", SuscripcionService.ANUAL, 15, null),
            alta("2025-07-02", SuscripcionService.MENSUAL, 3, null),
            alta("2025-08-12", SuscripcionService.ANUAL, 0, "2025-12-31"),
            alta("2025-09-09", SuscripcionService.ANUAL, 8, null),
            alta("2025-10-14", SuscripcionService.MENSUAL, 1, null),
            alta("2025-11-05", SuscripcionService.MENSUAL, 6, null),
            alta("2026-01-13", SuscripcionService.ANUAL, 12, null),
            alta("2026-01-27", SuscripcionService.MENSUAL, 2, null),
            alta("2026-02-17", SuscripcionService.ANUAL, -4, null),
            alta("2026-03-10", SuscripcionService.MENSUAL, 4, "2026-07-31"),
            alta("2026-04-14", SuscripcionService.ANUAL, 18, null),
            alta("2026-05-19", SuscripcionService.MENSUAL, -1, null),
            alta("2026-06-09", SuscripcionService.ANUAL, 9, null),
            alta("2026-08-11", SuscripcionService.ANUAL, 14, null),
            alta("2026-09-08", SuscripcionService.MENSUAL, 3, null),
            alta("2026-10-06", SuscripcionService.ANUAL, 5, null));

    private final SuscripcionService suscripciones;

    public EjemploIngresosService(SuscripcionService suscripciones) {
        this.suscripciones = suscripciones;
    }

    // La misma forma que SuscripcionService.vistaEquipo(), más la ganancia.
    public Map<String, Object> vista() {
        return vista(suscripciones.precios(), Fechas.hoy());
    }

    Map<String, Object> vista(PreciosSuscripcion precios, LocalDate hoy) {
        List<Gym> gimnasios = new ArrayList<>();
        List<PagoSuscripcion> pagos = new ArrayList<>();
        for (int i = 0; i < ALTAS.size(); i++) {
            if (!ALTAS.get(i).fecha().isAfter(hoy)) simular(i + 1, ALTAS.get(i), precios, hoy, gimnasios, pagos);
        }
        pagos.sort(Comparator.comparing(PagoSuscripcion::getPagadoEn).reversed()
                .thenComparing(PagoSuscripcion::getId));

        Map<String, Object> v = new LinkedHashMap<>();
        v.put("ejemplo", true);
        v.put("desde", INICIO);
        v.put("hoy", hoy);
        v.putAll(suscripciones.vistaEquipo(gimnasios, g -> null, pagos, precios, hoy));
        agregarPagado(v, pagos);
        v.put("resultado", resultado(pagos, hoy));
        Map<String, Object> supuestos = new LinkedHashMap<>();
        supuestos.put("ivaPorcentaje", porcentaje(IVA));
        supuestos.put("comisionPorcentaje", porcentaje(COMISION));
        supuestos.put("comisionFija", COMISION_FIJA);
        supuestos.put("infraestructuraMes", INFRAESTRUCTURA_MES);
        v.put("supuestos", supuestos);
        return v;
    }

    // Paga al darse de alta y renueva cada periodo hasta hoy (o hasta su baja).
    private static void simular(int numero, Alta alta, PreciosSuscripcion precios, LocalDate hoy,
                                List<Gym> gimnasios, List<PagoSuscripcion> pagos) {
        Gym g = new Gym();
        g.setId("ejemplo-%02d".formatted(numero));
        g.setNombre("Gimnasio de ejemplo %02d".formatted(numero));
        g.setSuscripcionHasta(alta.fecha().minusDays(1));
        LocalDate dia = alta.fecha();
        for (int n = 1; !dia.isAfter(hoy); n++) {
            SuscripcionService.Cotizacion c = SuscripcionService.cotizar(g, alta.plan(), precios, dia);
            PagoSuscripcion p = new PagoSuscripcion();
            p.setId("%s-%03d".formatted(g.getId(), n));
            p.setGymId(g.getId());
            p.setGymNombre(g.getNombre());
            p.setPlan(c.plan());
            p.setMonto(c.monto());
            p.setDesde(c.desde());
            p.setHasta(c.hasta());
            p.setMetodo("tarjeta");
            p.setPagadoEn(dia.atStartOfDay(Fechas.ZONA_MX).toInstant());
            pagos.add(p);
            g.setSuscripcionHasta(c.hasta());
            g.setSuscripcionPlan(c.plan());
            if (alta.baja() != null && !c.hasta().isBefore(alta.baja())) break;
            // Nunca dos pagos el mismo día.
            LocalDate siguiente = c.hasta().minusDays(alta.anticipo());
            dia = siguiente.isAfter(dia) ? siguiente : dia.plusDays(1);
        }
        gimnasios.add(g);
    }

    @SuppressWarnings("unchecked")
    private static void agregarPagado(Map<String, Object> vista, List<PagoSuscripcion> pagos) {
        for (Map<String, Object> g : (List<Map<String, Object>>) vista.get("gimnasios")) {
            List<PagoSuscripcion> suyos = pagos.stream().filter(p -> p.getGymId().equals(g.get("id"))).toList();
            g.put("pagosSuscripcion", suyos.size());
            g.put("pagadoSuscripcion", SuscripcionService.redondear(suyos.stream().mapToDouble(PagoSuscripcion::getMonto).sum()));
        }
    }

    // ─────────────────────────── Ganancia estimada ───────────────────────────

    // Mes por mes desde INICIO, y lo mismo sumado por año y en total. Los
    // totales suman los meses ya redondeados, para que cuadren a la vista.
    private static Map<String, Object> resultado(List<PagoSuscripcion> pagos, LocalDate hoy) {
        List<Cuenta> meses = new ArrayList<>();
        YearMonth ultimo = YearMonth.from(hoy);
        for (YearMonth mes = YearMonth.from(INICIO); !mes.isAfter(ultimo); mes = mes.plusMonths(1)) {
            YearMonth este = mes;
            List<PagoSuscripcion> delMes = pagos.stream()
                    .filter(p -> YearMonth.from(p.getPagadoEn().atZone(Fechas.ZONA_MX)).equals(este)).toList();
            double cobrado = delMes.stream().mapToDouble(PagoSuscripcion::getMonto).sum();
            double comisiones = delMes.stream().mapToDouble(p -> p.getMonto() * COMISION + COMISION_FIJA).sum();
            meses.add(new Cuenta(mes.toString(), 1, delMes.size(), SuscripcionService.redondear(cobrado),
                    SuscripcionService.redondear(cobrado - cobrado / (1 + IVA)),
                    SuscripcionService.redondear(comisiones), INFRAESTRUCTURA_MES));
        }
        Map<String, List<Cuenta>> porAnio = new TreeMap<>();
        meses.forEach(m -> porAnio.computeIfAbsent(m.periodo().substring(0, 4), k -> new ArrayList<>()).add(m));

        Map<String, Object> r = new LinkedHashMap<>();
        r.put("meses", meses.stream().map(Cuenta::vista).toList());
        r.put("anios", porAnio.entrySet().stream().map(e -> sumar(e.getKey(), e.getValue()).vista()).toList());
        r.put("total", sumar("total", meses).vista());
        return r;
    }

    private static Cuenta sumar(String periodo, List<Cuenta> cuentas) {
        return new Cuenta(periodo, cuentas.size(),
                cuentas.stream().mapToInt(Cuenta::pagos).sum(),
                SuscripcionService.redondear(cuentas.stream().mapToDouble(Cuenta::cobrado).sum()),
                SuscripcionService.redondear(cuentas.stream().mapToDouble(Cuenta::iva).sum()),
                SuscripcionService.redondear(cuentas.stream().mapToDouble(Cuenta::comisiones).sum()),
                SuscripcionService.redondear(cuentas.stream().mapToDouble(Cuenta::infraestructura).sum()));
    }

    private record Cuenta(String periodo, int meses, int pagos, double cobrado, double iva, double comisiones, double infraestructura) {
        Map<String, Object> vista() {
            Map<String, Object> v = new LinkedHashMap<>();
            v.put("periodo", periodo);
            v.put("meses", meses);
            v.put("pagos", pagos);
            v.put("cobrado", cobrado);
            v.put("iva", iva);
            v.put("comisiones", comisiones);
            v.put("infraestructura", infraestructura);
            v.put("ganancia", SuscripcionService.redondear(cobrado - iva - comisiones - infraestructura));
            return v;
        }
    }

    private static Alta alta(String fecha, String plan, int anticipo, String baja) {
        return new Alta(LocalDate.parse(fecha), plan, anticipo, baja == null ? null : LocalDate.parse(baja));
    }

    private static double porcentaje(double fraccion) {
        return SuscripcionService.redondear(fraccion * 100);
    }
}
