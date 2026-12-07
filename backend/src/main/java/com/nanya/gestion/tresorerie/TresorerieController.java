package com.nanya.gestion.tresorerie;

import com.nanya.gestion.common.Periode;
import com.nanya.gestion.security.Perms;
import com.nanya.gestion.tresorerie.MouvementTresorerie.CompteTresorerie;
import com.nanya.gestion.tresorerie.TresorerieService.Journal;
import com.nanya.gestion.tresorerie.TresorerieService.MouvementDto;
import com.nanya.gestion.tresorerie.TresorerieService.MouvementRequest;
import com.nanya.gestion.tresorerie.TresorerieService.Soldes;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/tresorerie")
@RequiredArgsConstructor
public class TresorerieController {

    private final TresorerieService service;

    @GetMapping("/journal")
    @PreAuthorize(Perms.TRESORERIE_LECTURE)
    public Journal journal(@RequestParam CompteTresorerie compte,
                           @RequestParam(required = false) String mois,
                           @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
                           @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
        return service.journal(compte, Periode.of(mois, debut, fin));
    }

    @GetMapping("/soldes")
    public Soldes soldes() {
        return service.soldes();
    }

    @PostMapping("/mouvements")
    @PreAuthorize(Perms.TRESORERIE)
    public MouvementDto create(@Valid @RequestBody MouvementRequest req) {
        return service.create(req);
    }

    @PutMapping("/mouvements/{id}")
    @PreAuthorize(Perms.TRESORERIE)
    public MouvementDto update(@PathVariable Long id, @Valid @RequestBody MouvementRequest req) {
        return service.update(id, req);
    }

    @DeleteMapping("/mouvements/{id}")
    @PreAuthorize(Perms.TRESORERIE)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
