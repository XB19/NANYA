package com.nanya.gestion.rh;

import com.nanya.gestion.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@Entity
public class Conge extends BaseEntity {

    public enum Type { ANNUEL, MALADIE, MATERNITE, PATERNITE, EXCEPTIONNEL, SANS_SOLDE, ABSENCE }

    public enum Statut { EN_ATTENTE, APPROUVE, REFUSE }

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Employe employe;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Type type;

    @Column(nullable = false)
    private LocalDate dateDebut;

    @Column(nullable = false)
    private LocalDate dateFin;

    private int nombreJours;

    @Column(length = 500)
    private String motif;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Statut statut = Statut.EN_ATTENTE;

    @Column(length = 60)
    private String decisionPar;

    @Column(length = 300)
    private String commentaireDecision;
}
