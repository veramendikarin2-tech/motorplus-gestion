package com.motorplus.gestion.security;

import com.motorplus.gestion.exception.ApiException;
import com.motorplus.gestion.model.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class CurrentUser {
  public Usuario get() {
    var authentication = SecurityContextHolder.getContext().getAuthentication();
    if (authentication == null || !(authentication.getPrincipal() instanceof Usuario user))
      throw new ApiException(401, "Inicie sesión para continuar");
    return user;
  }

  public boolean isMechanic() {
    return get().getRol() == Rol.MECANICO;
  }

  public void requireStaff() {
    if (isMechanic()) throw ApiException.forbidden();
  }
}
