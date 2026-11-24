package com.nanya.gestion.referentiel;

import com.nanya.gestion.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class Intermediaire extends BaseEntity {

    @NotBlank(message = "Le nom est obligatoire")
    @Column(nullable = false, length = 150)
    private String nom;

    @Column(length = 40)
    private String telephone;

    @Column(length = 250)
    private String observations;

    private boolean actif = true;
}
