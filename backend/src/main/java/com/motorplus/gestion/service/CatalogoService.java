package com.motorplus.gestion.service;

import com.motorplus.gestion.dto.ApiDtos.CatalogoView;
import com.motorplus.gestion.model.Rol;
import com.motorplus.gestion.repository.*;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class CatalogoService {
  private final TipoServicioRepository types;
  private final UsuarioRepository users;

  public CatalogoService(TipoServicioRepository types, UsuarioRepository users) {
    this.types = types;
    this.users = users;
  }

  public List<CatalogoView> types() {
    return types.findAllByOrderByNombreAsc().stream()
        .map(t -> new CatalogoView(t.getId(), t.getNombre()))
        .toList();
  }

  public List<CatalogoView> mechanics() {
    return users.findByRolAndActivoTrueOrderByNombreAsc(Rol.MECANICO).stream()
        .map(u -> new CatalogoView(u.getId(), u.getNombre()))
        .toList();
  }
}
