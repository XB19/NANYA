package com.nanya.gestion.referentiel;

import com.nanya.gestion.common.ApiException;
import com.nanya.gestion.common.CrudController;
import com.nanya.gestion.security.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

public final class ReferentielControllers {

    private ReferentielControllers() {
    }

    private static final Role[] WRITERS = {Role.LOGISTICIEN, Role.COMPTABLE, Role.CAISSIERE};

    @RestController
    @RequestMapping("/api/camions")
    @RequiredArgsConstructor
    public static class CamionController extends CrudController<Camion> {
        private final CamionRepository repo;

        @Override
        protected JpaRepository<Camion, Long> repo() {
            return repo;
        }

        @Override
        protected String label() {
            return "Camion";
        }

        @Override
        protected Role[] writers() {
            return new Role[]{Role.LOGISTICIEN, Role.COMPTABLE};
        }

        @Override
        protected Sort sort() {
            return Sort.by("plaqueTete");
        }

        @Override
        protected void beforeSave(Camion c, boolean creation) {
            c.setPlaqueTete(c.getPlaqueTete().trim().toUpperCase());
            if (c.getPlaqueRemorque() != null) {
                c.setPlaqueRemorque(c.getPlaqueRemorque().trim().toUpperCase());
            }
            boolean doublon = repo.findAll().stream()
                    .anyMatch(o -> o.getPlaqueTete().equalsIgnoreCase(c.getPlaqueTete()) && !o.getId().equals(c.getId()));
            if (doublon) {
                throw ApiException.conflict("Un camion avec cette plaque existe déjà");
            }
        }
    }

    @RestController
    @RequestMapping("/api/clients")
    @RequiredArgsConstructor
    public static class ClientController extends CrudController<Client> {
        private final ClientRepository repo;

        @Override
        protected JpaRepository<Client, Long> repo() {
            return repo;
        }

        @Override
        protected String label() {
            return "Client";
        }

        @Override
        protected Role[] writers() {
            return WRITERS;
        }

        @Override
        protected Sort sort() {
            return Sort.by("nom");
        }
    }

    @RestController
    @RequestMapping("/api/intermediaires")
    @RequiredArgsConstructor
    public static class IntermediaireController extends CrudController<Intermediaire> {
        private final IntermediaireRepository repo;

        @Override
        protected JpaRepository<Intermediaire, Long> repo() {
            return repo;
        }

        @Override
        protected String label() {
            return "Intermédiaire";
        }

        @Override
        protected Role[] writers() {
            return WRITERS;
        }

        @Override
        protected Sort sort() {
            return Sort.by("nom");
        }
    }
}
