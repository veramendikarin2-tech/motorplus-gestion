package com.motorplus.gestion.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "orden_servicio")
public class OrdenServicio {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(unique = true, length = 30)
  private String codigo;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "vehiculo_id")
  private Vehiculo vehiculo;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "mecanico_id")
  private Usuario mecanico;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "tipo_servicio_id")
  private TipoServicio tipoServicio;

  @Column(nullable = false)
  private Integer kilometraje;

  @Column(nullable = false, length = 500)
  private String descripcion;

  @Column(name = "costo_estimado", precision = 12, scale = 2)
  private BigDecimal costoEstimado;

  @JdbcTypeCode(SqlTypes.TIMESTAMP)
  @Column(name = "fecha_ingreso", nullable = false)
  private Instant fechaIngreso;

  @Column(name = "fecha_estimada_entrega", nullable = false)
  private LocalDate fechaEstimadaEntrega;

  @JdbcTypeCode(SqlTypes.TIMESTAMP)
  @Column(name = "fecha_entrega")
  private Instant fechaEntrega;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 30)
  private EstadoOrden estado = EstadoOrden.PENDIENTE;

  @Version
  @Column(nullable = false)
  private Long version;

  public Long getId() {
    return id;
  }

  public String getCodigo() {
    return codigo;
  }

  public Vehiculo getVehiculo() {
    return vehiculo;
  }

  public Usuario getMecanico() {
    return mecanico;
  }

  public TipoServicio getTipoServicio() {
    return tipoServicio;
  }

  public Integer getKilometraje() {
    return kilometraje;
  }

  public String getDescripcion() {
    return descripcion;
  }

  public BigDecimal getCostoEstimado() {
    return costoEstimado;
  }

  public Instant getFechaIngreso() {
    return fechaIngreso;
  }

  public LocalDate getFechaEstimadaEntrega() {
    return fechaEstimadaEntrega;
  }

  public Instant getFechaEntrega() {
    return fechaEntrega;
  }

  public EstadoOrden getEstado() {
    return estado;
  }

  public Long getVersion() {
    return version;
  }

  public void setId(Long value) {
    this.id = value;
  }

  public void setCodigo(String value) {
    this.codigo = value;
  }

  public void setVehiculo(Vehiculo value) {
    this.vehiculo = value;
  }

  public void setMecanico(Usuario value) {
    this.mecanico = value;
  }

  public void setTipoServicio(TipoServicio value) {
    this.tipoServicio = value;
  }

  public void setKilometraje(Integer value) {
    this.kilometraje = value;
  }

  public void setDescripcion(String value) {
    this.descripcion = value;
  }

  public void setCostoEstimado(BigDecimal value) {
    this.costoEstimado = value;
  }

  public void setFechaIngreso(Instant value) {
    this.fechaIngreso = value;
  }

  public void setFechaEstimadaEntrega(LocalDate value) {
    this.fechaEstimadaEntrega = value;
  }

  public void setFechaEntrega(Instant value) {
    this.fechaEntrega = value;
  }

  public void setEstado(EstadoOrden value) {
    this.estado = value;
  }

  public void setVersion(Long value) {
    this.version = value;
  }
}
