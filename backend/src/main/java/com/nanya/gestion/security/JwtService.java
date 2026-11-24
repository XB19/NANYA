package com.nanya.gestion.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;

@Service
public class JwtService {

    private static final Logger log = LoggerFactory.getLogger(JwtService.class);

    private final SecretKey key;
    private final Duration validity;

    public JwtService(@Value("${nanya.jwt.secret:}") String secret,
                      @Value("${nanya.jwt.expiration-hours:12}") long hours) {
        this.key = Keys.hmacShaKeyFor(resolveSecret(secret));
        this.validity = Duration.ofHours(hours);
    }

    /** Clé fournie, sinon clé aléatoire générée une fois et conservée dans ~/.nanya/jwt.key */
    private static byte[] resolveSecret(String secret) {
        if (secret != null && secret.length() >= 32) {
            return secret.getBytes(StandardCharsets.UTF_8);
        }
        Path file = Path.of(System.getProperty("user.home"), ".nanya", "jwt.key");
        try {
            if (Files.exists(file)) {
                return Base64.getDecoder().decode(Files.readString(file).trim());
            }
            byte[] bytes = new byte[64];
            new SecureRandom().nextBytes(bytes);
            Files.createDirectories(file.getParent());
            Files.writeString(file, Base64.getEncoder().encodeToString(bytes));
            return bytes;
        } catch (Exception e) {
            log.warn("Clé JWT non persistée ({}), clé temporaire utilisée", e.getMessage());
            byte[] bytes = new byte[64];
            new SecureRandom().nextBytes(bytes);
            return bytes;
        }
    }

    public String generate(AppUser user) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(user.getUsername())
                .claim("role", user.getRole().name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(validity)))
                .signWith(key)
                .compact();
    }

    /** @return le nom d'utilisateur si le jeton est valide, sinon null */
    public String validate(String token) {
        try {
            Claims claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
            return claims.getSubject();
        } catch (Exception e) {
            return null;
        }
    }
}
