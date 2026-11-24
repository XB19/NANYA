package com.nanya.gestion.referentiel;

import com.nanya.gestion.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Entity
public class Camion extends BaseEntity {

    @NotBlank(message = "La plaque de la tête est obligatoire")
    @Column(nullable = false, unique = true, length = 30)
    private String plaqueTete;

    @Column(length = 30)
    private String plaqueRemorque;

    @Column(length = 60)
    private String marque;

    @Column(length = 60)
    private String modele;

    @PositiveOrZero
    private BigDecimal capaciteTonnes;

    @Column(length = 120)
    private String chauffeurAttitre;

    private boolean actif = true;

    @Column(length = 500)
    private String observations;
}
