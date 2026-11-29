package com.motorplus.gestion.model;

import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name = "cliente")
public class Cliente {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 120)
  private String nombres;

  @Column(nullable = false, unique = true, length = 20)
  private String documento;

  @Column(nullable = false, length = 20)
  private String telefono;

  @Column(length = 150)
  private String correo;

  @Column(nullable = false)
  private boolean activo = true;

  public Long getId() {
    return id;
  }

  public String getNombres() {
    return nombres;
  }

  public String getDocumento() {
    return documento;
  }

  public String getTelefono() {
    return telefono;
  }

  public String getCorreo() {
    return correo;
  }

  public boolean getActivo() {
    return activo;
  }

  public void setId(Long value) {
    this.id = value;
  }

  public void setNombres(String value) {
    this.nombres = value;
  }

  public void setDocumento(String value) {
    this.documento = value;
  }

  public void setTelefono(String value) {
    this.telefono = value;
  }

  public void setCorreo(String value) {
    this.correo = value;
  }

  public void setActivo(boolean value) {
    this.activo = value;
  }
}
