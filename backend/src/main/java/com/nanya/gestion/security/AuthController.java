package com.nanya.gestion.security;

import com.nanya.gestion.common.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public record LoginRequest(@NotBlank String username, @NotBlank String password) {
    }

    public record LoginResponse(String token, UserDto user) {
    }

    public record ChangePasswordRequest(@NotBlank String ancien,
                                        @NotBlank @Size(min = 6, message = "6 caractères minimum") String nouveau) {
    }

    @PostMapping("/login")
    @Transactional
    public LoginResponse login(@Valid @RequestBody LoginRequest req) {
        AppUser user = userRepository.findByUsernameIgnoreCase(req.username().trim())
                .orElseThrow(() -> new BadCredentialsException("bad"));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("bad");
        }
        if (!user.isActif()) {
            throw new DisabledException("disabled");
        }
        user.setDerniereConnexion(Instant.now());
        return new LoginResponse(jwtService.generate(user), UserDto.from(user));
    }

    @GetMapping("/me")
    public UserDto me(Authentication auth) {
        return userRepository.findByUsernameIgnoreCase(auth.getName()).map(UserDto::from)
                .orElseThrow(() -> ApiException.notFound("Utilisateur"));
    }

    @PostMapping("/password")
    @Transactional
    public void changePassword(Authentication auth, @Valid @RequestBody ChangePasswordRequest req) {
        AppUser user = userRepository.findByUsernameIgnoreCase(auth.getName())
                .orElseThrow(() -> ApiException.notFound("Utilisateur"));
        if (!passwordEncoder.matches(req.ancien(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Ancien mot de passe incorrect");
        }
        if (req.nouveau().equals(req.ancien())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Le nouveau mot de passe doit être différent de l'ancien");
        }
        user.setPasswordHash(passwordEncoder.encode(req.nouveau()));
        user.setDoitChangerMotDePasse(false);
    }
}
