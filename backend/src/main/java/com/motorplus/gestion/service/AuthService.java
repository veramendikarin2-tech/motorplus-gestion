package com.motorplus.gestion.service;

import com.motorplus.gestion.dto.ApiDtos.*;
import com.motorplus.gestion.exception.ApiException;
import com.motorplus.gestion.repository.UsuarioRepository;
import java.time.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
  private final UsuarioRepository users;
  private final PasswordEncoder passwords;
  private final JwtEncoder encoder;
  private final Clock clock;
  private final String dummy;

  public AuthService(
      UsuarioRepository users, PasswordEncoder passwords, JwtEncoder encoder, Clock clock) {
    this.users = users;
    this.passwords = passwords;
    this.encoder = encoder;
    this.clock = clock;
    this.dummy = passwords.encode("una-clave-aleatoria-no-utilizada");
  }

  @Transactional(readOnly = true)
  public LoginResponse login(LoginRequest request) {
    var user = users.findByUsername(request.usuario().strip());
    boolean valid =
        passwords.matches(request.contrasena(), user.map(u -> u.getPasswordHash()).orElse(dummy));
    if (user.isEmpty() || !valid || !user.get().getActivo())
      throw new ApiException(401, "Usuario o contraseña incorrectos");
    var u = user.get();
    Instant now = clock.instant(), expires = now.plus(Duration.ofMinutes(30));
    var claims =
        JwtClaimsSet.builder()
            .issuer("motorplus")
            .subject(u.getUsername())
            .issuedAt(now)
            .expiresAt(expires)
            .claim("rol", u.getRol().name())
            .build();
    String token =
        encoder
            .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
            .getTokenValue();
    return new LoginResponse(token, u.getUsername(), u.getNombre(), u.getRol(), expires);
  }
}
