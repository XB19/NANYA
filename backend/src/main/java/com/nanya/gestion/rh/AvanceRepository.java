package com.nanya.gestion.rh;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface AvanceRepository extends JpaRepository<AvanceSalaire, Long> {

    @Query("select a from AvanceSalaire a join fetch a.employe order by a.dateAvance desc")
    List<AvanceSalaire> findAllWithEmploye();

    boolean existsByEmployeId(Long employeId);

    @Query("select coalesce(sum(a.montant), 0) from AvanceSalaire a "
            + "where a.employe.id = :employeId and a.moisRetenue = :mois")
    BigDecimal totalPourMois(@Param("employeId") Long employeId, @Param("mois") String mois);
}
