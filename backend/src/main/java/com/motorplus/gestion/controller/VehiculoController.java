package com.motorplus.gestion.controller;

import com.motorplus.gestion.dto.ApiDtos.*;
import com.motorplus.gestion.service.*;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/vehiculos")
public class VehiculoController {
  private final VehiculoService service;
  private final OrdenService orders;

  public VehiculoController(VehiculoService service, OrdenService orders) {
    this.service = service;
    this.orders = orders;
  }

  @GetMapping
  public Pagina<VehiculoView> list(
      @RequestParam(defaultValue = "") String placa,
      @RequestParam(defaultValue = "") String q,
      @RequestParam(required = false) Long clienteId,
      @RequestParam(defaultValue = "false") boolean incluirInactivos,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "20") int size,
      @RequestParam(defaultValue = "placa,asc") String sort) {
    return service.list(
        (q.isBlank() ? placa : q).strip(),
        clienteId,
        incluirInactivos,
        PageRequests.of(page, size, sort, "placa", "marca", "id"));
  }

  @GetMapping("/{id}")
  public VehiculoView get(@PathVariable Long id) {
    return service.get(id);
  }

  @GetMapping("/{id}/historial")
  public Pagina<OrdenView> history(
      @PathVariable Long id,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "20") int size) {
    return orders.list(
        "", null, id, PageRequests.of(page, size, "fechaIngreso,desc", "fechaIngreso"));
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  @PreAuthorize("hasAnyRole('RECEPCIONISTA','ADMINISTRADOR')")
  public VehiculoView create(@Valid @RequestBody VehiculoRequest dto) {
    return service.save(null, dto);
  }

  @PutMapping("/{id}")
  @PreAuthorize("hasAnyRole('RECEPCIONISTA','ADMINISTRADOR')")
  public VehiculoView update(@PathVariable Long id, @Valid @RequestBody VehiculoRequest dto) {
    return service.save(id, dto);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  @PreAuthorize("hasAnyRole('RECEPCIONISTA','ADMINISTRADOR')")
  public void delete(@PathVariable Long id) {
    service.deactivate(id);
  }
}
