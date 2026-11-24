package com.nanya.gestion.compta;

import com.nanya.gestion.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Entity
@NoArgsConstructor
public class CompteComptable extends BaseEntity {

    @NotBlank(message = "Le numéro est obligatoire")
    @Pattern(regexp = "^[1-9][0-9]{1,9}$", message = "Numéro de compte invalide (chiffres uniquement)")
    @Column(nullable = false, unique = true, length = 12)
    private String numero;

    @NotBlank(message = "Le libellé est obligatoire")
    @Column(nullable = false, length = 150)
    private String libelle;

    private boolean actif = true;

    public CompteComptable(String numero, String libelle) {
        this.numero = numero;
        this.libelle = libelle;
    }

    public int getClasse() {
        return numero == null || numero.isEmpty() ? 0 : numero.charAt(0) - '0';
    }
}
