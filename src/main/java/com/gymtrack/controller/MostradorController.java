package com.gymtrack.controller;

import com.gymtrack.model.User;
import com.gymtrack.repository.UserRepository;
import com.gymtrack.service.AccesoService;
import com.gymtrack.service.MostradorService;
import com.gymtrack.service.PedidoService;
import com.gymtrack.service.TiendaException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

// Venta en mostrador desde el panel (ver MostradorService). El cliente se
// elige al cobrar: un miembro del gimnasio o el público en general.
@RestController
@RequestMapping("/api/gyms/{gymId}/mostrador")
public class MostradorController {

    private final MostradorService mostrador;
    private final PedidoService pedidos;
    private final AccesoService acceso;
    private final UserRepository userRepository;

    public MostradorController(MostradorService mostrador, PedidoService pedidos, AccesoService acceso,
                               UserRepository userRepository) {
        this.mostrador = mostrador;
        this.pedidos = pedidos;
        this.acceso = acceso;
        this.userRepository = userRepository;
    }

    // POST /cobrar
    //   {"partidas": [{"varianteId": "variant_...", "cantidad": 2}, ...],
    //    "clienteId": null | "<userId de un miembro>", "metodo": "efectivo" | "tarjeta" | "paypal" | "tienda",
    //    "recibido": 500, "datos": {"sesion": "cs_..."} | {"token": "<orden de PayPal>", "payerId": "..."},
    //    "totalVisto": 458}
    // → {"pedido": {...}, "cambio": 42.0}. Con "tienda" el pedido queda pendiente
    // de pago y pedido.paynet trae la ficha (referencia, vence, fichaUrl).
    // Si algo del ticket cambió: 409 {"error": "...", "avisos": ["...", ...]}.
    // Una membresía sin cliente: 400 (menos la visita de un día y la inscripción).
    @PostMapping("/cobrar")
    public Map<String, Object> cobrar(@PathVariable String gymId,
                                      @RequestHeader(value = AccesoService.ENCABEZADO, required = false) String userId,
                                      @RequestBody CobroRequest request) {
        User dueno = dueno(gymId, userId);
        User cliente = cliente(gymId, request.getClienteId());
        MostradorService.VentaMostrador venta = mostrador.cobrar(dueno, gymId, cliente, request.getPartidas(),
                request.getMetodo(), request.getRecibido(), request.getDatos(), request.getTotalVisto());
        Map<String, Object> respuesta = new LinkedHashMap<>();
        respuesta.put("pedido", pedidos.vista(venta.pedido()));
        respuesta.put("cambio", venta.cambio());
        if (cliente != null) {
            // Para avisar en pantalla hasta cuándo quedó su membresía si llevaba un plan.
            User actualizado = userRepository.findById(cliente.getId()).orElse(cliente);
            respuesta.put("cliente", Map.of(
                    "id", actualizado.getId(),
                    "nombre", actualizado.getNombre() == null ? "" : actualizado.getNombre(),
                    "fechaProximoPago", actualizado.getFechaProximoPago() == null ? "" : actualizado.getFechaProximoPago().toString()));
        }
        return respuesta;
    }

    // POST /stripe/sesion {"partidas": [...], "clienteId": null | "...", "totalVisto": 458, "returnUrl": "...", "cancelUrl": "..."}
    // → {id, url}: la página de pago de Stripe para cobrar el ticket con tarjeta.
    // Al pagar vuelve a returnUrl con ?session_id=cs_... y el panel cobra con
    // {"metodo": "tarjeta", "datos": {"sesion": "cs_..."}}.
    @PostMapping("/stripe/sesion")
    public Map<String, Object> sesionTarjeta(@PathVariable String gymId,
                                             @RequestHeader(value = AccesoService.ENCABEZADO, required = false) String userId,
                                             @RequestBody SesionRequest request, HttpServletRequest http) {
        User dueno = dueno(gymId, userId);
        return mostrador.sesionTarjeta(dueno, gymId, cliente(gymId, request.getClienteId()), request.getPartidas(), request.getTotalVisto(),
                request.getReturnUrl(), request.getCancelUrl(), http.getServerName());
    }

    // POST /paypal/orden {"partidas": [...], "clienteId": null | "...", "totalVisto": 458, "returnUrl": "...", "cancelUrl": "..."}
    // → {id, monto, moneda, aprobarUrl}: la página de PayPal para aprobar el pago.
    // Al aprobar vuelve a returnUrl con ?token=<orden>&PayerID=... y el panel
    // cobra con {"metodo": "paypal", "datos": {"token": ..., "payerId": ...}}.
    @PostMapping("/paypal/orden")
    public Map<String, Object> ordenPaypal(@PathVariable String gymId,
                                           @RequestHeader(value = AccesoService.ENCABEZADO, required = false) String userId,
                                           @RequestBody SesionRequest request, HttpServletRequest http) {
        User dueno = dueno(gymId, userId);
        return mostrador.ordenPaypal(dueno, gymId, cliente(gymId, request.getClienteId()), request.getPartidas(), request.getTotalVisto(),
                request.getReturnUrl(), request.getCancelUrl(), http.getServerName());
    }

    private User dueno(String gymId, String userId) {
        acceso.exigirDueno(gymId, userId);
        return acceso.exigirUsuario(userId);
    }

    // A quién se le vende; null = público en general. Vale cualquier miembro
    // vinculado a este gimnasio, aun con la solicitud pendiente: en recepción
    // el dueño decide a quién le cobra.
    private User cliente(String gymId, String clienteId) {
        if (clienteId == null || clienteId.isBlank()) return null;
        return userRepository.findById(clienteId)
                .filter(u -> "member".equals(u.getRole()) && gymId.equals(u.getGymId()))
                .orElseThrow(() -> new TiendaException(HttpStatus.BAD_REQUEST, "Ese cliente no es miembro de tu gimnasio."));
    }

    public static class SesionRequest {
        private String clienteId;
        private List<MostradorService.PartidaTicket> partidas;
        private Double totalVisto;
        private String returnUrl;
        private String cancelUrl;

        public String getClienteId() { return clienteId; }
        public void setClienteId(String clienteId) { this.clienteId = clienteId; }

        public List<MostradorService.PartidaTicket> getPartidas() { return partidas; }
        public void setPartidas(List<MostradorService.PartidaTicket> partidas) { this.partidas = partidas; }

        public Double getTotalVisto() { return totalVisto; }
        public void setTotalVisto(Double totalVisto) { this.totalVisto = totalVisto; }

        public String getReturnUrl() { return returnUrl; }
        public void setReturnUrl(String returnUrl) { this.returnUrl = returnUrl; }

        public String getCancelUrl() { return cancelUrl; }
        public void setCancelUrl(String cancelUrl) { this.cancelUrl = cancelUrl; }
    }

    public static class CobroRequest {
        private List<MostradorService.PartidaTicket> partidas;
        private String clienteId;
        private String metodo;
        private Double recibido;
        private Map<String, Object> datos;
        private Double totalVisto;

        public List<MostradorService.PartidaTicket> getPartidas() { return partidas; }
        public void setPartidas(List<MostradorService.PartidaTicket> partidas) { this.partidas = partidas; }

        public String getClienteId() { return clienteId; }
        public void setClienteId(String clienteId) { this.clienteId = clienteId; }

        public String getMetodo() { return metodo; }
        public void setMetodo(String metodo) { this.metodo = metodo; }

        public Double getRecibido() { return recibido; }
        public void setRecibido(Double recibido) { this.recibido = recibido; }

        public Map<String, Object> getDatos() { return datos; }
        public void setDatos(Map<String, Object> datos) { this.datos = datos; }

        public Double getTotalVisto() { return totalVisto; }
        public void setTotalVisto(Double totalVisto) { this.totalVisto = totalVisto; }
    }
}
