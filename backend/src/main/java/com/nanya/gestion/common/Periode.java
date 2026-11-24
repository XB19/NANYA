package com.nanya.gestion.common;

import java.time.LocalDate;
import java.time.YearMonth;

/** Intervalle de dates inclusif, construit à partir d'un mois "AAAA-MM" ou de bornes explicites. */
public record Periode(LocalDate debut, LocalDate fin) {

    public static Periode of(String mois, LocalDate debut, LocalDate fin) {
        if (debut != null && fin != null) {
            return new Periode(debut, fin);
        }
        YearMonth ym = (mois == null || mois.isBlank()) ? YearMonth.now() : YearMonth.parse(mois);
        return new Periode(ym.atDay(1), ym.atEndOfMonth());
    }

    public static Periode ofMonth(YearMonth ym) {
        return new Periode(ym.atDay(1), ym.atEndOfMonth());
    }
}
