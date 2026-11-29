package com.motorplus.gestion.model;

import jakarta.persistence.*;
import java.time.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "observacion")
public class Observacion {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "orden_id")
  private OrdenServicio orden;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "usuario_id")
  private Usuario usuario;

  @Column(nullable = false, length = 500)
  private String texto;

  @JdbcTypeCode(SqlTypes.TIMESTAMP)
  @Column(nullable = false)
  private Instant fecha;

  public Long getId() {
    return id;
  }

  public OrdenServicio getOrden() {
    return orden;
  }

  public Usuario getUsuario() {
    return usuario;
  }

  public String getTexto() {
    return texto;
  }

  public Instant getFecha() {
    return fecha;
  }

  public void setId(Long value) {
    this.id = value;
  }

  public void setOrden(OrdenServicio value) {
    this.orden = value;
  }

  public void setUsuario(Usuario value) {
    this.usuario = value;
  }

  public void setTexto(String value) {
    this.texto = value;
  }

  public void setFecha(Instant value) {
    this.fecha = value;
  }
}
