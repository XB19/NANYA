package com.nanya.gestion.security;

import java.time.Instant;

public record UserDto(Long id, String username, String nomComplet, Role role, String roleLibelle,
                      boolean superviseur, boolean actif, Instant derniereConnexion,
                      boolean doitChangerMotDePasse) {

    public static UserDto from(AppUser u) {
        return new UserDto(u.getId(), u.getUsername(), u.getNomComplet(), u.getRole(), u.getRole().getLibelle(),
                u.getRole().isSuperviseur(), u.isActif(), u.getDerniereConnexion(),
                u.isDoitChangerMotDePasse());
    }
}
