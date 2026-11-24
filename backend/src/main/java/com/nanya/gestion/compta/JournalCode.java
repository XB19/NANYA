package com.nanya.gestion.compta;

public enum JournalCode {
    ACHATS("Journal des achats"),
    VENTES("Journal des ventes"),
    CAISSE("Journal de caisse"),
    BANQUE("Journal de banque"),
    PAIE("Journal de paie"),
    OD("Opérations diverses");

    private final String libelle;

    JournalCode(String libelle) {
        this.libelle = libelle;
    }

    public String getLibelle() {
        return libelle;
    }
}
