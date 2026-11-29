package com.motorplus.gestion.repository;

import com.motorplus.gestion.model.*;
import java.util.*;
import org.springframework.data.jpa.repository.*;

public interface ObservacionRepository
    extends JpaRepository<Observacion, Long>, JpaSpecificationExecutor<Observacion> {
  List<Observacion> findByOrdenIdOrderByFechaAscIdAsc(Long ordenId);
}
