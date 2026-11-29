package com.motorplus.gestion.controller;

import com.motorplus.gestion.exception.ApiException;
import java.util.*;
import org.springframework.data.domain.*;

final class PageRequests {
  private PageRequests() {}

  static Pageable of(int page, int size, String sort, String... allowed) {
    if (page < 0 || size < 1 || size > 100)
      throw new ApiException(400, "page debe ser ≥ 0 y size debe estar entre 1 y 100");
    String[] parts = sort.split(",", -1);
    if (parts.length != 2
        || !Arrays.asList(allowed).contains(parts[0])
        || !List.of("asc", "desc").contains(parts[1]))
      throw new ApiException(400, "Ordenamiento inválido");
    Sort sorting = Sort.by(Sort.Direction.fromString(parts[1]), parts[0]);
    if (!parts[0].equals("id")) sorting = sorting.and(Sort.by(Sort.Direction.DESC, "id"));
    return PageRequest.of(page, size, sorting);
  }
}
