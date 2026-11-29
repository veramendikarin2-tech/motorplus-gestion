package com.motorplus.gestion.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.motorplus.gestion.exception.ApiError;
import com.motorplus.gestion.repository.UsuarioRepository;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Clock;
import java.util.*;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.core.env.Environment;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.*;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {
  @Bean
  Clock clock() {
    return Clock.systemUTC();
  }

  @Bean
  PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
  }

  @Bean
  SecretKeySpec jwtKey(@Value("${motorplus.jwt-secret}") String secret, Environment environment) {
    byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
    if (bytes.length == 0
        && Arrays.stream(environment.getActiveProfiles())
            .anyMatch(p -> p.equals("demo") || p.equals("test"))) {
      bytes = new byte[32];
      new SecureRandom().nextBytes(bytes);
    }
    if (bytes.length < 32)
      throw new IllegalStateException(
          "JWT_SECRET debe contener al menos 32 bytes; configure el entorno antes de iniciar");
    return new SecretKeySpec(bytes, "HmacSHA256");
  }

  @Bean
  JwtEncoder jwtEncoder(SecretKeySpec key) {
    return new NimbusJwtEncoder(new ImmutableSecret<>(key));
  }

  @Bean
  JwtDecoder jwtDecoder(SecretKeySpec key) {
    NimbusJwtDecoder decoder =
        NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
    decoder.setJwtValidator(JwtValidators.createDefaultWithIssuer("motorplus"));
    return decoder;
  }

  @Bean
  SecurityFilterChain security(HttpSecurity http, UsuarioRepository users, ObjectMapper mapper)
      throws Exception {
    http.csrf(csrf -> csrf.disable())
        .cors(cors -> {})
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(
            a ->
                a.requestMatchers("/api/auth/login", "/api/health", "/api/openapi.yaml")
                    .permitAll()
                    .anyRequest()
                    .authenticated())
        .exceptionHandling(
            e ->
                e.authenticationEntryPoint(
                        (req, res, ex) -> {
                          res.setStatus(401);
                          res.setContentType("application/json;charset=UTF-8");
                          mapper.writeValue(
                              res.getOutputStream(),
                              new ApiError(401, "Sesión ausente, inválida o vencida", null));
                        })
                    .accessDeniedHandler(
                        (req, res, ex) -> {
                          res.setStatus(403);
                          res.setContentType("application/json;charset=UTF-8");
                          mapper.writeValue(
                              res.getOutputStream(),
                              new ApiError(403, "No tiene permiso para esta operación", null));
                        }))
        .oauth2ResourceServer(
            o ->
                o.authenticationEntryPoint(
                        (req, res, ex) -> {
                          res.setStatus(401);
                          res.setContentType("application/json;charset=UTF-8");
                          mapper.writeValue(
                              res.getOutputStream(),
                              new ApiError(401, "Sesión ausente, inválida o vencida", null));
                        })
                    .jwt(
                        jwt ->
                            jwt.jwtAuthenticationConverter(
                                token -> {
                                  var user =
                                      users
                                          .findByUsername(token.getSubject())
                                          .filter(u -> u.getActivo())
                                          .orElseThrow(
                                              () ->
                                                  new OAuth2AuthenticationException(
                                                      new OAuth2Error("invalid_token")));
                                  return new UsernamePasswordAuthenticationToken(
                                      user,
                                      null,
                                      List.of(
                                          new SimpleGrantedAuthority(
                                              "ROLE_" + user.getRol().name())));
                                })));
    return http.build();
  }

  @Bean
  CorsConfigurationSource corsConfigurationSource(
      @Value("${motorplus.allowed-origin}") String origins) {
    var cors = new CorsConfiguration();
    cors.setAllowedOrigins(
        Arrays.stream(origins.split(",")).map(String::trim).filter(s -> !s.isBlank()).toList());
    cors.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
    cors.setAllowedHeaders(List.of("Authorization", "Content-Type"));
    cors.setMaxAge(3600L);
    var source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", cors);
    return source;
  }
}
