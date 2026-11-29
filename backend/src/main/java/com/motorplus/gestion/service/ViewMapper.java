package com.motorplus.gestion.service;

import com.motorplus.gestion.dto.ApiDtos.*;
import com.motorplus.gestion.model.*;
import com.motorplus.gestion.repository.ObservacionRepository;
import com.motorplus.gestion.security.CurrentUser;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class ViewMapper {
  private final CurrentUser current;
  private final ObservacionRepository observations;

  public ViewMapper(CurrentUser current, ObservacionRepository observations) {
    this.current = current;
    this.observations = observations;
  }

  public ClienteView cliente(Cliente c) {
    boolean restricted = current.isMechanic();
    return new ClienteView(
        c.getId(),
        c.getNombres(),
        restricted ? null : c.getDocumento(),
        restricted ? null : c.getTelefono(),
        restricted ? null : c.getCorreo(),
        c.getActivo());
  }

  public VehiculoView vehiculo(Vehiculo v) {
    return new VehiculoView(
        v.getId(),
        v.getPlaca(),
        v.getMarca(),
        v.getModelo(),
        v.getAnio(),
        v.getKilometrajeActual(),
        v.getActivo(),
        cliente(v.getCliente()));
  }

  public ObservacionView observacion(Observacion o) {
    return new ObservacionView(o.getId(), o.getTexto(), o.getFecha(), o.getUsuario().getNombre());
  }

  public OrdenView orden(OrdenServicio o, boolean detail) {
    return new OrdenView(
        o.getId(),
        o.getCodigo(),
        o.getVehiculo().getId(),
        o.getVehiculo().getPlaca(),
        o.getVehiculo().getMarca(),
        o.getVehiculo().getModelo(),
        o.getVehiculo().getCliente().getId(),
        o.getVehiculo().getCliente().getNombres(),
        o.getMecanico().getId(),
        o.getMecanico().getNombre(),
        o.getTipoServicio().getId(),
        o.getTipoServicio().getNombre(),
        o.getKilometraje(),
        o.getDescripcion(),
        o.getCostoEstimado(),
        o.getFechaIngreso(),
        o.getFechaEstimadaEntrega(),
        o.getFechaEntrega(),
        o.getEstado(),
        o.getVersion(),
        detail
            ? observations.findByOrdenIdOrderByFechaAscIdAsc(o.getId()).stream()
                .map(this::observacion)
                .toList()
            : List.of());
  }
}
