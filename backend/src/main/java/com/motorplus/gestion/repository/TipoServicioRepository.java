package com.motorplus.gestion.repository;

import com.motorplus.gestion.model.*;
import java.util.*;
import org.springframework.data.jpa.repository.*;

public interface TipoServicioRepository
    extends JpaRepository<TipoServicio, Long>, JpaSpecificationExecutor<TipoServicio> {
  List<TipoServicio> findAllByOrderByNombreAsc();
}
