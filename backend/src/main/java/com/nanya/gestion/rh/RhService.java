package com.nanya.gestion.rh;

import com.nanya.gestion.common.ApiException;
import com.nanya.gestion.common.Money;
import com.nanya.gestion.common.Periode;
import com.nanya.gestion.common.SecurityUtils;
import com.nanya.gestion.compta.ComptaService;
import com.nanya.gestion.compta.EcritureDtos.LigneRequest;
import com.nanya.gestion.compta.JournalCode;
import com.nanya.gestion.parametre.ParametreService;
import com.nanya.gestion.rh.RhDtos.AvanceDto;
import com.nanya.gestion.rh.RhDtos.AvanceRequest;
import com.nanya.gestion.rh.RhDtos.BulletinDto;
import com.nanya.gestion.rh.RhDtos.BulletinUpdate;
import com.nanya.gestion.rh.RhDtos.CongeDto;
import com.nanya.gestion.rh.RhDtos.CongeRequest;
import com.nanya.gestion.rh.RhDtos.DecisionRequest;
import com.nanya.gestion.rh.RhDtos.PaiementRequest;
import com.nanya.gestion.tresorerie.MouvementTresorerie.Sens;
import com.nanya.gestion.tresorerie.TresorerieService;
import com.nanya.gestion.tresorerie.TresorerieService.MouvementRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RhService {

    public static final String SOURCE_AVANCE = "AVANCE";
    public static final String SOURCE_PAIE = "PAIE";
    public static final String SOURCE_PAIEMENT = "PAIEMENT_SALAIRE";

    private final EmployeRepository employeRepo;
    private final CongeRepository congeRepo;
    private final AvanceRepository avanceRepo;
    private final BulletinRepository bulletinRepo;
    private final ParametreService parametres;
    private final ComptaService comptaService;
    private final TresorerieService tresorerieService;

    // ------------------------------------------------------------------ employés

    public String nextMatricule() {
        long n = employeRepo.count() + 1;
        String m;
        do {
            m = String.format("EMP-%04d", n++);
        } while (employeRepo.existsByMatricule(m));
        return m;
    }

    private Employe employe(Long id) {
        return employeRepo.findById(id).orElseThrow(() -> ApiException.notFound("Employé"));
    }

    // ------------------------------------------------------------------ congés

    @Transactional(readOnly = true)
    public List<CongeDto> conges() {
        return congeRepo.findAllWithEmploye().stream().map(CongeDto::from).toList();
    }

    @Transactional
    public CongeDto saveConge(Long id, CongeRequest req) {
        if (req.dateFin().isBefore(req.dateDebut())) {
            throw ApiException.badRequest("La date de fin doit être postérieure à la date de début");
        }
        Conge c = id == null ? new Conge() : congeRepo.findById(id).orElseThrow(() -> ApiException.notFound("Congé"));
        if (c.getStatut() != Conge.Statut.EN_ATTENTE) {
            throw ApiException.badRequest("Un congé déjà traité ne peut plus être modifié");
        }
        c.setEmploye(employe(req.employeId()));
        c.setType(req.type());
        c.setDateDebut(req.dateDebut());
        c.setDateFin(req.dateFin());
        c.setNombreJours((int) ChronoUnit.DAYS.between(req.dateDebut(), req.dateFin()) + 1);
        c.setMotif(req.motif());
        return CongeDto.from(congeRepo.save(c));
    }

    @Transactional
    public CongeDto decider(Long id, DecisionRequest req) {
        Conge c = congeRepo.findById(id).orElseThrow(() -> ApiException.notFound("Congé"));
        if (req.statut() == Conge.Statut.EN_ATTENTE) {
            throw ApiException.badRequest("Décision invalide");
        }
        c.setStatut(req.statut());
        c.setDecisionPar(SecurityUtils.currentUser());
        c.setCommentaireDecision(req.commentaire());
        return CongeDto.from(c);
    }

    @Transactional
    public void deleteConge(Long id) {
        Conge c = congeRepo.findById(id).orElseThrow(() -> ApiException.notFound("Congé"));
        if (c.getStatut() == Conge.Statut.APPROUVE) {
            throw ApiException.badRequest("Un congé approuvé ne peut pas être supprimé");
        }
        congeRepo.delete(c);
    }

    // ------------------------------------------------------------------ avances

    @Transactional(readOnly = true)
    public List<AvanceDto> avances() {
        return avanceRepo.findAllWithEmploye().stream().map(AvanceDto::from).toList();
    }

    @Transactional
    public AvanceDto saveAvance(Long id, AvanceRequest req) {
        AvanceSalaire a = id == null ? new AvanceSalaire()
                : avanceRepo.findById(id).orElseThrow(() -> ApiException.notFound("Avance"));
        if (a.getId() != null && bulletinRepo.estCloture(a.getEmploye().getId(), a.getMoisRetenue())) {
            throw ApiException.badRequest("La paie de " + a.getMoisRetenue() + " est déjà validée pour cet employé");
        }
        Employe e = employe(req.employeId());
        if (bulletinRepo.estCloture(e.getId(), req.moisRetenue())) {
            throw ApiException.badRequest("La paie de " + req.moisRetenue() + " est déjà validée pour cet employé");
        }
        a.setEmploye(e);
        a.setDateAvance(req.dateAvance());
        a.setMontant(req.montant());
        a.setMoisRetenue(req.moisRetenue());
        a.setPayeeVia(req.payeeVia());
        a.setMotif(req.motif());
        a = avanceRepo.save(a);
        tresorerieService.upsertAuto(SOURCE_AVANCE, a.getId(), new MouvementRequest(a.getDateAvance(), a.getPayeeVia(),
                Sens.SORTIE, a.getMontant(), "Avance sur salaire - " + e.getNomComplet(), "421",
                e.getNomComplet(), e.getMatricule()));
        recalculerSiBrouillon(e.getId(), a.getMoisRetenue());
        return AvanceDto.from(a);
    }

    @Transactional
    public void deleteAvance(Long id) {
        AvanceSalaire a = avanceRepo.findById(id).orElseThrow(() -> ApiException.notFound("Avance"));
        if (bulletinRepo.estCloture(a.getEmploye().getId(), a.getMoisRetenue())) {
            throw ApiException.badRequest("La paie de " + a.getMoisRetenue() + " est déjà validée : suppression impossible");
        }
        tresorerieService.deleteAuto(SOURCE_AVANCE, a.getId());
        avanceRepo.delete(a);
        avanceRepo.flush();
        recalculerSiBrouillon(a.getEmploye().getId(), a.getMoisRetenue());
    }

    // ------------------------------------------------------------------ paie

    @Transactional(readOnly = true)
    public List<BulletinDto> bulletins(String mois) {
        return bulletinRepo.findByMois(mois).stream().map(BulletinDto::from).toList();
    }

    @Transactional(readOnly = true)
    public BulletinDto bulletin(Long id) {
        return BulletinDto.from(findBulletin(id));
    }

    /** Crée les bulletins manquants du mois pour les employés actifs et recalcule les brouillons existants. */
    @Transactional
    public List<BulletinDto> generer(String mois) {
        YearMonth ym = YearMonth.parse(mois);
        for (Employe e : employeRepo.findByStatutOrderByNomAscPrenomAsc(Employe.Statut.ACTIF)) {
            if (e.getDateEmbauche() != null && e.getDateEmbauche().isAfter(ym.atEndOfMonth())) {
                continue;
            }
            BulletinPaie b = bulletinRepo.findByEmployeIdAndMois(e.getId(), mois).orElse(null);
            if (b == null) {
                b = new BulletinPaie();
                b.setEmploye(e);
                b.setMois(mois);
                b.setPrimes(Money.nz(e.getPrimesFixes()));
                b.setJoursAbsence(joursAbsence(e.getId(), ym));
            }
            if (b.getStatut() == BulletinPaie.Statut.BROUILLON) {
                calculer(b);
                bulletinRepo.save(b);
            }
        }
        return bulletins(mois);
    }

    @Transactional
    public BulletinDto modifier(Long id, BulletinUpdate req) {
        BulletinPaie b = findBulletin(id);
        exigerStatut(b, BulletinPaie.Statut.BROUILLON);
        if (req.primes() != null) b.setPrimes(req.primes());
        if (req.heuresSupplementaires() != null) b.setHeuresSupplementaires(req.heuresSupplementaires());
        if (req.indemnites() != null) b.setIndemnites(req.indemnites());
        if (req.impotSurSalaire() != null) b.setImpotSurSalaire(req.impotSurSalaire());
        if (req.autresRetenues() != null) b.setAutresRetenues(req.autresRetenues());
        if (req.joursAbsence() != null) b.setJoursAbsence(Math.min(30, req.joursAbsence()));
        b.setObservations(req.observations());
        calculer(b);
        return BulletinDto.from(b);
    }

    @Transactional
    public BulletinDto valider(Long id) {
        BulletinPaie b = findBulletin(id);
        exigerStatut(b, BulletinPaie.Statut.BROUILLON);
        calculer(b);
        if (b.getNetAPayer().signum() < 0) {
            throw ApiException.badRequest("Le net à payer de " + b.getEmploye().getNomComplet() + " est négatif");
        }
        b.setStatut(BulletinPaie.Statut.VALIDE);
        comptabiliser(b);
        return BulletinDto.from(b);
    }

    @Transactional
    public List<BulletinDto> validerMois(String mois) {
        for (BulletinPaie b : bulletinRepo.findByMois(mois)) {
            if (b.getStatut() == BulletinPaie.Statut.BROUILLON) {
                valider(b.getId());
            }
        }
        return bulletins(mois);
    }

    @Transactional
    public BulletinDto payer(Long id, PaiementRequest req) {
        BulletinPaie b = findBulletin(id);
        exigerStatut(b, BulletinPaie.Statut.VALIDE);
        b.setStatut(BulletinPaie.Statut.PAYE);
        b.setDatePaiement(req.datePaiement());
        b.setPayeVia(req.via());
        Employe e = b.getEmploye();
        if (b.getNetAPayer().signum() > 0) {
            tresorerieService.upsertAuto(SOURCE_PAIEMENT, b.getId(), new MouvementRequest(req.datePaiement(), req.via(),
                    Sens.SORTIE, b.getNetAPayer(), "Salaire " + b.getMois() + " - " + e.getNomComplet(), "422",
                    e.getNomComplet(), "PAIE-" + b.getMois()));
        }
        return BulletinDto.from(b);
    }

    @Transactional
    public BulletinDto annuler(Long id) {
        BulletinPaie b = findBulletin(id);
        if (b.getStatut() == BulletinPaie.Statut.PAYE) {
            tresorerieService.deleteAuto(SOURCE_PAIEMENT, b.getId());
            b.setStatut(BulletinPaie.Statut.VALIDE);
            b.setDatePaiement(null);
            b.setPayeVia(null);
        } else if (b.getStatut() == BulletinPaie.Statut.VALIDE) {
            comptaService.deleteAuto(SOURCE_PAIE, b.getId());
            b.setStatut(BulletinPaie.Statut.BROUILLON);
            calculer(b);
        }
        return BulletinDto.from(b);
    }

    @Transactional
    public void supprimer(Long id) {
        BulletinPaie b = findBulletin(id);
        exigerStatut(b, BulletinPaie.Statut.BROUILLON);
        bulletinRepo.delete(b);
    }

    private void recalculerSiBrouillon(Long employeId, String mois) {
        bulletinRepo.findByEmployeIdAndMois(employeId, mois)
                .filter(b -> b.getStatut() == BulletinPaie.Statut.BROUILLON)
                .ifPresent(this::calculer);
    }

    private int joursAbsence(Long employeId, YearMonth ym) {
        Periode p = Periode.ofMonth(ym);
        int jours = 0;
        for (Conge c : congeRepo.absencesNonPayees(employeId, p.debut(), p.fin())) {
            LocalDate d = c.getDateDebut().isBefore(p.debut()) ? p.debut() : c.getDateDebut();
            LocalDate f = c.getDateFin().isAfter(p.fin()) ? p.fin() : c.getDateFin();
            jours += (int) ChronoUnit.DAYS.between(d, f) + 1;
        }
        return Math.min(30, jours);
    }

    /** Calcul du bulletin : base proratisée (base 30 jours), CNSS selon les taux paramétrés. */
    void calculer(BulletinPaie b) {
        Employe e = b.getEmploye();
        BigDecimal base = Money.nz(e.getSalaireBase());
        BigDecimal retenueAbsence = base.multiply(BigDecimal.valueOf(b.getJoursAbsence()))
                .divide(BigDecimal.valueOf(30), 0, RoundingMode.HALF_UP);
        BigDecimal baseProratisee = base.subtract(retenueAbsence);
        b.setSalaireBase(baseProratisee);

        BigDecimal brut = baseProratisee.add(Money.nz(b.getPrimes())).add(Money.nz(b.getHeuresSupplementaires()))
                .add(Money.nz(b.getIndemnites()));
        b.setSalaireBrut(brut);

        BigDecimal tauxSal = parametres.getDecimal(ParametreService.TAUX_CNSS_SALARIE);
        BigDecimal tauxPat = parametres.getDecimal(ParametreService.TAUX_CNSS_PATRONAL);
        b.setCnssSalarie(pct(brut, tauxSal));
        b.setCnssPatronale(pct(brut, tauxPat));
        b.setAvances(Money.nz(avanceRepo.totalPourMois(e.getId(), b.getMois())));

        BigDecimal retenues = b.getCnssSalarie().add(Money.nz(b.getImpotSurSalaire())).add(b.getAvances())
                .add(Money.nz(b.getAutresRetenues()));
        b.setTotalRetenues(retenues);
        b.setNetAPayer(brut.subtract(retenues));
    }

    private static BigDecimal pct(BigDecimal montant, BigDecimal taux) {
        return montant.multiply(taux).divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
    }

    /** Écriture de paie : charges de personnel et dettes sociales/fiscales. */
    private void comptabiliser(BulletinPaie b) {
        Employe e = b.getEmploye();
        String lib = "Paie " + b.getMois() + " - " + e.getNomComplet();
        List<LigneRequest> l = new ArrayList<>();
        add(l, "661", "Salaire brut", b.getSalaireBrut(), true);
        add(l, "664", "CNSS part patronale", b.getCnssPatronale(), true);
        add(l, "431", "CNSS (salariale + patronale)", b.getCnssSalarie().add(b.getCnssPatronale()), false);
        add(l, "447", "Impôt sur salaire retenu", b.getImpotSurSalaire(), false);
        add(l, "421", "Récupération avances", b.getAvances(), false);
        add(l, "4286", "Autres retenues", b.getAutresRetenues(), false);
        add(l, "422", "Net à payer", b.getNetAPayer(), false);
        if (l.size() >= 2) {
            comptaService.postAuto(SOURCE_PAIE, b.getId(), YearMonth.parse(b.getMois()).atEndOfMonth(), JournalCode.PAIE,
                    "PAIE-" + b.getMois() + "-" + e.getMatricule(), lib, l);
        }
    }

    private static void add(List<LigneRequest> l, String compte, String libelle, BigDecimal montant, boolean debit) {
        if (montant != null && montant.signum() > 0) {
            l.add(new LigneRequest(compte, libelle, debit ? montant : null, debit ? null : montant));
        }
    }

    private BulletinPaie findBulletin(Long id) {
        return bulletinRepo.findById(id).orElseThrow(() -> ApiException.notFound("Bulletin"));
    }

    private static void exigerStatut(BulletinPaie b, BulletinPaie.Statut attendu) {
        if (b.getStatut() != attendu) {
            throw ApiException.badRequest("Action impossible : le bulletin est au statut " + b.getStatut());
        }
    }
}
