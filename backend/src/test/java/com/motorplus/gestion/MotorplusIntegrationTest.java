package com.motorplus.gestion;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.*;
import com.motorplus.gestion.dto.ApiDtos.OrdenRequest;
import com.motorplus.gestion.model.*;
import com.motorplus.gestion.repository.*;
import com.motorplus.gestion.service.OrdenService;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.*;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MotorplusIntegrationTest {
  @Autowired MockMvc mvc;
  @Autowired ObjectMapper json;
  @Autowired UsuarioRepository users;
  @Autowired ClienteRepository clients;
  @Autowired VehiculoRepository vehicles;
  @Autowired TipoServicioRepository types;
  @Autowired OrdenServicioRepository orders;
  @Autowired ObservacionRepository observations;
  @Autowired PasswordEncoder passwords;
  @Autowired OrdenService orderService;
  @Autowired PlatformTransactionManager transactionManager;
  @Autowired JwtEncoder encoder;
  Usuario receptionist, mechanic, other, admin;
  Cliente client;
  Vehiculo vehicle;
  TipoServicio type;
  String receptionToken, mechanicToken, otherToken, adminToken;

  @BeforeEach
  void setup() throws Exception {
    observations.deleteAll();
    orders.deleteAll();
    vehicles.deleteAll();
    clients.deleteAll();
    types.deleteAll();
    users.deleteAll();
    receptionist = user("recepcion01", Rol.RECEPCIONISTA);
    mechanic = user("mecanico01", Rol.MECANICO);
    other = user("mecanico02", Rol.MECANICO);
    admin = user("admin01", Rol.ADMINISTRADOR);
    client = new Cliente();
    client.setNombres("Cliente de prueba");
    client.setDocumento("12345678");
    client.setTelefono("900000001");
    client = clients.save(client);
    vehicle = new Vehiculo();
    vehicle.setCliente(client);
    vehicle.setPlaca("ABC-123");
    vehicle.setMarca("Toyota");
    vehicle.setModelo("Corolla");
    vehicle.setAnio(2020);
    vehicle.setKilometrajeActual(1000);
    vehicle = vehicles.save(vehicle);
    type = new TipoServicio();
    type.setNombre("Mantenimiento");
    type = types.save(type);
    receptionToken = login(receptionist.getUsername());
    mechanicToken = login(mechanic.getUsername());
    otherToken = login(other.getUsername());
    adminToken = login(admin.getUsername());
  }

  @AfterEach
  void cleanup() {
    SecurityContextHolder.clearContext();
  }

  private Usuario user(String username, Rol role) {
    var u = new Usuario();
    u.setUsername(username);
    u.setNombre(username);
    u.setRol(role);
    u.setPasswordHash(passwords.encode("MotorPlus2026!"));
    return users.save(u);
  }

  private String login(String name) throws Exception {
    return node(mvc.perform(
                post("/api/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        json.writeValueAsString(
                            Map.of("usuario", name, "contrasena", "MotorPlus2026!"))))
            .andExpect(status().isOk())
            .andReturn())
        .get("token")
        .asText();
  }

  private JsonNode node(MvcResult result) throws Exception {
    return json.readTree(result.getResponse().getContentAsString());
  }

  private Map<String, Object> orderBody() {
    return new LinkedHashMap<>(
        Map.of(
            "vehiculoId",
            vehicle.getId(),
            "tipoServicioId",
            type.getId(),
            "mecanicoId",
            mechanic.getId(),
            "kilometraje",
            1200,
            "fechaEstimadaEntrega",
            LocalDate.now(ZoneId.of("America/Lima")).plusDays(1).toString(),
            "descripcion",
            "Mantenimiento y revisión del motor",
            "costoEstimado",
            150));
  }

  private ResultActions create(String token, Map<String, Object> body) throws Exception {
    return mvc.perform(
        post("/api/ordenes")
            .header("Authorization", "Bearer " + token)
            .contentType(MediaType.APPLICATION_JSON)
            .content(json.writeValueAsString(body)));
  }

  private JsonNode createOrder() throws Exception {
    return node(create(receptionToken, orderBody()).andExpect(status().isCreated()).andReturn());
  }

  private ResultActions state(Long id, String token, String target, long version) throws Exception {
    return mvc.perform(
        patch("/api/ordenes/" + id + "/estado")
            .header("Authorization", "Bearer " + token)
            .contentType(MediaType.APPLICATION_JSON)
            .content(json.writeValueAsString(Map.of("estado", target, "version", version))));
  }

  @Test
  void corsAllowsConfiguredFrontendAndRejectsUnknownOrigin() throws Exception {
    mvc.perform(
            options("/api/auth/login")
                .header("Origin", "http://localhost:4200")
                .header("Access-Control-Request-Method", "POST")
                .header("Access-Control-Request-Headers", "content-type"))
        .andExpect(status().isOk())
        .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4200"));
    mvc.perform(
            options("/api/auth/login")
                .header("Origin", "https://origen-no-permitido.example")
                .header("Access-Control-Request-Method", "POST"))
        .andExpect(status().isForbidden());
  }

  @Test
  void loginRejectsBadCredentialsAndEmptyFields() throws Exception {
    mvc.perform(
            post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"usuario\":\"recepcion01\",\"contrasena\":\"incorrecta\"}"))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.status").value(401));
    mvc.perform(
            post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"usuario\":\"\",\"contrasena\":\"\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.detalles.usuario").exists());
  }

  @Test
  void protectedApiRejectsMissingMalformedExpiredAndInactiveTokens() throws Exception {
    mvc.perform(get("/api/clientes")).andExpect(status().isUnauthorized());
    mvc.perform(get("/api/clientes").header("Authorization", "Bearer inválido"))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.status").value(401));
    var claims =
        JwtClaimsSet.builder()
            .issuer("motorplus")
            .subject(mechanic.getUsername())
            .issuedAt(Instant.now().minusSeconds(7200))
            .expiresAt(Instant.now().minusSeconds(3600))
            .build();
    var expired =
        encoder
            .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
            .getTokenValue();
    mvc.perform(get("/api/ordenes").header("Authorization", "Bearer " + expired))
        .andExpect(status().isUnauthorized());
    mechanic.setActivo(false);
    users.save(mechanic);
    mvc.perform(get("/api/ordenes").header("Authorization", "Bearer " + mechanicToken))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void clientAndVehicleValidationDuplicatesAndUpdates() throws Exception {
    var body =
        Map.of(
            "nombres",
            "Otro cliente",
            "documento",
            client.getDocumento(),
            "telefono",
            "900000002",
            "correo",
            "cliente@example.com");
    mvc.perform(
            post("/api/clientes")
                .header("Authorization", "Bearer " + receptionToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(body)))
        .andExpect(status().isConflict());
    var vb =
        new LinkedHashMap<String, Object>(
            Map.of(
                "clienteId",
                client.getId(),
                "placa",
                "abc-123",
                "marca",
                "Toyota",
                "modelo",
                "Yaris",
                "anio",
                2020,
                "kilometraje",
                1000));
    mvc.perform(
            post("/api/vehiculos")
                .header("Authorization", "Bearer " + receptionToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(vb)))
        .andExpect(status().isConflict());
    vb.put("placa", "12345");
    mvc.perform(
            post("/api/vehiculos")
                .header("Authorization", "Bearer " + receptionToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(vb)))
        .andExpect(status().isBadRequest());
    vb.put("placa", "ABC-123");
    vb.put("kilometraje", 1100);
    mvc.perform(
            put("/api/vehiculos/" + vehicle.getId())
                .header("Authorization", "Bearer " + receptionToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(vb)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.kilometrajeActual").value(1100));
  }

  @Test
  void createPersistsUniqueCodeAndMileageAndPreventsSecondOpenOrder() throws Exception {
    var o = createOrder();
    assertThat(o.get("codigo").asText()).startsWith("OS-");
    assertThat(o.get("estado").asText()).isEqualTo("PENDIENTE");
    assertThat(vehicles.findById(vehicle.getId()).orElseThrow().getKilometrajeActual())
        .isEqualTo(1200);
    create(receptionToken, orderBody()).andExpect(status().isConflict());
    assertThat(orders.count()).isEqualTo(1);
  }

  @Test
  void invalidMileageDateAndDescriptionLeaveNoWrites() throws Exception {
    var b = orderBody();
    b.put("kilometraje", 999);
    create(receptionToken, b).andExpect(status().isConflict());
    b = orderBody();
    b.put("fechaEstimadaEntrega", LocalDate.now(ZoneId.of("America/Lima")).minusDays(1).toString());
    create(receptionToken, b).andExpect(status().isBadRequest());
    b = orderBody();
    b.put("descripcion", "corto");
    create(receptionToken, b).andExpect(status().isBadRequest());
    b = orderBody();
    b.put("descripcion", "         a");
    create(receptionToken, b).andExpect(status().isBadRequest());
    assertThat(orders.count()).isZero();
    assertThat(vehicles.findById(vehicle.getId()).orElseThrow().getKilometrajeActual())
        .isEqualTo(1000);
  }

  @Test
  void inactiveMechanicAndNonMechanicCannotBeAssigned() throws Exception {
    mechanic.setActivo(false);
    users.save(mechanic);
    create(receptionToken, orderBody()).andExpect(status().isConflict());
    var b = orderBody();
    b.put("mecanicoId", admin.getId());
    create(receptionToken, b).andExpect(status().isConflict());
  }

  @Test
  void mechanicCannotCreateOrAccessOthersOrdersEvenDirectly() throws Exception {
    create(mechanicToken, orderBody()).andExpect(status().isForbidden());
    var o = createOrder();
    Long id = o.get("id").asLong();
    mvc.perform(get("/api/ordenes/" + id).header("Authorization", "Bearer " + otherToken))
        .andExpect(status().isForbidden());
    state(id, otherToken, "EN_REPARACION", o.get("version").asLong())
        .andExpect(status().isForbidden());
    mvc.perform(get("/api/ordenes").header("Authorization", "Bearer " + otherToken))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalElements").value(0));
    mvc.perform(
            get("/api/vehiculos/" + vehicle.getId() + "/historial")
                .header("Authorization", "Bearer " + otherToken))
        .andExpect(status().isForbidden());
    mvc.perform(
            get("/api/clientes/" + client.getId()).header("Authorization", "Bearer " + otherToken))
        .andExpect(status().isForbidden());
  }

  @Test
  void completeStateFlowHonorsVersionOwnershipAndFinalReadOnly() throws Exception {
    var o = createOrder();
    Long id = o.get("id").asLong();
    long v = o.get("version").asLong();
    state(id, mechanicToken, "LISTO_PARA_ENTREGA", v).andExpect(status().isConflict());
    state(id, mechanicToken, "ENTREGADO", v).andExpect(status().isForbidden());
    var running =
        node(state(id, mechanicToken, "EN_REPARACION", v).andExpect(status().isOk()).andReturn());
    state(id, receptionToken, "LISTO_PARA_ENTREGA", v).andExpect(status().isConflict());
    var ready =
        node(
            state(id, mechanicToken, "LISTO_PARA_ENTREGA", running.get("version").asLong())
                .andExpect(status().isOk())
                .andReturn());
    var delivered =
        node(
            state(id, receptionToken, "ENTREGADO", ready.get("version").asLong())
                .andExpect(status().isOk())
                .andReturn());
    assertThat(delivered.get("fechaEntrega").isNull()).isFalse();
    state(id, adminToken, "PENDIENTE", delivered.get("version").asLong())
        .andExpect(status().isConflict());
  }

  @Test
  void observationsValidateAuthorPermissionAndClosedState() throws Exception {
    var o = createOrder();
    Long id = o.get("id").asLong();
    mvc.perform(
            post("/api/ordenes/" + id + "/observaciones")
                .header("Authorization", "Bearer " + mechanicToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"texto\":\"Revisión completada\"}"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.autor").value(mechanic.getNombre()));
    mvc.perform(
            post("/api/ordenes/" + id + "/observaciones")
                .header("Authorization", "Bearer " + otherToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"texto\":\"Observación ajena\"}"))
        .andExpect(status().isForbidden());
    mvc.perform(
            post("/api/ordenes/" + id + "/observaciones")
                .header("Authorization", "Bearer " + mechanicToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"texto\":\"   \"}"))
        .andExpect(status().isBadRequest());
    var entity = orders.findById(id).orElseThrow();
    entity.setEstado(EstadoOrden.ENTREGADO);
    entity.setFechaEntrega(Instant.now());
    orders.save(entity);
    mvc.perform(
            post("/api/ordenes/" + id + "/observaciones")
                .header("Authorization", "Bearer " + mechanicToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"texto\":\"Cambio tardío\"}"))
        .andExpect(status().isConflict());
  }

  @Test
  void logicalDeletionPreservesHistoryAndBlocksActiveRelationships() throws Exception {
    var o = createOrder();
    mvc.perform(
            delete("/api/vehiculos/" + vehicle.getId())
                .header("Authorization", "Bearer " + receptionToken))
        .andExpect(status().isConflict());
    mvc.perform(
            delete("/api/clientes/" + client.getId())
                .header("Authorization", "Bearer " + receptionToken))
        .andExpect(status().isConflict());
    var entity = orders.findById(o.get("id").asLong()).orElseThrow();
    entity.setEstado(EstadoOrden.ENTREGADO);
    entity.setFechaEntrega(Instant.now());
    orders.save(entity);
    mvc.perform(
            delete("/api/vehiculos/" + vehicle.getId())
                .header("Authorization", "Bearer " + mechanicToken))
        .andExpect(status().isForbidden());
    mvc.perform(
            delete("/api/vehiculos/" + vehicle.getId())
                .header("Authorization", "Bearer " + receptionToken))
        .andExpect(status().isNoContent());
    mvc.perform(
            delete("/api/vehiculos/" + vehicle.getId())
                .header("Authorization", "Bearer " + receptionToken))
        .andExpect(status().isNoContent());
    mvc.perform(
            get("/api/vehiculos/" + vehicle.getId() + "/historial")
                .header("Authorization", "Bearer " + receptionToken))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalElements").value(1));
    mvc.perform(
            delete("/api/clientes/" + client.getId())
                .header("Authorization", "Bearer " + receptionToken))
        .andExpect(status().isNoContent());
    assertThat(orders.count()).isEqualTo(1);
    assertThat(vehicles.findById(vehicle.getId()).orElseThrow().getActivo()).isFalse();
  }

  @Test
  void paginationFilteringAndCatalogsRespectContract() throws Exception {
    createOrder();
    mvc.perform(
            get("/api/ordenes")
                .param("estado", "PENDIENTE")
                .param("q", "ABC")
                .param("size", "1")
                .header("Authorization", "Bearer " + receptionToken))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.content.length()").value(1))
        .andExpect(jsonPath("$.totalPages").value(1))
        .andExpect(jsonPath("$.size").value(1));
    mvc.perform(
            get("/api/ordenes")
                .param("size", "101")
                .header("Authorization", "Bearer " + receptionToken))
        .andExpect(status().isBadRequest());
    mvc.perform(
            get("/api/ordenes")
                .param("sort", "passwordHash,asc")
                .header("Authorization", "Bearer " + receptionToken))
        .andExpect(status().isBadRequest());
    mvc.perform(get("/api/tipos-servicio").header("Authorization", "Bearer " + mechanicToken))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].nombre").value(type.getNombre()));
    other.setActivo(false);
    users.save(other);
    var result =
        node(
            mvc.perform(get("/api/mecanicos").header("Authorization", "Bearer " + receptionToken))
                .andExpect(status().isOk())
                .andReturn());
    assertThat(result.size()).isEqualTo(1);
    assertThat(result.toString()).doesNotContain("password");
  }

  @Test
  void mechanicReceivesOnlyAssignedVehiclesAndMinimalClientData() throws Exception {
    createOrder();
    mvc.perform(get("/api/vehiculos").header("Authorization", "Bearer " + otherToken))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalElements").value(0));
    mvc.perform(get("/api/vehiculos").header("Authorization", "Bearer " + mechanicToken))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.content[0].cliente.documento").isEmpty())
        .andExpect(jsonPath("$.content[0].cliente.telefono").isEmpty());
  }

  @Test
  void concurrentCreationAllowsOnlyOneOpenOrder() throws Exception {
    var start = new CountDownLatch(1);
    var pool = Executors.newFixedThreadPool(2);
    var body = orderBody();
    Callable<Integer> task =
        () -> {
          start.await();
          return create(receptionToken, body).andReturn().getResponse().getStatus();
        };
    try {
      var a = pool.submit(task);
      var b = pool.submit(task);
      start.countDown();
      assertThat(List.of(a.get(20, TimeUnit.SECONDS), b.get(20, TimeUnit.SECONDS)))
          .containsExactlyInAnyOrder(201, 409);
      assertThat(orders.count()).isEqualTo(1);
    } finally {
      pool.shutdownNow();
    }
  }

  @Test
  void concurrentStateChangesCannotOverwriteEachOther() throws Exception {
    var o = createOrder();
    var start = new CountDownLatch(1);
    var pool = Executors.newFixedThreadPool(2);
    long id = o.get("id").asLong(), version = o.get("version").asLong();
    Callable<Integer> task =
        () -> {
          start.await();
          return state(id, receptionToken, "EN_REPARACION", version)
              .andReturn()
              .getResponse()
              .getStatus();
        };
    try {
      var a = pool.submit(task);
      var b = pool.submit(task);
      start.countDown();
      assertThat(List.of(a.get(20, TimeUnit.SECONDS), b.get(20, TimeUnit.SECONDS)))
          .containsExactlyInAnyOrder(200, 409);
    } finally {
      pool.shutdownNow();
    }
  }

  @Test
  void transactionFailureRollsBackOrderAndMileageTogether() {
    SecurityContextHolder.getContext()
        .setAuthentication(new UsernamePasswordAuthenticationToken(receptionist, null, List.of()));
    var dto =
        new OrdenRequest(
            vehicle.getId(),
            type.getId(),
            mechanic.getId(),
            1400,
            LocalDate.now(ZoneId.of("America/Lima")).plusDays(1),
            "Mantenimiento para prueba de rollback",
            new BigDecimal("180.00"));
    var tx = new TransactionTemplate(transactionManager);
    assertThatThrownBy(
            () ->
                tx.executeWithoutResult(
                    status -> {
                      orderService.create(dto);
                      throw new IllegalStateException("Fallo controlado antes del commit exterior");
                    }))
        .isInstanceOf(IllegalStateException.class);
    assertThat(orders.count()).isZero();
    assertThat(vehicles.findById(vehicle.getId()).orElseThrow().getKilometrajeActual())
        .isEqualTo(1000);
  }
}
