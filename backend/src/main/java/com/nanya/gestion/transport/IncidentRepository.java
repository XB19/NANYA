package com.nanya.gestion.transport;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface IncidentRepository extends JpaRepository<Incident, Long> {

    @Query("select i from Incident i join fetch i.camion left join fetch i.voyage "
            + "where i.dateIncident between :debut and :fin order by i.dateIncident desc")
    List<Incident> search(@Param("debut") LocalDate debut, @Param("fin") LocalDate fin);

    boolean existsByVoyageId(Long voyageId);
}
