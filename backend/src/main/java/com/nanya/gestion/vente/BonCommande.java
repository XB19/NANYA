package com.nanya.gestion.vente;

import com.nanya.gestion.common.BaseEntity;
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
public class BonCommande extends BaseEntity {

    @Column(nullable = false)
    private LocalDate dateCommande;

    @Column(nullable = false, unique = true, length = 60)
    private String numero;

    @ManyToOne(fetch = FetchType.LAZY)
    private Versement versement;

    @Column(length = 120)
    private String produit;

    @Column(nullable = false, precision = 14, scale = 3)
    private BigDecimal quantite;

    @Column(nullable = false, precision = 18, scale = 2)
    private BigDecimal montant;

    @Column(length = 500)
    private String observations;
}
