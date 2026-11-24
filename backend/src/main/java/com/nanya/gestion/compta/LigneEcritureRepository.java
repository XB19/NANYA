package com.nanya.gestion.compta;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface LigneEcritureRepository extends JpaRepository<LigneEcriture, Long> {

    @Query("select l from LigneEcriture l join fetch l.ecriture e "
            + "where l.compte like concat(:compte, '%') and e.dateEcriture between :debut and :fin "
            + "order by e.dateEcriture, e.id, l.id")
    List<LigneEcriture> grandLivre(@Param("compte") String compte, @Param("debut") LocalDate debut,
                                   @Param("fin") LocalDate fin);

    @Query("select coalesce(sum(l.debit),0) - coalesce(sum(l.credit),0) from LigneEcriture l join l.ecriture e "
            + "where l.compte like concat(:compte, '%') and e.dateEcriture < :avant")
    BigDecimal soldeAvant(@Param("compte") String compte, @Param("avant") LocalDate avant);

    /** [compte, totalDebit, totalCredit] sur la période */
    @Query("select l.compte, sum(l.debit), sum(l.credit) from LigneEcriture l join l.ecriture e "
            + "where e.dateEcriture between :debut and :fin group by l.compte order by l.compte")
    List<Object[]> mouvements(@Param("debut") LocalDate debut, @Param("fin") LocalDate fin);

    /** [compte, solde] avant la date */
    @Query("select l.compte, sum(l.debit) - sum(l.credit) from LigneEcriture l join l.ecriture e "
            + "where e.dateEcriture < :avant group by l.compte")
    List<Object[]> soldesAvant(@Param("avant") LocalDate avant);
}
