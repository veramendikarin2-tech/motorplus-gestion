package com.motorplus.gestion.repository;

import com.motorplus.gestion.model.*;
import java.util.*;
import org.springframework.data.jpa.repository.*;

public interface UsuarioRepository
    extends JpaRepository<Usuario, Long>, JpaSpecificationExecutor<Usuario> {
  Optional<Usuario> findByUsername(String username);

  List<Usuario> findByRolAndActivoTrueOrderByNombreAsc(Rol rol);
}
