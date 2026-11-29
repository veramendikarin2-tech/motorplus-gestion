package com.motorplus.gestion.model;

import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name = "vehiculo")
public class Vehiculo {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "cliente_id")
  private Cliente cliente;

  @Column(nullable = false, unique = true, length = 7)
  private String placa;

  @Column(nullable = false, length = 60)
  private String marca;

  @Column(nullable = false, length = 60)
  private String modelo;

  @Column(nullable = false)
  private Integer anio;

  @Column(name = "kilometraje_actual", nullable = false)
  private Integer kilometrajeActual;

  @Column(nullable = false)
  private boolean activo = true;

  public Long getId() {
    return id;
  }

  public Cliente getCliente() {
    return cliente;
  }

  public String getPlaca() {
    return placa;
  }

  public String getMarca() {
    return marca;
  }

  public String getModelo() {
    return modelo;
  }

  public Integer getAnio() {
    return anio;
  }

  public Integer getKilometrajeActual() {
    return kilometrajeActual;
  }

  public boolean getActivo() {
    return activo;
  }

  public void setId(Long value) {
    this.id = value;
  }

  public void setCliente(Cliente value) {
    this.cliente = value;
  }

  public void setPlaca(String value) {
    this.placa = value;
  }

  public void setMarca(String value) {
    this.marca = value;
  }

  public void setModelo(String value) {
    this.modelo = value;
  }

  public void setAnio(Integer value) {
    this.anio = value;
  }

  public void setKilometrajeActual(Integer value) {
    this.kilometrajeActual = value;
  }

  public void setActivo(boolean value) {
    this.activo = value;
  }
}
