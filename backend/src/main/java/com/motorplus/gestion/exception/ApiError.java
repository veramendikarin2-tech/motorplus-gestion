package com.motorplus.gestion.exception;

import java.time.Instant;
import java.util.Map;

public record ApiError(
    int status, String mensaje, Map<String, String> detalles, Instant timestamp) {
  public ApiError(int status, String mensaje, Map<String, String> detalles) {
    this(status, mensaje, detalles, Instant.now());
  }
}
