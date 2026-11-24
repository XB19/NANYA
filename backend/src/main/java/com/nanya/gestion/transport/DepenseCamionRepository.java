package com.nanya.gestion.transport;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface DepenseCamionRepository extends JpaRepository<DepenseCamion, Long> {

    @Query("select d from DepenseCamion d left join fetch d.camion "
            + "where d.dateDepense between :debut and :fin order by d.dateDepense desc")
    List<DepenseCamion> search(@Param("debut") LocalDate debut, @Param("fin") LocalDate fin);
}
