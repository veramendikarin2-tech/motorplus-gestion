package com.motorplus.gestion.controller;

import com.motorplus.gestion.dto.ApiDtos.CatalogoView;
import com.motorplus.gestion.service.CatalogoService;
import java.util.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class CatalogoController {
  private final CatalogoService catalog;

  public CatalogoController(CatalogoService catalog) {
    this.catalog = catalog;
  }

  @GetMapping("/tipos-servicio")
  public List<CatalogoView> types() {
    return catalog.types();
  }

  @GetMapping("/mecanicos")
  public List<CatalogoView> mechanics() {
    return catalog.mechanics();
  }

  @GetMapping("/health")
  public Map<String, String> health() {
    return Map.of("status", "UP", "aplicacion", "MotorPlus Gestión");
  }
}
