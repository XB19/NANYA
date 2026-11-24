package com.nanya.gestion.security;

/** Expressions @PreAuthorize centralisées : qui peut écrire dans quel module. Toute personne connectée peut lire. */
public final class Perms {

    private Perms() {
    }

    public static final String ADMIN = "hasRole('ADMIN')";
    public static final String REFERENTIEL = "hasAnyRole('ADMIN','LOGISTICIEN','COMPTABLE')";
    public static final String TRANSPORT = "hasAnyRole('ADMIN','LOGISTICIEN','COMPTABLE')";
    public static final String VENTE = "hasAnyRole('ADMIN','CAISSIERE','LOGISTICIEN','COMPTABLE')";
    public static final String VERSEMENT = "hasAnyRole('ADMIN','CAISSIERE','COMPTABLE')";
    public static final String TRESORERIE = "hasAnyRole('ADMIN','CAISSIERE','COMPTABLE')";
    public static final String COMPTA = "hasAnyRole('ADMIN','COMPTABLE')";
    public static final String RH = "hasAnyRole('ADMIN','COMPTABLE')";
    public static final String VALIDATION = "hasAnyRole('ADMIN','DAF','GERANT','COMPTABLE')";
}
