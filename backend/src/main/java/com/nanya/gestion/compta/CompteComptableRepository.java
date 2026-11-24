package com.nanya.gestion.compta;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CompteComptableRepository extends JpaRepository<CompteComptable, Long> {

    Optional<CompteComptable> findByNumero(String numero);

    boolean existsByNumero(String numero);
}
