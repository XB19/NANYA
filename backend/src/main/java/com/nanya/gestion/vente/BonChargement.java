package com.nanya.gestion.vente;

import com.nanya.gestion.common.BaseEntity;
import com.nanya.gestion.referentiel.Camion;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@Entity
public class BonChargement extends BaseEntity {

    @Column(nullable = false)
    private LocalDate dateChargement;

    @Column(nullable = false, unique = true, length = 60)
    private String numero;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private BonCommande commande;

    /** Camion de la flotte (facultatif : un camion externe peut être saisi par ses plaques). */
    @ManyToOne(fetch = FetchType.LAZY)
    private Camion camion;

    @Column(nullable = false, length = 30)
    private String plaqueTete;

    @Column(length = 30)
    private String plaqueRemorque;

    @Column(length = 150)
    private String lieuChargement;

    @Column(length = 150)
    private String destination;

    @Column(length = 120)
    private String chauffeurNom;

    @Column(precision = 18, scale = 2)
    private BigDecimal prixTransportTonne = BigDecimal.ZERO;
}
