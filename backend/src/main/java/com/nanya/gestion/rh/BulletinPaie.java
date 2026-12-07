package com.nanya.gestion.rh;

import com.nanya.gestion.common.BaseEntity;
import com.nanya.gestion.tresorerie.MouvementTresorerie.CompteTresorerie;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"employe_id", "mois"}))
public class BulletinPaie extends BaseEntity {

    public enum Statut { BROUILLON, VALIDE, PAYE }

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Employe employe;

    /** AAAA-MM */
    @Column(nullable = false, length = 7)
    private String mois;

    @Column(precision = 18, scale = 2)
    private BigDecimal salaireBase = BigDecimal.ZERO;
    @Column(precision = 18, scale = 2)
    private BigDecimal primes = BigDecimal.ZERO;
    @Column(precision = 18, scale = 2)
    private BigDecimal heuresSupplementaires = BigDecimal.ZERO;
    @Column(precision = 18, scale = 2)
    private BigDecimal indemnites = BigDecimal.ZERO;
    @Column(precision = 18, scale = 2)
    private BigDecimal salaireBrut = BigDecimal.ZERO;

    @Column(precision = 18, scale = 2)
    private BigDecimal cnssSalarie = BigDecimal.ZERO;
    @Column(precision = 18, scale = 2)
    private BigDecimal impotSurSalaire = BigDecimal.ZERO;
    @Column(precision = 18, scale = 2)
    private BigDecimal avances = BigDecimal.ZERO;
    @Column(precision = 18, scale = 2)
    private BigDecimal autresRetenues = BigDecimal.ZERO;
    @Column(precision = 18, scale = 2)
    private BigDecimal totalRetenues = BigDecimal.ZERO;
    @Column(precision = 18, scale = 2)
    private BigDecimal netAPayer = BigDecimal.ZERO;

    @Column(precision = 18, scale = 2)
    private BigDecimal cnssPatronale = BigDecimal.ZERO;

    private int joursAbsence;
    /** Jours d'absence saisis à la main ; null = déduits des congés sans solde / absences approuvés. */
    private Integer joursAbsenceForce;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private Statut statut = Statut.BROUILLON;

    private LocalDate datePaiement;

    @Enumerated(EnumType.STRING)
    @Column(length = 10)
    private CompteTresorerie payeVia;

    @Column(length = 300)
    private String observations;
}
