package com.nanya.gestion.transport;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface VoyageRepository extends JpaRepository<Voyage, Long> {

    @Query("select v from Voyage v join fetch v.camion left join fetch v.chauffeur left join fetch v.client "
            + "left join fetch v.intermediaire where v.dateDepart between :debut and :fin "
            + "and (:type is null or v.type = :type) and (:camionId is null or v.camion.id = :camionId) "
            + "order by v.dateDepart desc, v.id desc")
    List<Voyage> search(@Param("debut") LocalDate debut, @Param("fin") LocalDate fin,
                        @Param("type") Voyage.Type type, @Param("camionId") Long camionId);

    long countByReferenceStartingWith(String prefix);

    boolean existsByReference(String reference);
}
