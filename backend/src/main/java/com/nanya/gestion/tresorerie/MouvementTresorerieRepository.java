package com.nanya.gestion.tresorerie;

import com.nanya.gestion.tresorerie.MouvementTresorerie.CompteTresorerie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface MouvementTresorerieRepository extends JpaRepository<MouvementTresorerie, Long> {

    @Query("select m from MouvementTresorerie m where m.dateMouvement between :debut and :fin "
            + "and (:compte is null or m.compte = :compte) order by m.dateMouvement, m.id")
    List<MouvementTresorerie> search(@Param("debut") LocalDate debut, @Param("fin") LocalDate fin,
                                     @Param("compte") CompteTresorerie compte);

    @Query("select coalesce(sum(case when m.sens = com.nanya.gestion.tresorerie.MouvementTresorerie.Sens.ENTREE "
            + "then m.montant else -m.montant end), 0) from MouvementTresorerie m "
            + "where m.compte = :compte and m.dateMouvement < :avant")
    BigDecimal soldeAvant(@Param("compte") CompteTresorerie compte, @Param("avant") LocalDate avant);

    Optional<MouvementTresorerie> findFirstBySourceAndSourceId(String source, Long sourceId);
}
