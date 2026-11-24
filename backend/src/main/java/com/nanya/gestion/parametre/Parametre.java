package com.nanya.gestion.parametre;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Entity
@NoArgsConstructor
public class Parametre {

    @Id
    @Column(length = 60)
    private String cle;

    @Column(length = 500)
    private String valeur;

    public Parametre(String cle, String valeur) {
        this.cle = cle;
        this.valeur = valeur;
    }
}
