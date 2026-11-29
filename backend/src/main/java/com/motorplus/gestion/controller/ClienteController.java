package com.motorplus.gestion.controller;

import com.motorplus.gestion.dto.ApiDtos.*;
import com.motorplus.gestion.service.ClienteService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/clientes")
public class ClienteController {
  private final ClienteService service;

  public ClienteController(ClienteService service) {
    this.service = service;
  }

  @GetMapping
  public Pagina<ClienteView> list(
      @RequestParam(defaultValue = "") String q,
      @RequestParam(defaultValue = "false") boolean incluirInactivos,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "20") int size,
      @RequestParam(defaultValue = "nombres,asc") String sort) {
    return service.list(
        q.strip(),
        incluirInactivos,
        PageRequests.of(page, size, sort, "nombres", "documento", "id"));
  }

  @GetMapping("/{id}")
  public ClienteView get(@PathVariable Long id) {
    return service.get(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  @PreAuthorize("hasAnyRole('RECEPCIONISTA','ADMINISTRADOR')")
  public ClienteView create(@Valid @RequestBody ClienteRequest dto) {
    return service.save(null, dto);
  }

  @PutMapping("/{id}")
  @PreAuthorize("hasAnyRole('RECEPCIONISTA','ADMINISTRADOR')")
  public ClienteView update(@PathVariable Long id, @Valid @RequestBody ClienteRequest dto) {
    return service.save(id, dto);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  @PreAuthorize("hasAnyRole('RECEPCIONISTA','ADMINISTRADOR')")
  public void delete(@PathVariable Long id) {
    service.deactivate(id);
  }
}
