package com.nanya.gestion.parametre;

import com.nanya.gestion.common.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;

@Service
@RequiredArgsConstructor
public class ParametreService {

    public static final String NOM_ENTREPRISE = "entreprise.nom";
    public static final String ADRESSE = "entreprise.adresse";
    public static final String TELEPHONE = "entreprise.telephone";
    public static final String EMAIL = "entreprise.email";
    public static final String IFU = "entreprise.ifu";
    public static final String RCCM = "entreprise.rccm";
    public static final String TAUX_CNSS_SALARIE = "paie.taux_cnss_salarie";
    public static final String TAUX_CNSS_PATRONAL = "paie.taux_cnss_patronal";
    public static final String SOLDE_INITIAL_CAISSE = "tresorerie.solde_initial_caisse";
    public static final String SOLDE_INITIAL_BANQUE = "tresorerie.solde_initial_banque";

    public static final Map<String, String> DEFAULTS = new LinkedHashMap<>();

    static {
        DEFAULTS.put(NOM_ENTREPRISE, "NANYA");
        DEFAULTS.put(ADRESSE, "Lomé, Togo");
        DEFAULTS.put(TELEPHONE, "");
        DEFAULTS.put(EMAIL, "");
        DEFAULTS.put(IFU, "");
        DEFAULTS.put(RCCM, "");
        DEFAULTS.put(TAUX_CNSS_SALARIE, "4");
        DEFAULTS.put(TAUX_CNSS_PATRONAL, "17.5");
        DEFAULTS.put(SOLDE_INITIAL_CAISSE, "0");
        DEFAULTS.put(SOLDE_INITIAL_BANQUE, "0");
    }

    private static final Set<String> NUMERIQUES = Set.of(TAUX_CNSS_SALARIE, TAUX_CNSS_PATRONAL,
            SOLDE_INITIAL_CAISSE, SOLDE_INITIAL_BANQUE);

    private final ParametreRepository repo;

    @Transactional
    public void initDefaults() {
        DEFAULTS.forEach((k, v) -> {
            if (!repo.existsById(k)) {
                repo.save(new Parametre(k, v));
            }
        });
    }

    public String get(String cle) {
        return repo.findById(cle).map(Parametre::getValeur).orElse(DEFAULTS.getOrDefault(cle, ""));
    }

    public BigDecimal getDecimal(String cle) {
        try {
            return new BigDecimal(get(cle).trim().replace(',', '.'));
        } catch (Exception e) {
            return BigDecimal.ZERO;
        }
    }

    public Map<String, String> all() {
        Map<String, String> map = new TreeMap<>(DEFAULTS);
        repo.findAll().forEach(p -> map.put(p.getCle(), p.getValeur()));
        return map;
    }

    @Transactional
    public Map<String, String> update(Map<String, String> values) {
        values.forEach((k, v) -> {
            if (DEFAULTS.containsKey(k)) {
                String valeur = v == null ? "" : v.trim();
                valider(k, valeur);
                repo.save(new Parametre(k, valeur));
            }
        });
        return all();
    }

    /** Un taux illisible était jusqu'ici remplacé silencieusement par 0 dans la paie : on le refuse à la saisie. */
    private static void valider(String cle, String valeur) {
        if (!NUMERIQUES.contains(cle)) {
            return;
        }
        BigDecimal d;
        try {
            d = new BigDecimal(valeur.isEmpty() ? "0" : valeur.replace(',', '.').replace(" ", ""));
        } catch (NumberFormatException e) {
            throw ApiException.badRequest("Paramètre " + cle + " : nombre attendu");
        }
        if (cle.startsWith("paie.") && (d.signum() < 0 || d.compareTo(BigDecimal.valueOf(100)) > 0)) {
            throw ApiException.badRequest("Paramètre " + cle + " : taux entre 0 et 100 attendu");
        }
    }
}
