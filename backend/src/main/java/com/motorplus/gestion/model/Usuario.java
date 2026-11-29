package com.motorplus.gestion.model;

import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name = "usuario")
public class Usuario {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, unique = true, length = 60)
  private String username;

  @Column(name = "password_hash", nullable = false, length = 100)
  private String passwordHash;

  @Column(nullable = false, length = 120)
  private String nombre;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 30)
  private Rol rol;

  @Column(nullable = false)
  private boolean activo = true;

  public Long getId() {
    return id;
  }

  public String getUsername() {
    return username;
  }

  public String getPasswordHash() {
    return passwordHash;
  }

  public String getNombre() {
    return nombre;
  }

  public Rol getRol() {
    return rol;
  }

  public boolean getActivo() {
    return activo;
  }

  public void setId(Long value) {
    this.id = value;
  }

  public void setUsername(String value) {
    this.username = value;
  }

  public void setPasswordHash(String value) {
    this.passwordHash = value;
  }

  public void setNombre(String value) {
    this.nombre = value;
  }

  public void setRol(Rol value) {
    this.rol = value;
  }

  public void setActivo(boolean value) {
    this.activo = value;
  }
}
