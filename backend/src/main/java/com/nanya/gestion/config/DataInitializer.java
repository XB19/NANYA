package com.nanya.gestion.config;

import com.nanya.gestion.compta.CompteComptable;
import com.nanya.gestion.compta.CompteComptableRepository;
import com.nanya.gestion.parametre.ParametreService;
import com.nanya.gestion.security.AppUser;
import com.nanya.gestion.security.AppUserRepository;
import com.nanya.gestion.security.Role;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Données de base indispensables : compte administrateur, paramètres, plan comptable SYSCOHADA simplifié. */
@Component
@Order(1)
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private static final String[][] PLAN_COMPTABLE = {
            {"101", "Capital social"},
            {"121", "Report à nouveau créditeur"},
            {"131", "Résultat net : bénéfice"},
            {"139", "Résultat net : perte"},
            {"162", "Emprunts auprès des établissements de crédit"},
            {"2451", "Matériel de transport (camions)"},
            {"2452", "Remorques et semi-remorques"},
            {"2841", "Amortissements du matériel de transport"},
            {"311", "Stock de marchandises (ciment)"},
            {"401", "Fournisseurs (usines, garages...)"},
            {"4091", "Fournisseurs, avances et acomptes versés"},
            {"411", "Clients"},
            {"4191", "Clients, avances et acomptes reçus"},
            {"421", "Personnel, avances et acomptes"},
            {"422", "Personnel, rémunérations dues"},
            {"4286", "Personnel, autres retenues"},
            {"431", "Sécurité sociale (CNSS)"},
            {"441", "État, impôt sur les bénéfices"},
            {"443", "État, TVA facturée"},
            {"445", "État, TVA récupérable"},
            {"447", "État, impôts retenus à la source"},
            {"471", "Débiteurs et créditeurs divers"},
            {"521", "Banque"},
            {"571", "Caisse"},
            {"585", "Virements de fonds"},
            {"601", "Achats de marchandises (ciment)"},
            {"6031", "Variation des stocks de marchandises"},
            {"6053", "Carburants et lubrifiants"},
            {"6056", "Pièces de rechange"},
            {"612", "Transports sur ventes"},
            {"618", "Autres frais de transport (péages, DSR, UNATROT...)"},
            {"6241", "Entretien et réparations du matériel roulant (vidange, maintenance)"},
            {"625", "Primes d'assurance"},
            {"631", "Frais bancaires"},
            {"632", "Rémunérations d'intermédiaires et commissions"},
            {"6381", "Frais de douane et formalités"},
            {"641", "Impôts et taxes directs"},
            {"646", "Droits d'enregistrement, timbres, vignettes"},
            {"658", "Charges diverses (incidents de route)"},
            {"661", "Rémunérations directes du personnel"},
            {"664", "Charges sociales (CNSS patronale)"},
            {"681", "Dotations aux amortissements"},
            {"701", "Ventes de marchandises (ciment)"},
            {"706", "Prestations de transport"},
            {"707", "Produits accessoires"},
            {"758", "Produits divers"},
            {"771", "Intérêts et produits financiers"},
    };

    private final AppUserRepository users;
    private final CompteComptableRepository comptes;
    private final ParametreService parametres;
    private final PasswordEncoder encoder;

    @Value("${nanya.admin.username:admin}")
    private String adminUsername;

    @Value("${nanya.admin.password:admin123}")
    private String adminPassword;

    /** En démonstration, les comptes sont partagés : pas de changement de mot de passe imposé. */
    @Value("${nanya.demo-data:false}")
    private boolean demo;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        parametres.initDefaults();

        if (users.count() == 0) {
            AppUser admin = new AppUser();
            admin.setUsername(adminUsername);
            admin.setNomComplet("Administrateur");
            admin.setRole(Role.ADMIN);
            admin.setPasswordHash(encoder.encode(adminPassword));
            admin.setDoitChangerMotDePasse(!demo);
            users.save(admin);
            log.info("Compte administrateur créé : identifiant '{}' (pensez à changer le mot de passe)", adminUsername);
        } else if (!demo) {
            // Installations antérieures : un compte resté sur le mot de passe d'origine doit le changer.
            users.findByUsernameIgnoreCase(adminUsername)
                    .filter(u -> !u.isDoitChangerMotDePasse() && encoder.matches(adminPassword, u.getPasswordHash()))
                    .ifPresent(u -> {
                        u.setDoitChangerMotDePasse(true);
                        log.warn("Le compte '{}' utilise encore le mot de passe initial : changement imposé", adminUsername);
                    });
        }

        int ajoutes = 0;
        for (String[] c : PLAN_COMPTABLE) {
            if (!comptes.existsByNumero(c[0])) {
                comptes.save(new CompteComptable(c[0], c[1]));
                ajoutes++;
            }
        }
        if (ajoutes > 0) {
            log.info("{} comptes du plan comptable initialisés", ajoutes);
        }
    }
}
