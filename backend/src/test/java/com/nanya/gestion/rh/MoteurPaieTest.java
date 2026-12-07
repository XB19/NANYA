package com.nanya.gestion.rh;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;

/** Calcul existant du bulletin : base proratisée sur 30 jours, CNSS paramétrée, impôt saisi. */
class MoteurPaieTest {

    private static final BigDecimal SAL = BigDecimal.valueOf(4);
    private static final BigDecimal PAT = new BigDecimal("17.5");

    @Test
    void bulletinSansAbsence() {
        BulletinPaie b = new BulletinPaie();
        b.setPrimes(bd(20_000));
        b.setHeuresSupplementaires(bd(5_000));
        b.setImpotSurSalaire(bd(3_000));
        b.setAutresRetenues(bd(2_000));

        MoteurPaie.calculer(b, employe(300_000), SAL, PAT, 0, bd(15_000));

        assertThat(b.getSalaireBrut()).isEqualByComparingTo("325000");
        assertThat(b.getCnssSalarie()).isEqualByComparingTo("13000");
        assertThat(b.getCnssPatronale()).isEqualByComparingTo("56875");
        assertThat(b.getTotalRetenues()).isEqualByComparingTo("33000");
        assertThat(b.getNetAPayer()).isEqualByComparingTo("292000");
    }

    @Test
    void absencesProratiseesSurTrenteJours() {
        BulletinPaie b = new BulletinPaie();
        MoteurPaie.calculer(b, employe(300_000), SAL, PAT, 3, null);
        assertThat(b.getJoursAbsence()).isEqualTo(3);
        assertThat(b.getSalaireBase()).isEqualByComparingTo("270000");
        assertThat(b.getSalaireBrut()).isEqualByComparingTo("270000");
    }

    @Test
    void absencesBorneesA30Jours() {
        BulletinPaie b = new BulletinPaie();
        MoteurPaie.calculer(b, employe(300_000), SAL, PAT, 45, null);
        assertThat(b.getJoursAbsence()).isEqualTo(30);
        assertThat(b.getSalaireBase()).isEqualByComparingTo("0");
    }

    @Test
    void netNegatifPossibleSiRetenuesExcessives() {
        BulletinPaie b = new BulletinPaie();
        MoteurPaie.calculer(b, employe(100_000), SAL, PAT, 0, bd(200_000));
        assertThat(b.getNetAPayer()).isNegative(); // refusé ensuite à la validation
    }

    private static Employe employe(long salaire) {
        Employe e = new Employe();
        e.setNom("TEST");
        e.setPrenom("Test");
        e.setSalaireBase(bd(salaire));
        return e;
    }

    private static BigDecimal bd(long v) {
        return BigDecimal.valueOf(v);
    }
}
