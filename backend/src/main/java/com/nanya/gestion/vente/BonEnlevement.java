package com.nanya.gestion.vente;

import com.nanya.gestion.common.BaseEntity;
import com.nanya.gestion.referentiel.Client;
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
public class BonEnlevement extends BaseEntity {

    @Column(nullable = false)
    private LocalDate dateEnlevement;

    @Column(nullable = false, unique = true, length = 60)
    private String numero;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private BonChargement chargement;

    /** Quantité à enlever (tonnes) */
    @Column(nullable = false, precision = 14, scale = 3)
    private BigDecimal quantite;

    /** Client déchargé à la destination */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Client client;

    @Column(length = 80)
    private String region;

    @Column(length = 40)
    private String typeSac;

    /** Prix livré à la tonne */
    @Column(nullable = false, precision = 18, scale = 2)
    private BigDecimal prixLivre;

    @Column(nullable = false, precision = 18, scale = 2)
    private BigDecimal montant;

    @Column(precision = 18, scale = 2)
    private BigDecimal montantTransport = BigDecimal.ZERO;
}
