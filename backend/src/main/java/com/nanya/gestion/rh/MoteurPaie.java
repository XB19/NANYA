package com.nanya.gestion.rh;

import com.nanya.gestion.common.Money;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Calcul d'un bulletin, extrait du service pour pouvoir être testé sans base de données.
 * Règles inchangées : base proratisée sur 30 jours, CNSS selon les taux paramétrés,
 * impôt sur salaire saisi par le comptable.
 */
public final class MoteurPaie {

    private static final BigDecimal CENT = BigDecimal.valueOf(100);
    private static final BigDecimal TRENTE = BigDecimal.valueOf(30);

    private MoteurPaie() {
    }

    /**
     * @param joursAbsence jours non payés du mois (bornés à 0..30)
     * @param avances      total des avances à retenir ce mois
     */
    public static void calculer(BulletinPaie b, Employe e, BigDecimal tauxCnssSalarie, BigDecimal tauxCnssPatronal,
                                int joursAbsence, BigDecimal avances) {
        int jours = Math.max(0, Math.min(30, joursAbsence));
        b.setJoursAbsence(jours);

        BigDecimal base = Money.nz(e.getSalaireBase());
        BigDecimal retenueAbsence = base.multiply(BigDecimal.valueOf(jours)).divide(TRENTE, 0, RoundingMode.HALF_UP);
        BigDecimal baseProratisee = base.subtract(retenueAbsence);
        b.setSalaireBase(baseProratisee);

        BigDecimal brut = baseProratisee.add(Money.nz(b.getPrimes())).add(Money.nz(b.getHeuresSupplementaires()))
                .add(Money.nz(b.getIndemnites()));
        b.setSalaireBrut(brut);

        b.setCnssSalarie(pct(brut, tauxCnssSalarie));
        b.setCnssPatronale(pct(brut, tauxCnssPatronal));
        b.setAvances(Money.nz(avances));

        BigDecimal retenues = b.getCnssSalarie().add(Money.nz(b.getImpotSurSalaire())).add(b.getAvances())
                .add(Money.nz(b.getAutresRetenues()));
        b.setTotalRetenues(retenues);
        b.setNetAPayer(brut.subtract(retenues));
    }

    private static BigDecimal pct(BigDecimal montant, BigDecimal taux) {
        if (taux == null || taux.signum() == 0) {
            return BigDecimal.ZERO;
        }
        return montant.multiply(taux).divide(CENT, 0, RoundingMode.HALF_UP);
    }
}
