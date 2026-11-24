package com.nanya.gestion.parametre;

import com.nanya.gestion.security.Perms;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/parametres")
@RequiredArgsConstructor
public class ParametreController {

    private final ParametreService service;

    @GetMapping
    public Map<String, String> all() {
        return service.all();
    }

    @PutMapping
    @PreAuthorize(Perms.ADMIN)
    public Map<String, String> update(@RequestBody Map<String, String> values) {
        return service.update(values);
    }
}
