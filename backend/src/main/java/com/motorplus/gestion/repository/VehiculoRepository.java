package com.motorplus.gestion.repository;

import com.motorplus.gestion.model.*;
import jakarta.persistence.LockModeType;
import java.util.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface VehiculoRepository
    extends JpaRepository<Vehiculo, Long>, JpaSpecificationExecutor<Vehiculo> {
  boolean existsByPlacaAndIdNot(String placa, Long id);

  boolean existsByClienteIdAndActivoTrue(Long clienteId);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select v from Vehiculo v where v.id = :id")
  Optional<Vehiculo> lockById(@Param("id") Long id);
}
