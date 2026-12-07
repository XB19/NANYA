package com.nanya.gestion.rh;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/** Contrats d'API du dossier employé : l'entité JPA n'est plus exposée ni liée directement aux requêtes. */
public final class EmployeDtos {

    private EmployeDtos() {
    }

    public record EmployeRequest(
            @Size(max = 20) String matricule,
            @NotBlank(message = "Le nom est obligatoire") @Size(max = 80) String nom,
            @NotBlank(message = "Le prénom est obligatoire") @Size(max = 120) String prenom,
            @Pattern(regexp = "^[MF]?$", message = "Sexe : M ou F") String sexe,
            LocalDate dateNaissance,
            @Size(max = 40) String telephone,
            @Size(max = 250) String adresse,
            @Size(max = 30) String numeroPiece,
            @NotBlank(message = "Le poste est obligatoire") @Size(max = 100) String poste,
            Employe.Departement departement,
            @NotNull(message = "Le type de contrat est obligatoire") Employe.TypeContrat typeContrat,
            @NotNull(message = "La date d'embauche est obligatoire") LocalDate dateEmbauche,
            LocalDate dateFinContrat,
            @NotNull(message = "Le salaire de base est obligatoire") @PositiveOrZero BigDecimal salaireBase,
            @PositiveOrZero BigDecimal primesFixes,
            @Size(max = 30) String numeroCnss,
            @Size(max = 30) String numeroPermis,
            boolean chauffeur,
            @Size(max = 20) String situationFamiliale,
            @PositiveOrZero Integer nombreEnfants,
            @Size(max = 80) String banque,
            @Size(max = 50) String numeroCompte,
            Employe.Statut statut,
            @Size(max = 500) String observations) {
    }

    public record EmployeDto(Long id, String matricule, String nom, String prenom, String nomComplet, String sexe,
                             LocalDate dateNaissance, String telephone, String adresse, String numeroPiece,
                             String poste, Employe.Departement departement, Employe.TypeContrat typeContrat,
                             LocalDate dateEmbauche, LocalDate dateFinContrat,
                             BigDecimal salaireBase, BigDecimal primesFixes, String numeroCnss,
                             String numeroPermis, boolean chauffeur, String situationFamiliale,
                             Integer nombreEnfants, String banque, String numeroCompte, Employe.Statut statut, String observations,
                             Instant createdAt, String createdBy) {
        static EmployeDto from(Employe e) {
            return new EmployeDto(e.getId(), e.getMatricule(), e.getNom(), e.getPrenom(), e.getNomComplet(),
                    e.getSexe(), e.getDateNaissance(), e.getTelephone(), e.getAdresse(), e.getNumeroPiece(),
                    e.getPoste(), e.getDepartement(), e.getTypeContrat(), e.getDateEmbauche(),
                    e.getDateFinContrat(), e.getSalaireBase(),
                    e.getPrimesFixes(), e.getNumeroCnss(), e.getNumeroPermis(), e.isChauffeur(),
                    e.getSituationFamiliale(), e.getNombreEnfants(), e.getBanque(), e.getNumeroCompte(), e.getStatut(), e.getObservations(),
                    e.getCreatedAt(), e.getCreatedBy());
        }
    }

    /** Annuaire minimal, lisible par tous : listes déroulantes (chauffeurs, avances...) sans données salariales. */
    public record EmployeResume(Long id, String matricule, String nomComplet, String poste, boolean chauffeur,
                                String numeroPermis, Employe.Statut statut) {
        static EmployeResume from(Employe e) {
            return new EmployeResume(e.getId(), e.getMatricule(), e.getNomComplet(), e.getPoste(), e.isChauffeur(),
                    e.getNumeroPermis(), e.getStatut());
        }
    }
}
