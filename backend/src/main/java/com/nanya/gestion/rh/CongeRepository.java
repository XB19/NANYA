package com.nanya.gestion.rh;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface CongeRepository extends JpaRepository<Conge, Long> {

    @Query("select c from Conge c join fetch c.employe order by c.dateDebut desc")
    List<Conge> findAllWithEmploye();

    boolean existsByEmployeId(Long employeId);

    /** Congés non refusés de l'employé qui chevauchent la période. */
    @Query("select c from Conge c where c.employe.id = :employeId "
            + "and c.statut <> com.nanya.gestion.rh.Conge.Statut.REFUSE "
            + "and c.dateDebut <= :fin and c.dateFin >= :debut")
    List<Conge> chevauchements(@Param("employeId") Long employeId, @Param("debut") LocalDate debut,
                               @Param("fin") LocalDate fin);

    /** Congés sans solde / absences approuvés qui chevauchent la période (retenus sur salaire). */
    @Query("select c from Conge c where c.employe.id = :employeId "
            + "and c.statut = com.nanya.gestion.rh.Conge.Statut.APPROUVE "
            + "and c.type in (com.nanya.gestion.rh.Conge.Type.SANS_SOLDE, com.nanya.gestion.rh.Conge.Type.ABSENCE) "
            + "and c.dateDebut <= :fin and c.dateFin >= :debut")
    List<Conge> absencesNonPayees(@Param("employeId") Long employeId, @Param("debut") LocalDate debut,
                                  @Param("fin") LocalDate fin);

    @Query("select count(c) from Conge c where c.statut = com.nanya.gestion.rh.Conge.Statut.EN_ATTENTE")
    long countEnAttente();
}
