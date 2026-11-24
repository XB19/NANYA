package com.nanya.gestion.rh;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EmployeRepository extends JpaRepository<Employe, Long> {

    List<Employe> findByStatutOrderByNomAscPrenomAsc(Employe.Statut statut);

    long countByStatut(Employe.Statut statut);

    boolean existsByMatricule(String matricule);
}
