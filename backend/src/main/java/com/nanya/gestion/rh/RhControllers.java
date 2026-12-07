package com.nanya.gestion.rh;

import com.nanya.gestion.rh.EmployeDtos.EmployeDto;
import com.nanya.gestion.rh.EmployeDtos.EmployeRequest;
import com.nanya.gestion.rh.EmployeDtos.EmployeResume;
import com.nanya.gestion.rh.RhDtos.AvanceDto;
import com.nanya.gestion.rh.RhDtos.AvanceRequest;
import com.nanya.gestion.rh.RhDtos.BulletinDto;
import com.nanya.gestion.rh.RhDtos.BulletinUpdate;
import com.nanya.gestion.rh.RhDtos.CongeDto;
import com.nanya.gestion.rh.RhDtos.CongeRequest;
import com.nanya.gestion.rh.RhDtos.DecisionRequest;
import com.nanya.gestion.rh.RhDtos.PaiementRequest;
import com.nanya.gestion.security.Perms;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

public final class RhControllers {

    private RhControllers() {
    }

    @RestController
    @RequestMapping("/api/employes")
    @RequiredArgsConstructor
    public static class EmployeController {
        private final RhService service;

        @GetMapping
        @PreAuthorize(Perms.RH_LECTURE)
        public List<EmployeDto> list() {
            return service.employes();
        }

        @GetMapping("/{id}")
        @PreAuthorize(Perms.RH_LECTURE)
        public EmployeDto get(@PathVariable Long id) {
            return service.employeDto(id);
        }

        /** Liste minimale (sans salaire ni données personnelles) pour les listes déroulantes de tous les modules. */
        @GetMapping("/annuaire")
        public List<EmployeResume> annuaire() {
            return service.annuaire(false);
        }

        @GetMapping("/chauffeurs")
        public List<EmployeResume> chauffeurs() {
            return service.annuaire(true);
        }

        @PostMapping
        @PreAuthorize(Perms.RH)
        public EmployeDto create(@Valid @RequestBody EmployeRequest req) {
            return service.saveEmploye(null, req);
        }

        @PutMapping("/{id}")
        @PreAuthorize(Perms.RH)
        public EmployeDto update(@PathVariable Long id, @Valid @RequestBody EmployeRequest req) {
            return service.saveEmploye(id, req);
        }

        @DeleteMapping("/{id}")
        @PreAuthorize(Perms.RH)
        public void delete(@PathVariable Long id) {
            service.deleteEmploye(id);
        }
    }

    @RestController
    @RequestMapping("/api/conges")
    @RequiredArgsConstructor
    public static class CongeController {
        private final RhService service;

        @GetMapping
        @PreAuthorize(Perms.RH_LECTURE)
        public List<CongeDto> list() {
            return service.conges();
        }

        @PostMapping
        @PreAuthorize(Perms.RH)
        public CongeDto create(@Valid @RequestBody CongeRequest req) {
            return service.saveConge(null, req);
        }

        @PutMapping("/{id}")
        @PreAuthorize(Perms.RH)
        public CongeDto update(@PathVariable Long id, @Valid @RequestBody CongeRequest req) {
            return service.saveConge(id, req);
        }

        @PostMapping("/{id}/decision")
        @PreAuthorize(Perms.VALIDATION)
        public CongeDto decision(@PathVariable Long id, @Valid @RequestBody DecisionRequest req) {
            return service.decider(id, req);
        }

        @PostMapping("/{id}/annuler-decision")
        @PreAuthorize(Perms.VALIDATION)
        public CongeDto annulerDecision(@PathVariable Long id) {
            return service.annulerDecision(id);
        }

        @DeleteMapping("/{id}")
        @PreAuthorize(Perms.RH)
        public void delete(@PathVariable Long id) {
            service.deleteConge(id);
        }
    }

    @RestController
    @RequestMapping("/api/avances")
    @RequiredArgsConstructor
    public static class AvanceController {
        private final RhService service;

        @GetMapping
        @PreAuthorize(Perms.PAIE_LECTURE)
        public List<AvanceDto> list() {
            return service.avances();
        }

        @PostMapping
        @PreAuthorize(Perms.TRESORERIE)
        public AvanceDto create(@Valid @RequestBody AvanceRequest req) {
            return service.saveAvance(null, req);
        }

        @PutMapping("/{id}")
        @PreAuthorize(Perms.TRESORERIE)
        public AvanceDto update(@PathVariable Long id, @Valid @RequestBody AvanceRequest req) {
            return service.saveAvance(id, req);
        }

        @DeleteMapping("/{id}")
        @PreAuthorize(Perms.TRESORERIE)
        public void delete(@PathVariable Long id) {
            service.deleteAvance(id);
        }
    }

    @RestController
    @RequestMapping("/api/paie")
    @RequiredArgsConstructor
    @Validated
    public static class PaieController {
        private final RhService service;

        @GetMapping
        @PreAuthorize(Perms.PAIE_LECTURE)
        public List<BulletinDto> list(@RequestParam @Pattern(regexp = RhDtos.MOIS_REGEX) String mois) {
            return service.bulletins(mois);
        }

        @GetMapping("/{id}")
        @PreAuthorize(Perms.PAIE_LECTURE)
        public BulletinDto get(@PathVariable Long id) {
            return service.bulletin(id);
        }

        @PostMapping("/generer")
        @PreAuthorize(Perms.RH)
        public List<BulletinDto> generer(@RequestParam @Pattern(regexp = RhDtos.MOIS_REGEX) String mois) {
            return service.generer(mois);
        }

        @PostMapping("/valider-mois")
        @PreAuthorize(Perms.RH)
        public List<BulletinDto> validerMois(@RequestParam @Pattern(regexp = RhDtos.MOIS_REGEX) String mois) {
            return service.validerMois(mois);
        }

        @PutMapping("/{id}")
        @PreAuthorize(Perms.RH)
        public BulletinDto modifier(@PathVariable Long id, @Valid @RequestBody BulletinUpdate req) {
            return service.modifier(id, req);
        }

        @PostMapping("/{id}/valider")
        @PreAuthorize(Perms.RH)
        public BulletinDto valider(@PathVariable Long id) {
            return service.valider(id);
        }

        @PostMapping("/{id}/payer")
        @PreAuthorize(Perms.TRESORERIE)
        public BulletinDto payer(@PathVariable Long id, @Valid @RequestBody PaiementRequest req) {
            return service.payer(id, req);
        }

        @PostMapping("/{id}/annuler")
        @PreAuthorize(Perms.RH)
        public BulletinDto annuler(@PathVariable Long id) {
            return service.annuler(id);
        }

        @DeleteMapping("/{id}")
        @PreAuthorize(Perms.RH)
        public void supprimer(@PathVariable Long id) {
            service.supprimer(id);
        }
    }
}
