import { useApi } from '../../hooks/useApi';
import type { Bulletin } from '../../api/types';
import { date, fcfa, moisLabel } from '../../utils/format';
import { DEPARTEMENT } from '../../utils/labels';

/** Bulletin de salaire imprimable. */
export default function BulletinView({ b }: { b: Bulletin }) {
  const { data: p } = useApi<Record<string, string>>('/parametres');
  const tauxSal = p?.['paie.taux_cnss_salarie'] ?? '4';
  const tauxPat = p?.['paie.taux_cnss_patronal'] ?? '17.5';
  const r = (v: number) => (v ? fcfa(v) : '');

  return (
    <div className="print-area bulletin" style={{ padding: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <img src="/logo.png" alt="" style={{ width: 64, height: 'auto' }} />
          <div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{p?.['entreprise.nom'] ?? 'NANYA'}</div>
          <div>{p?.['entreprise.adresse']}</div>
          <div>{p?.['entreprise.telephone']}</div>
          {p?.['entreprise.ifu'] && <div>IFU : {p['entreprise.ifu']}</div>}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 18, fontWeight: 700 }}>BULLETIN DE PAIE</div>
          <div>Période : {moisLabel(b.mois)}</div>
          {b.datePaiement && <div>Payé le {date(b.datePaiement)}</div>}
        </div>
      </div>

      <table style={{ marginBottom: 16 }}>
        <tbody>
          <tr><th>Matricule</th><td>{b.matricule}</td><th>Nom et prénom</th><td>{b.employeNom}</td></tr>
          <tr><th>Poste</th><td>{b.poste}</td><th>Département</th><td>{b.departement ? DEPARTEMENT[b.departement] : ''}</td></tr>
          <tr><th>N° CNSS</th><td>{b.numeroCnss}</td><th>Jours d'absence</th><td>{b.joursAbsence}</td></tr>
        </tbody>
      </table>

      <table>
        <thead>
          <tr><th>Rubrique</th><th style={{ width: 90 }}>Taux</th><th style={{ width: 140, textAlign: 'right' }}>Gains</th><th style={{ width: 140, textAlign: 'right' }}>Retenues</th></tr>
        </thead>
        <tbody>
          <tr><td>Salaire de base</td><td /><td className="r">{r(b.salaireBase)}</td><td /></tr>
          <tr><td>Primes</td><td /><td className="r">{r(b.primes)}</td><td /></tr>
          <tr><td>Heures supplémentaires</td><td /><td className="r">{r(b.heuresSupplementaires)}</td><td /></tr>
          <tr><td>Indemnités</td><td /><td className="r">{r(b.indemnites)}</td><td /></tr>
          <tr><th>Salaire brut</th><td /><th style={{ textAlign: 'right' }}>{fcfa(b.salaireBrut)}</th><td /></tr>
          <tr><td>CNSS part salariale</td><td>{tauxSal} %</td><td /><td className="r">{r(b.cnssSalarie)}</td></tr>
          <tr><td>Impôt sur salaire</td><td /><td /><td className="r">{r(b.impotSurSalaire)}</td></tr>
          <tr><td>Avances sur salaire</td><td /><td /><td className="r">{r(b.avances)}</td></tr>
          <tr><td>Autres retenues</td><td /><td /><td className="r">{r(b.autresRetenues)}</td></tr>
          <tr><th>Totaux</th><td /><th style={{ textAlign: 'right' }}>{fcfa(b.salaireBrut)}</th><th style={{ textAlign: 'right' }}>{fcfa(b.totalRetenues)}</th></tr>
        </tbody>
      </table>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
        <div style={{ color: '#475569' }}>Charges patronales CNSS ({tauxPat} %) : {fcfa(b.cnssPatronale)}</div>
        <div style={{ fontSize: 18, fontWeight: 700, border: '2px solid #0f172a', padding: '8px 16px' }}>NET À PAYER : {fcfa(b.netAPayer)}</div>
      </div>
      {b.observations && <p style={{ marginTop: 12 }}>Observations : {b.observations}</p>}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 48 }}>
        <span>Signature de l'employeur</span>
        <span>Signature de l'employé</span>
      </div>
    </div>
  );
}
