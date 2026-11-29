package com.motorplus.gestion.service;

import com.motorplus.gestion.dto.ApiDtos.*;
import com.motorplus.gestion.exception.ApiException;
import com.motorplus.gestion.model.*;
import com.motorplus.gestion.repository.*;
import com.motorplus.gestion.security.CurrentUser;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ClienteService {
  private final ClienteRepository clients;
  private final VehiculoRepository vehicles;
  private final OrdenServicioRepository orders;
  private final CurrentUser current;
  private final ViewMapper views;

  public ClienteService(
      ClienteRepository clients,
      VehiculoRepository vehicles,
      OrdenServicioRepository orders,
      CurrentUser current,
      ViewMapper views) {
    this.clients = clients;
    this.vehicles = vehicles;
    this.orders = orders;
    this.current = current;
    this.views = views;
  }

  @Transactional(readOnly = true)
  public Pagina<ClienteView> list(String q, boolean inactive, Pageable page) {
    Specification<Cliente> spec =
        (root, query, cb) -> inactive ? cb.conjunction() : cb.isTrue(root.get("activo"));
    if (!q.isBlank())
      spec =
          spec.and(
              (root, query, cb) ->
                  cb.or(
                      cb.like(cb.lower(root.get("nombres")), "%" + q.toLowerCase() + "%"),
                      cb.like(cb.lower(root.get("documento")), "%" + q.toLowerCase() + "%")));
    if (current.isMechanic()) {
      Long uid = current.get().getId();
      spec =
          spec.and(
              (root, query, cb) -> {
                var sub = query.subquery(Long.class);
                var o = sub.from(OrdenServicio.class);
                sub.select(o.get("id"))
                    .where(
                        cb.equal(o.get("vehiculo").get("cliente").get("id"), root.get("id")),
                        cb.equal(o.get("mecanico").get("id"), uid));
                return cb.exists(sub);
              });
    }
    return Pagina.of(clients.findAll(spec, page).map(views::cliente));
  }

  @Transactional(readOnly = true)
  public ClienteView get(Long id) {
    if (current.isMechanic() && !orders.hasCliente(id, current.get().getId()))
      throw ApiException.forbidden();
    return views.cliente(clients.findById(id).orElseThrow(() -> ApiException.notFound("Cliente")));
  }

  public ClienteView save(Long id, ClienteRequest dto) {
    current.requireStaff();
    Cliente c =
        id == null
            ? new Cliente()
            : clients.lockById(id).orElseThrow(() -> ApiException.notFound("Cliente"));
    if (!c.getActivo()) throw ApiException.conflict("El cliente está inactivo");
    String document = dto.documento().strip().toUpperCase(java.util.Locale.ROOT);
    if (clients.existsByDocumentoAndIdNot(document, id == null ? -1L : id))
      throw ApiException.conflict("El documento ya está registrado");
    c.setNombres(dto.nombres().strip());
    c.setDocumento(document);
    c.setTelefono(dto.telefono().strip());
    c.setCorreo(dto.correo() == null ? null : dto.correo().strip());
    return views.cliente(clients.saveAndFlush(c));
  }

  public void deactivate(Long id) {
    current.requireStaff();
    var c = clients.lockById(id).orElseThrow(() -> ApiException.notFound("Cliente"));
    if (vehicles.existsByClienteIdAndActivoTrue(id))
      throw ApiException.conflict("Desactive primero los vehículos del cliente");
    c.setActivo(false);
  }
}
