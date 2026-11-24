package com.nanya.gestion.vente;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface VersementRepository extends JpaRepository<Versement, Long> {

    @Query("select v from Versement v where v.dateVersement between :debut and :fin order by v.dateVersement desc, v.id desc")
    List<Versement> search(@Param("debut") LocalDate debut, @Param("fin") LocalDate fin);

    @Query("select coalesce(sum(v.montant), 0) from Versement v where v.dateVersement between :debut and :fin")
    BigDecimal total(@Param("debut") LocalDate debut, @Param("fin") LocalDate fin);

    boolean existsByReferenceAndIdNot(String reference, Long id);

    boolean existsByReference(String reference);
}
