package com.nanya.gestion.rh;

import com.nanya.gestion.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@Entity
public class Employe extends BaseEntity {

    public enum TypeContrat { CDI, CDD, JOURNALIER, STAGE, PRESTATAIRE }

    public enum Statut { ACTIF, SUSPENDU, SORTI }

    public enum Departement { DIRECTION, ADMINISTRATION, COMPTABILITE, LOGISTIQUE, TRANSPORT, COMMERCIAL, MAINTENANCE }

    /** Généré automatiquement (EMP-0001) si laissé vide. */
    @Column(unique = true, length = 20)
    private String matricule;

    @NotBlank(message = "Le nom est obligatoire")
    @Column(nullable = false, length = 80)
    private String nom;

    @NotBlank(message = "Le prénom est obligatoire")
    @Column(nullable = false, length = 120)
    private String prenom;

    @Column(length = 1)
    private String sexe;

    private LocalDate dateNaissance;

    @Column(length = 40)
    private String telephone;

    @Column(length = 250)
    private String adresse;

    @Column(length = 30)
    private String numeroPiece;

    @NotBlank(message = "Le poste est obligatoire")
    @Column(nullable = false, length = 100)
    private String poste;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Departement departement;

    @NotNull(message = "Le type de contrat est obligatoire")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TypeContrat typeContrat;

    @NotNull(message = "La date d'embauche est obligatoire")
    private LocalDate dateEmbauche;

    private LocalDate dateFinContrat;

    @NotNull(message = "Le salaire de base est obligatoire")
    @PositiveOrZero
    @Column(nullable = false, precision = 18, scale = 2)
    private BigDecimal salaireBase;

    /** Primes fixes mensuelles (transport, logement...) reprises sur chaque bulletin. */
    @PositiveOrZero
    @Column(precision = 18, scale = 2)
    private BigDecimal primesFixes = BigDecimal.ZERO;

    @Column(length = 30)
    private String numeroCnss;

    @Column(length = 30)
    private String numeroPermis;

    private boolean chauffeur;

    @Column(length = 20)
    private String situationFamiliale;

    private Integer nombreEnfants;

    @Column(length = 80)
    private String banque;

    @Column(length = 50)
    private String numeroCompte;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Statut statut = Statut.ACTIF;

    @Column(length = 500)
    private String observations;

    public String getNomComplet() {
        return (nom == null ? "" : nom.toUpperCase()) + " " + (prenom == null ? "" : prenom);
    }
}
