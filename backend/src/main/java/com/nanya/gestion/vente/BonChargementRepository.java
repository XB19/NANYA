package com.nanya.gestion.vente;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BonChargementRepository extends JpaRepository<BonChargement, Long> {

    @Query("select c from BonChargement c join fetch c.commande left join fetch c.camion "
            + "where c.dateChargement between :debut and :fin order by c.dateChargement desc, c.id desc")
    List<BonChargement> search(@Param("debut") LocalDate debut, @Param("fin") LocalDate fin);

    @Query("select c from BonChargement c join fetch c.commande left join fetch c.camion "
            + "order by c.dateChargement desc, c.id desc")
    List<BonChargement> findAllWithCommande();

    boolean existsByNumero(String numero);

    boolean existsByCommandeId(Long commandeId);
}
