package com.nanya.gestion.compta;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class EcritureDtos {

    private EcritureDtos() {
    }

    public record LigneRequest(@NotBlank(message = "Compte obligatoire") String compte, String libelle,
                               @PositiveOrZero BigDecimal debit, @PositiveOrZero BigDecimal credit) {
    }

    public record EcritureRequest(@NotNull(message = "Date obligatoire") LocalDate dateEcriture,
                                  @NotNull(message = "Journal obligatoire") JournalCode journal,
                                  String numeroPiece,
                                  @NotBlank(message = "Libellé obligatoire") String libelle,
                                  @NotEmpty(message = "Au moins deux lignes") List<@Valid LigneRequest> lignes) {
    }

    public record LigneDto(Long id, String compte, String compteLibelle, String libelle, BigDecimal debit,
                           BigDecimal credit) {
    }

    public record EcritureDto(Long id, LocalDate dateEcriture, JournalCode journal, String numeroPiece,
                              String libelle, String source, Long sourceId, BigDecimal totalDebit,
                              BigDecimal totalCredit, List<LigneDto> lignes, String createdBy, Instant createdAt) {
    }

    public record GrandLivreLigne(LocalDate date, JournalCode journal, String piece, String libelle, String compte,
                                  BigDecimal debit, BigDecimal credit, BigDecimal solde) {
    }

    public record GrandLivre(String compte, String compteLibelle, BigDecimal soldeInitial,
                             List<GrandLivreLigne> lignes, BigDecimal totalDebit, BigDecimal totalCredit,
                             BigDecimal soldeFinal) {
    }

    public record BalanceLigne(String compte, String libelle, int classe, BigDecimal soldeInitialDebit,
                               BigDecimal soldeInitialCredit, BigDecimal mouvementDebit, BigDecimal mouvementCredit,
                               BigDecimal soldeFinalDebit, BigDecimal soldeFinalCredit) {
    }

    public record Resultat(BigDecimal produits, BigDecimal charges, BigDecimal resultat,
                           List<BalanceLigne> detailProduits, List<BalanceLigne> detailCharges) {
    }
}
