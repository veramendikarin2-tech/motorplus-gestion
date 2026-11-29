package com.motorplus.gestion.service;

import com.motorplus.gestion.dto.ApiDtos.*;
import com.motorplus.gestion.exception.ApiException;
import com.motorplus.gestion.model.*;
import com.motorplus.gestion.repository.*;
import com.motorplus.gestion.security.CurrentUser;
import java.time.*;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class VehiculoService {
  private final VehiculoRepository vehicles;
  private final ClienteRepository clients;
  private final OrdenServicioRepository orders;
  private final CurrentUser current;
  private final ViewMapper views;
  private final Clock clock;

  public VehiculoService(
      VehiculoRepository vehicles,
      ClienteRepository clients,
      OrdenServicioRepository orders,
      CurrentUser current,
      ViewMapper views,
      Clock clock) {
    this.vehicles = vehicles;
    this.clients = clients;
    this.orders = orders;
    this.current = current;
    this.views = views;
    this.clock = clock;
  }

  @Transactional(readOnly = true)
  public Pagina<VehiculoView> list(String q, Long clienteId, boolean inactive, Pageable page) {
    Specification<Vehiculo> spec =
        (root, query, cb) -> inactive ? cb.conjunction() : cb.isTrue(root.get("activo"));
    if (!q.isBlank())
      spec =
          spec.and(
              (root, query, cb) ->
                  cb.or(
                      cb.like(cb.lower(root.get("placa")), "%" + q.toLowerCase() + "%"),
                      cb.like(
                          cb.lower(root.get("cliente").get("nombres")),
                          "%" + q.toLowerCase() + "%")));
    if (clienteId != null)
      spec = spec.and((root, query, cb) -> cb.equal(root.get("cliente").get("id"), clienteId));
    if (current.isMechanic()) {
      Long uid = current.get().getId();
      spec =
          spec.and(
              (root, query, cb) -> {
                var sub = query.subquery(Long.class);
                var o = sub.from(OrdenServicio.class);
                sub.select(o.get("id"))
                    .where(
                        cb.equal(o.get("vehiculo").get("id"), root.get("id")),
                        cb.equal(o.get("mecanico").get("id"), uid));
                return cb.exists(sub);
              });
    }
    return Pagina.of(vehicles.findAll(spec, page).map(views::vehiculo));
  }

  @Transactional(readOnly = true)
  public VehiculoView get(Long id) {
    checkAccess(id);
    return views.vehiculo(
        vehicles.findById(id).orElseThrow(() -> ApiException.notFound("Vehículo")));
  }

  public void checkAccess(Long id) {
    if (current.isMechanic() && !orders.existsByVehiculoIdAndMecanicoId(id, current.get().getId()))
      throw ApiException.forbidden();
  }

  public VehiculoView save(Long id, VehiculoRequest dto) {
    current.requireStaff();
    var client =
        clients.lockById(dto.clienteId()).orElseThrow(() -> ApiException.notFound("Cliente"));
    if (!client.getActivo()) throw ApiException.conflict("El cliente está inactivo");
    var v =
        id == null
            ? new Vehiculo()
            : vehicles.lockById(id).orElseThrow(() -> ApiException.notFound("Vehículo"));
    if (!v.getActivo()) throw ApiException.conflict("El vehículo está inactivo");
    if (dto.anio() > LocalDate.now(clock.withZone(ZoneId.of("America/Lima"))).getYear() + 1)
      throw new ApiException(400, "El año del vehículo no es válido");
    String plate = dto.placa().toUpperCase(java.util.Locale.ROOT);
    if (vehicles.existsByPlacaAndIdNot(plate, id == null ? -1L : id))
      throw ApiException.conflict("La placa ya está registrada");
    if (id != null && dto.kilometraje() < v.getKilometrajeActual())
      throw ApiException.conflict("El kilometraje no puede disminuir");
    if (id != null
        && orders.existsByVehiculoIdAndEstadoNot(id, EstadoOrden.ENTREGADO)
        && (!v.getCliente().getId().equals(client.getId()) || !v.getPlaca().equals(plate)))
      throw ApiException.conflict(
          "No cambie propietario ni placa mientras exista una orden abierta");
    v.setCliente(client);
    v.setPlaca(plate);
    v.setMarca(dto.marca().strip());
    v.setModelo(dto.modelo().strip());
    v.setAnio(dto.anio());
    v.setKilometrajeActual(dto.kilometraje());
    return views.vehiculo(vehicles.saveAndFlush(v));
  }

  public void deactivate(Long id) {
    current.requireStaff();
    var v = vehicles.lockById(id).orElseThrow(() -> ApiException.notFound("Vehículo"));
    if (orders.existsByVehiculoIdAndEstadoNot(id, EstadoOrden.ENTREGADO))
      throw ApiException.conflict("El vehículo tiene una orden abierta");
    v.setActivo(false);
  }
}
