package com.motorplus.gestion.repository;

import com.motorplus.gestion.model.*;
import jakarta.persistence.LockModeType;
import java.util.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface ClienteRepository
    extends JpaRepository<Cliente, Long>, JpaSpecificationExecutor<Cliente> {
  boolean existsByDocumentoAndIdNot(String documento, Long id);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select c from Cliente c where c.id = :id")
  Optional<Cliente> lockById(@Param("id") Long id);
}
