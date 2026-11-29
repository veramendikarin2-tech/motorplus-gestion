package com.motorplus.gestion.config;

import com.motorplus.gestion.model.*;
import com.motorplus.gestion.repository.*;
import java.math.BigDecimal;
import java.time.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ConditionalOnProperty(name = "motorplus.seed-enabled", havingValue = "true")
public class DemoData implements CommandLineRunner {
  private final UsuarioRepository users;
  private final ClienteRepository clients;
  private final VehiculoRepository vehicles;
  private final TipoServicioRepository types;
  private final OrdenServicioRepository orders;
  private final ObservacionRepository observations;
  private final PasswordEncoder encoder;
  private final Clock clock;
  private final String password;

  public DemoData(
      UsuarioRepository users,
      ClienteRepository clients,
      VehiculoRepository vehicles,
      TipoServicioRepository types,
      OrdenServicioRepository orders,
      ObservacionRepository observations,
      PasswordEncoder encoder,
      Clock clock,
      @Value("${motorplus.demo-password}") String password) {
    this.users = users;
    this.clients = clients;
    this.vehicles = vehicles;
    this.types = types;
    this.orders = orders;
    this.observations = observations;
    this.encoder = encoder;
    this.clock = clock;
    this.password = password;
  }

  @Override
  @Transactional
  public void run(String... args) {
    if (users.count() > 0) return;
    if (password.length() < 12)
      throw new IllegalStateException(
          "DEMO_PASSWORD debe tener al menos 12 caracteres al habilitar datos de demostración");
    Usuario reception = user("recepcion01", "Valeria Torres", Rol.RECEPCIONISTA),
        admin = user("admin01", "Camila Andrade", Rol.ADMINISTRADOR);
    Usuario[] mechanics = {
      user("mecanico01", "Javier Pérez", Rol.MECANICO),
      user("mecanico02", "Lucía Díaz", Rol.MECANICO),
      user("mecanico03", "Miguel Rojas", Rol.MECANICO),
      user("mecanico04", "Ana Salas", Rol.MECANICO)
    };
    String[] services = {
      "Mantenimiento preventivo",
      "Sistema de frenos",
      "Suspensión y dirección",
      "Diagnóstico de motor",
      "Alineación y balanceo",
      "Cambio de aceite y filtros"
    };
    TipoServicio[] catalog = new TipoServicio[services.length];
    for (int i = 0; i < services.length; i++) {
      var t = new TipoServicio();
      t.setNombre(services[i]);
      catalog[i] = types.save(t);
    }
    String[] names = {
      "Carlos Medina",
      "Mariana López",
      "Roberto Silva",
      "Elena Vargas",
      "Pedro Castillo",
      "Sofía Rivas",
      "Luis Mendoza",
      "Andrea Ramos"
    };
    String[] plates = {
      "ABC-123", "DEF-456", "GHI-321", "JKL-654", "XYZ-789", "MNO-246", "PQR-357", "STU-468"
    };
    String[] brands = {
      "Toyota", "Kia", "Hyundai", "Nissan", "Suzuki", "Chevrolet", "Mazda", "Honda"
    };
    String[] models = {"Corolla", "Sportage", "Tucson", "Sentra", "Swift", "Onix", "CX-5", "Civic"};
    for (int i = 0; i < names.length; i++) {
      var c = new Cliente();
      c.setNombres(names[i]);
      c.setDocumento("7000000" + i);
      c.setTelefono("90000000" + i);
      c.setCorreo("cliente" + i + "@example.com");
      clients.save(c);
      var v = new Vehiculo();
      v.setCliente(c);
      v.setPlaca(plates[i]);
      v.setMarca(brands[i]);
      v.setModelo(models[i]);
      v.setAnio(2018 + i % 6);
      v.setKilometrajeActual(42000 + i * 3200);
      vehicles.save(v);
      if (i < 6) {
        var o = new OrdenServicio();
        o.setVehiculo(v);
        o.setMecanico(mechanics[i % 4]);
        o.setTipoServicio(catalog[i % 6]);
        o.setKilometraje(v.getKilometrajeActual());
        o.setDescripcion(
            new String[] {
                  "Revisión general y mantenimiento programado del vehículo.",
                  "Inspección de pastillas y discos por ruido al frenar.",
                  "Revisión de suspensión por vibración al circular.",
                  "Diagnóstico de pérdida de potencia al acelerar.",
                  "Alineación y balanceo de los neumáticos delanteros.",
                  "Cambio de aceite y filtros según kilometraje."
                }
                [i]);
        o.setCostoEstimado(BigDecimal.valueOf(180 + i * 65));
        o.setFechaIngreso(clock.instant().minus(Duration.ofDays(i % 3)));
        o.setFechaEstimadaEntrega(
            LocalDate.now(clock.withZone(ZoneId.of("America/Lima"))).plusDays(i % 3));
        o.setEstado(EstadoOrden.values()[i % 4]);
        if (o.getEstado() == EstadoOrden.ENTREGADO)
          o.setFechaEntrega(clock.instant().minus(Duration.ofHours(1)));
        orders.saveAndFlush(o);
        o.setCodigo("OS-%06d".formatted(o.getId()));
        var ob = new Observacion();
        ob.setOrden(o);
        ob.setUsuario(mechanics[i % 4]);
        ob.setTexto("Inspección inicial registrada con datos de demostración.");
        ob.setFecha(o.getFechaIngreso());
        observations.save(ob);
      }
    }
  }

  private Usuario user(String username, String name, Rol role) {
    var u = new Usuario();
    u.setUsername(username);
    u.setNombre(name);
    u.setRol(role);
    u.setPasswordHash(encoder.encode(password));
    return users.save(u);
  }
}
