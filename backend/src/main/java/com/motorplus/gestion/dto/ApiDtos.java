package com.motorplus.gestion.dto;

import com.motorplus.gestion.model.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import org.springframework.data.domain.Page;

public final class ApiDtos {
  private ApiDtos() {}

  public record LoginRequest(
      @NotBlank @Size(max = 60) String usuario,
      @NotBlank @Size(min = 8, max = 100) String contrasena) {}

  public record LoginResponse(
      String token, String usuario, String nombre, Rol rol, Instant expiresAt) {}

  public record ClienteRequest(
      @NotBlank @Size(max = 120) String nombres,
      @NotBlank
          @Pattern(
              regexp = "[A-Za-z0-9-]{8,20}",
              message = "Use de 8 a 20 letras, números o guiones")
          String documento,
      @NotBlank @Pattern(regexp = "[+0-9 ()-]{7,20}", message = "Teléfono inválido")
          String telefono,
      @Email @Size(max = 150) String correo) {}

  public record ClienteView(
      Long id, String nombres, String documento, String telefono, String correo, boolean activo) {}

  public record VehiculoRequest(
      @NotBlank @Pattern(regexp = "(?i)[A-Z]{3}-[0-9]{3}", message = "Use el formato ABC-123")
          String placa,
      @NotBlank @Size(max = 60) String marca,
      @NotBlank @Size(max = 60) String modelo,
      @NotNull @Min(1950) @Max(2100) Integer anio,
      @NotNull @PositiveOrZero Integer kilometraje,
      @NotNull @Positive Long clienteId) {}

  public record VehiculoView(
      Long id,
      String placa,
      String marca,
      String modelo,
      Integer anio,
      Integer kilometrajeActual,
      boolean activo,
      ClienteView cliente) {}

  public record OrdenRequest(
      @NotNull @Positive Long vehiculoId,
      @NotNull @Positive Long tipoServicioId,
      @NotNull @Positive Long mecanicoId,
      @NotNull @PositiveOrZero Integer kilometraje,
      @NotNull LocalDate fechaEstimadaEntrega,
      @NotBlank @Size(min = 10, max = 500) String descripcion,
      @DecimalMin("0.0") @Digits(integer = 10, fraction = 2) BigDecimal costoEstimado) {}

  public record EstadoRequest(@NotNull EstadoOrden estado, @NotNull @PositiveOrZero Long version) {}

  public record ObservacionRequest(@NotBlank @Size(max = 500) String texto) {}

  public record CatalogoView(Long id, String nombre) {}

  public record ObservacionView(Long id, String texto, Instant fecha, String autor) {}

  public record OrdenView(
      Long id,
      String codigo,
      Long vehiculoId,
      String placa,
      String marca,
      String modelo,
      Long clienteId,
      String cliente,
      Long mecanicoId,
      String mecanico,
      Long tipoServicioId,
      String tipoServicio,
      Integer kilometraje,
      String descripcion,
      BigDecimal costoEstimado,
      Instant fechaIngreso,
      LocalDate fechaEstimadaEntrega,
      Instant fechaEntrega,
      EstadoOrden estado,
      Long version,
      List<ObservacionView> observaciones) {}

  public record Pagina<T>(List<T> content, int page, int size, long totalElements, int totalPages) {
    public static <T> Pagina<T> of(Page<T> p) {
      return new Pagina<>(
          p.getContent(), p.getNumber(), p.getSize(), p.getTotalElements(), p.getTotalPages());
    }
  }
}
