package com.nanya.gestion.rh;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface BulletinRepository extends JpaRepository<BulletinPaie, Long> {

    @Query("select b from BulletinPaie b join fetch b.employe e where b.mois = :mois order by e.nom, e.prenom")
    List<BulletinPaie> findByMois(@Param("mois") String mois);

    Optional<BulletinPaie> findByEmployeIdAndMois(Long employeId, String mois);

    boolean existsByEmployeId(Long employeId);

    @Query("select count(b) > 0 from BulletinPaie b where b.employe.id = :employeId and b.mois = :mois "
            + "and b.statut <> com.nanya.gestion.rh.BulletinPaie.Statut.BROUILLON")
    boolean estCloture(@Param("employeId") Long employeId, @Param("mois") String mois);

    @Query("select coalesce(sum(b.salaireBrut + b.cnssPatronale), 0) from BulletinPaie b where b.mois = :mois")
    BigDecimal masseSalariale(@Param("mois") String mois);
}
