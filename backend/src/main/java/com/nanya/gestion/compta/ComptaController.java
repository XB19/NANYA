package com.nanya.gestion.compta;

import com.nanya.gestion.common.ApiException;
import com.nanya.gestion.common.CrudController;
import com.nanya.gestion.common.Periode;
import com.nanya.gestion.compta.EcritureDtos.BalanceLigne;
import com.nanya.gestion.compta.EcritureDtos.EcritureDto;
import com.nanya.gestion.compta.EcritureDtos.EcritureRequest;
import com.nanya.gestion.compta.EcritureDtos.GrandLivre;
import com.nanya.gestion.compta.EcritureDtos.Resultat;
import com.nanya.gestion.security.Perms;
import com.nanya.gestion.security.Role;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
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
import java.util.Arrays;
import java.util.List;
import java.util.Map;

public final class ComptaController {

    private ComptaController() {
    }

    @RestController
    @RequestMapping("/api/compta/comptes")
    @RequiredArgsConstructor
    public static class CompteController extends CrudController<CompteComptable> {
        private final CompteComptableRepository repo;

        @Override
        protected JpaRepository<CompteComptable, Long> repo() {
            return repo;
        }

        @Override
        protected String label() {
            return "Compte";
        }

        @Override
        protected Role[] writers() {
            return new Role[]{Role.COMPTABLE};
        }

        @Override
        protected Sort sort() {
            return Sort.by("numero");
        }

        @Override
        protected void beforeSave(CompteComptable c, boolean creation) {
            repo.findByNumero(c.getNumero()).filter(o -> !o.getId().equals(c.getId())).ifPresent(o -> {
                throw ApiException.conflict("Le compte " + c.getNumero() + " existe déjà");
            });
        }
    }

    @RestController
    @RequestMapping("/api/compta")
    @RequiredArgsConstructor
    public static class EcritureController {
        private final ComptaService service;

        @GetMapping("/journaux")
        public List<Map<String, String>> journaux() {
            return Arrays.stream(JournalCode.values())
                    .map(j -> Map.of("value", j.name(), "label", j.getLibelle())).toList();
        }

        @GetMapping("/ecritures")
        @PreAuthorize(Perms.COMPTA_LECTURE)
        public List<EcritureDto> ecritures(@RequestParam(required = false) String mois,
                                           @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
                                           @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin,
                                           @RequestParam(required = false) JournalCode journal) {
            return service.search(Periode.of(mois, debut, fin), journal);
        }

        @PostMapping("/ecritures")
        @PreAuthorize(Perms.COMPTA)
        public EcritureDto create(@Valid @RequestBody EcritureRequest req) {
            return service.create(req);
        }

        @PutMapping("/ecritures/{id}")
        @PreAuthorize(Perms.COMPTA)
        public EcritureDto update(@PathVariable Long id, @Valid @RequestBody EcritureRequest req) {
            return service.update(id, req);
        }

        @DeleteMapping("/ecritures/{id}")
        @PreAuthorize(Perms.COMPTA)
        public void delete(@PathVariable Long id) {
            service.delete(id);
        }

        @GetMapping("/grand-livre")
        @PreAuthorize(Perms.COMPTA_LECTURE)
        public GrandLivre grandLivre(@RequestParam String compte,
                                     @RequestParam(required = false) String mois,
                                     @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
                                     @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
            return service.grandLivre(compte, Periode.of(mois, debut, fin));
        }

        @GetMapping("/balance")
        public List<BalanceLigne> balance(@RequestParam(required = false) String mois,
                                          @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
                                          @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
            return service.balance(Periode.of(mois, debut, fin));
        }

        @GetMapping("/resultat")
        public Resultat resultat(@RequestParam(required = false) String mois,
                                 @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
                                 @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
            return service.resultat(Periode.of(mois, debut, fin));
        }
    }
}
