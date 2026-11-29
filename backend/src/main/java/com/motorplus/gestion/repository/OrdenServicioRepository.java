package com.motorplus.gestion.repository;

import com.motorplus.gestion.model.*;
import jakarta.persistence.LockModeType;
import java.util.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface OrdenServicioRepository
    extends JpaRepository<OrdenServicio, Long>, JpaSpecificationExecutor<OrdenServicio> {
  boolean existsByVehiculoIdAndEstadoNot(Long vehiculoId, EstadoOrden estado);

  boolean existsByVehiculoIdAndMecanicoId(Long vehiculoId, Long mecanicoId);

  @Query(
      "select count(o) > 0 from OrdenServicio o where o.vehiculo.cliente.id = :clienteId and"
          + " o.mecanico.id = :mecanicoId")
  boolean hasCliente(@Param("clienteId") Long clienteId, @Param("mecanicoId") Long mecanicoId);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select o from OrdenServicio o where o.id = :id")
  Optional<OrdenServicio> lockById(@Param("id") Long id);
}
