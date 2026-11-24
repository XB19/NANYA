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
public class Client extends BaseEntity {

    @NotBlank(message = "Le nom est obligatoire")
    @Column(nullable = false, length = 150)
    private String nom;

    @Column(length = 40)
    private String telephone;

    @Column(length = 80)
    private String region;

    @Column(length = 250)
    private String adresse;

    @Column(length = 40)
    private String ifu;

    private boolean actif = true;
}
