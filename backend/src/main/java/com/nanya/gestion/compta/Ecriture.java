package com.nanya.gestion.compta;

import com.nanya.gestion.common.BaseEntity;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Index;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Entity
@Table(indexes = {@Index(columnList = "dateEcriture"), @Index(columnList = "source,sourceId")})
public class Ecriture extends BaseEntity {

    @Column(nullable = false)
    private LocalDate dateEcriture;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private JournalCode journal;

    @Column(length = 60)
    private String numeroPiece;

    @Column(nullable = false, length = 250)
    private String libelle;

    /** Origine : MANUEL ou module ayant généré l'écriture (TRESORERIE, PAIE, ...). */
    @Column(nullable = false, length = 30)
    private String source = "MANUEL";

    private Long sourceId;

    @OneToMany(mappedBy = "ecriture", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id")
    private List<LigneEcriture> lignes = new ArrayList<>();

    public void addLigne(LigneEcriture l) {
        l.setEcriture(this);
        lignes.add(l);
    }
}
