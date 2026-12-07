package com.nanya.gestion.security;

import com.nanya.gestion.common.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@PreAuthorize(Perms.ADMIN)
public class UserController {

    private final AppUserRepository repo;
    private final PasswordEncoder encoder;

    public record UserRequest(@NotBlank @Size(max = 60) String username,
                              @NotBlank @Size(max = 120) String nomComplet,
                              @NotNull Role role,
                              Boolean actif,
                              String password) {
    }

    @GetMapping
    public List<UserDto> list() {
        return repo.findAll(Sort.by("nomComplet")).stream().map(UserDto::from).toList();
    }

    @GetMapping("/roles")
    @PreAuthorize("isAuthenticated()")
    public List<Map<String, Object>> roles() {
        return Arrays.stream(Role.values())
                .map(r -> Map.<String, Object>of("value", r.name(), "label", r.getLibelle(), "superviseur", r.isSuperviseur()))
                .toList();
    }

    @PostMapping
    @Transactional
    public UserDto create(@Valid @RequestBody UserRequest req) {
        if (repo.existsByUsernameIgnoreCase(req.username().trim())) {
            throw ApiException.conflict("Cet identifiant existe déjà");
        }
        if (req.password() == null || req.password().length() < 6) {
            throw ApiException.badRequest("Le mot de passe doit contenir au moins 6 caractères");
        }
        AppUser u = new AppUser();
        u.setUsername(req.username().trim().toLowerCase());
        u.setPasswordHash(encoder.encode(req.password()));
        u.setDoitChangerMotDePasse(true);
        apply(u, req);
        return UserDto.from(repo.save(u));
    }

    @PutMapping("/{id}")
    @Transactional
    public UserDto update(@PathVariable Long id, @Valid @RequestBody UserRequest req, Authentication auth) {
        AppUser u = repo.findById(id).orElseThrow(() -> ApiException.notFound("Utilisateur"));
        if (u.getUsername().equalsIgnoreCase(auth.getName()) && (req.role() != Role.ADMIN || Boolean.FALSE.equals(req.actif()))) {
            throw ApiException.badRequest("Vous ne pouvez pas retirer vos propres droits d'administrateur");
        }
        apply(u, req);
        if (req.password() != null && !req.password().isBlank()) {
            if (req.password().length() < 6) {
                throw ApiException.badRequest("Le mot de passe doit contenir au moins 6 caractères");
            }
            u.setPasswordHash(encoder.encode(req.password()));
            u.setDoitChangerMotDePasse(true);
        }
        return UserDto.from(u);
    }

    @DeleteMapping("/{id}")
    @Transactional
    public void delete(@PathVariable Long id, Authentication auth) {
        AppUser u = repo.findById(id).orElseThrow(() -> ApiException.notFound("Utilisateur"));
        if (u.getUsername().equalsIgnoreCase(auth.getName())) {
            throw ApiException.badRequest("Vous ne pouvez pas supprimer votre propre compte");
        }
        repo.delete(u);
    }

    private void apply(AppUser u, UserRequest req) {
        u.setNomComplet(req.nomComplet().trim());
        u.setRole(req.role());
        u.setActif(req.actif() == null || req.actif());
    }
}
