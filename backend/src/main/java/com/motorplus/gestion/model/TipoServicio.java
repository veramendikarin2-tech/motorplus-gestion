package com.motorplus.gestion.model;

import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name = "tipo_servicio")
public class TipoServicio {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, unique = true, length = 100)
  private String nombre;

  public Long getId() {
    return id;
  }

  public String getNombre() {
    return nombre;
  }

  public void setId(Long value) {
    this.id = value;
  }

  public void setNombre(String value) {
    this.nombre = value;
  }
}
