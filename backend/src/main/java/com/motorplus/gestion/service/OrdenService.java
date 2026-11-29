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
import org.springframework.transaction.annotation.*;

@Service
@Transactional
public class OrdenService {
  private final OrdenServicioRepository orders;
  private final VehiculoRepository vehicles;
  private final UsuarioRepository users;
  private final TipoServicioRepository types;
  private final ObservacionRepository observations;
  private final CurrentUser current;
  private final ViewMapper views;
  private final Clock clock;
  private final VehiculoService vehicleService;

  public OrdenService(
      OrdenServicioRepository orders,
      VehiculoRepository vehicles,
      UsuarioRepository users,
      TipoServicioRepository types,
      ObservacionRepository observations,
      CurrentUser current,
      ViewMapper views,
      Clock clock,
      VehiculoService vehicleService) {
    this.orders = orders;
    this.vehicles = vehicles;
    this.users = users;
    this.types = types;
    this.observations = observations;
    this.current = current;
    this.views = views;
    this.clock = clock;
    this.vehicleService = vehicleService;
  }

  @Transactional(readOnly = true)
  public Pagina<OrdenView> list(String q, EstadoOrden estado, Long vehiculoId, Pageable page) {
    return list(q, estado, vehiculoId, false, page);
  }

  @Transactional(readOnly = true)
  public Pagina<OrdenView> list(
      String q, EstadoOrden estado, Long vehiculoId, boolean soloActivas, Pageable page) {
    Specification<OrdenServicio> spec = (root, query, cb) -> cb.conjunction();
    if (current.isMechanic()) {
      Long uid = current.get().getId();
      spec = spec.and((root, query, cb) -> cb.equal(root.get("mecanico").get("id"), uid));
    }
    if (vehiculoId != null) {
      vehicleService.get(vehiculoId);
      spec = spec.and((root, query, cb) -> cb.equal(root.get("vehiculo").get("id"), vehiculoId));
    }
    if (soloActivas)
      spec = spec.and((root, query, cb) -> cb.notEqual(root.get("estado"), EstadoOrden.ENTREGADO));
    if (estado != null) spec = spec.and((root, query, cb) -> cb.equal(root.get("estado"), estado));
    if (!q.isBlank())
      spec =
          spec.and(
              (root, query, cb) ->
                  cb.or(
                      cb.like(
                          cb.lower(root.get("vehiculo").get("placa")), "%" + q.toLowerCase() + "%"),
                      cb.like(
                          cb.lower(root.get("vehiculo").get("cliente").get("nombres")),
                          "%" + q.toLowerCase() + "%"),
                      cb.like(cb.lower(root.get("codigo")), "%" + q.toLowerCase() + "%")));
    return Pagina.of(orders.findAll(spec, page).map(o -> views.orden(o, false)));
  }

  @Transactional(readOnly = true)
  public OrdenView get(Long id) {
    var o = orders.findById(id).orElseThrow(() -> ApiException.notFound("Orden"));
    checkOwner(o);
    return views.orden(o, true);
  }

  @Transactional(isolation = Isolation.READ_COMMITTED)
  public OrdenView create(OrdenRequest dto) {
    current.requireStaff();
    if (dto.descripcion().strip().length() < 10)
      throw new ApiException(
          400, "La descripción debe tener al menos 10 caracteres sin espacios exteriores");
    var v =
        vehicles.lockById(dto.vehiculoId()).orElseThrow(() -> ApiException.notFound("Vehículo"));
    if (!v.getActivo() || !v.getCliente().getActivo())
      throw ApiException.conflict("El vehículo o su cliente está inactivo");
    var user =
        users.findById(dto.mecanicoId()).orElseThrow(() -> ApiException.notFound("Mecánico"));
    if (!user.getActivo() || user.getRol() != Rol.MECANICO)
      throw ApiException.conflict("Seleccione un mecánico activo");
    var type =
        types
            .findById(dto.tipoServicioId())
            .orElseThrow(() -> ApiException.notFound("Tipo de servicio"));
    if (dto.kilometraje() < v.getKilometrajeActual())
      throw ApiException.conflict(
          "El kilometraje no puede ser menor al último registrado ("
              + v.getKilometrajeActual()
              + " km)");
    if (dto.fechaEstimadaEntrega()
        .isBefore(LocalDate.now(clock.withZone(ZoneId.of("America/Lima")))))
      throw new ApiException(400, "La fecha estimada no puede ser anterior a hoy");
    if (orders.existsByVehiculoIdAndEstadoNot(v.getId(), EstadoOrden.ENTREGADO))
      throw ApiException.conflict("El vehículo ya tiene una orden abierta");
    var o = new OrdenServicio();
    o.setVehiculo(v);
    o.setMecanico(user);
    o.setTipoServicio(type);
    o.setKilometraje(dto.kilometraje());
    o.setDescripcion(dto.descripcion().strip());
    o.setCostoEstimado(dto.costoEstimado());
    o.setFechaIngreso(clock.instant());
    o.setFechaEstimadaEntrega(dto.fechaEstimadaEntrega());
    orders.saveAndFlush(o);
    o.setCodigo("OS-%06d".formatted(o.getId()));
    v.setKilometrajeActual(dto.kilometraje());
    vehicles.saveAndFlush(v);
    orders.flush();
    return views.orden(o, true);
  }

  public OrdenView changeState(Long id, EstadoRequest request) {
    var o = orders.findById(id).orElseThrow(() -> ApiException.notFound("Orden"));
    checkOwner(o);
    if (current.isMechanic() && request.estado() == EstadoOrden.ENTREGADO)
      throw ApiException.forbidden();
    if (!o.getVersion().equals(request.version()))
      throw ApiException.conflict(
          "La orden fue modificada por otro usuario. Actualice antes de continuar");
    if (o.getEstado() == EstadoOrden.ENTREGADO
        || request.estado().ordinal() != o.getEstado().ordinal() + 1)
      throw ApiException.conflict("La transición de estado no está permitida");
    o.setEstado(request.estado());
    if (o.getEstado() == EstadoOrden.ENTREGADO) o.setFechaEntrega(clock.instant());
    orders.saveAndFlush(o);
    return views.orden(o, true);
  }

  public ObservacionView addObservation(Long id, ObservacionRequest dto) {
    var o = orders.lockById(id).orElseThrow(() -> ApiException.notFound("Orden"));
    checkOwner(o);
    if (o.getEstado() == EstadoOrden.ENTREGADO)
      throw ApiException.conflict("No se pueden agregar observaciones a una orden entregada");
    var observation = new Observacion();
    observation.setOrden(o);
    observation.setUsuario(current.get());
    observation.setTexto(dto.texto().strip());
    observation.setFecha(clock.instant());
    return views.observacion(observations.saveAndFlush(observation));
  }

  private void checkOwner(OrdenServicio o) {
    if (current.isMechanic() && !o.getMecanico().getId().equals(current.get().getId()))
      throw ApiException.forbidden();
  }
}
