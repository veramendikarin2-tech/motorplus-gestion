package com.motorplus.gestion.controller;

import com.motorplus.gestion.dto.ApiDtos.*;
import com.motorplus.gestion.model.EstadoOrden;
import com.motorplus.gestion.service.OrdenService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ordenes")
public class OrdenController {
  private final OrdenService service;

  public OrdenController(OrdenService service) {
    this.service = service;
  }

  @GetMapping
  public Pagina<OrdenView> list(
      @RequestParam(defaultValue = "") String q,
      @RequestParam(required = false) EstadoOrden estado,
      @RequestParam(defaultValue = "false") boolean soloActivas,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "20") int size,
      @RequestParam(defaultValue = "fechaIngreso,desc") String sort) {
    return service.list(
        q.strip(),
        estado,
        null,
        soloActivas,
        PageRequests.of(page, size, sort, "fechaIngreso", "codigo", "estado", "id"));
  }

  @GetMapping("/{id}")
  public OrdenView get(@PathVariable Long id) {
    return service.get(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  @PreAuthorize("hasAnyRole('RECEPCIONISTA','ADMINISTRADOR')")
  public OrdenView create(@Valid @RequestBody OrdenRequest dto) {
    return service.create(dto);
  }

  @PatchMapping("/{id}/estado")
  public OrdenView state(@PathVariable Long id, @Valid @RequestBody EstadoRequest dto) {
    return service.changeState(id, dto);
  }

  @PostMapping("/{id}/observaciones")
  @ResponseStatus(HttpStatus.CREATED)
  public ObservacionView observation(
      @PathVariable Long id, @Valid @RequestBody ObservacionRequest dto) {
    return service.addObservation(id, dto);
  }
}
