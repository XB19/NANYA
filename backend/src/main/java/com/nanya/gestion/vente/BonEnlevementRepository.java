package com.nanya.gestion.vente;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface BonEnlevementRepository extends JpaRepository<BonEnlevement, Long> {

    @Query("select e from BonEnlevement e join fetch e.chargement ch join fetch ch.commande join fetch e.client "
            + "where e.dateEnlevement between :debut and :fin order by e.dateEnlevement desc, e.id desc")
    List<BonEnlevement> search(@Param("debut") LocalDate debut, @Param("fin") LocalDate fin);

    @Query("select coalesce(sum(e.quantite), 0) from BonEnlevement e where e.chargement.commande.id = :commandeId")
    BigDecimal quantiteEnleveeParCommande(@Param("commandeId") Long commandeId);

    @Query("select coalesce(sum(e.quantite), 0) from BonEnlevement e where e.chargement.id = :chargementId")
    BigDecimal quantiteParChargement(@Param("chargementId") Long chargementId);

    boolean existsByNumero(String numero);

    boolean existsByChargementId(Long chargementId);

    List<BonEnlevement> findByChargementId(Long chargementId);
}
