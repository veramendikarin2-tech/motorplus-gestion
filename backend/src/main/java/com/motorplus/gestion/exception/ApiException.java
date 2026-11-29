package com.motorplus.gestion.exception;

public class ApiException extends RuntimeException {
  public final int status;

  public ApiException(int status, String message) {
    super(message);
    this.status = status;
  }

  public static ApiException notFound(String recurso) {
    return new ApiException(404, recurso + " no encontrado");
  }

  public static ApiException conflict(String message) {
    return new ApiException(409, message);
  }

  public static ApiException forbidden() {
    return new ApiException(403, "No tiene permiso para esta operación");
  }
}
