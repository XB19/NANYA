package com.nanya.gestion.security;

/**
 * Expressions @PreAuthorize centralisées.
 * <p>
 * Écriture : qui peut saisir dans quel module.<br>
 * Lecture : les données opérationnelles (voyages, ventes, référentiels) restent lisibles par toute personne
 * connectée ; les données personnelles et salariales sont réservées aux rôles qui en ont besoin.
 */
public final class Perms {

    private Perms() {
    }

    // ------------------------------------------------------------------ écriture
    public static final String ADMIN = "hasRole('ADMIN')";
    public static final String REFERENTIEL = "hasAnyRole('ADMIN','LOGISTICIEN','COMPTABLE')";
    public static final String TRANSPORT = "hasAnyRole('ADMIN','LOGISTICIEN','COMPTABLE')";
    public static final String VENTE = "hasAnyRole('ADMIN','CAISSIERE','LOGISTICIEN','COMPTABLE')";
    public static final String VERSEMENT = "hasAnyRole('ADMIN','CAISSIERE','COMPTABLE')";
    public static final String TRESORERIE = "hasAnyRole('ADMIN','CAISSIERE','COMPTABLE')";
    public static final String COMPTA = "hasAnyRole('ADMIN','COMPTABLE')";
    public static final String RH = "hasAnyRole('ADMIN','COMPTABLE')";
    public static final String VALIDATION = "hasAnyRole('ADMIN','DAF','GERANT','COMPTABLE')";

    // ------------------------------------------------------------------ lecture des données sensibles
    /** Dossiers du personnel, congés : RH + supervision. */
    public static final String RH_LECTURE = "hasAnyRole('ADMIN','COMPTABLE','DAF','GERANT','RESP_OPERATION')";
    /** Bulletins et avances : RH + supervision + caissière (elle verse les salaires et les avances). */
    public static final String PAIE_LECTURE = "hasAnyRole('ADMIN','COMPTABLE','DAF','GERANT','RESP_OPERATION','CAISSIERE')";
    /** Détail des écritures (contient les salaires nominatifs) : comptabilité + supervision. */
    public static final String COMPTA_LECTURE = "hasAnyRole('ADMIN','COMPTABLE','DAF','GERANT','RESP_OPERATION')";
    /** Journaux de caisse et de banque : trésorerie + supervision. */
    public static final String TRESORERIE_LECTURE = "hasAnyRole('ADMIN','CAISSIERE','COMPTABLE','DAF','GERANT','RESP_OPERATION')";
}
