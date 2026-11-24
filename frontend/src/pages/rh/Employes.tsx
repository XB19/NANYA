import { Col, DatePicker, Divider, Form, Input, InputNumber, Radio, Row, Select, Switch, Tag } from 'antd';
import dayjs from 'dayjs';
import CrudPage from '../../components/CrudPage';
import Money from '../../components/Money';
import { MoneyInput } from '../../components/fields';
import type { Employe } from '../../api/types';
import { date } from '../../utils/format';
import { CONTRAT, DEPARTEMENT, STATUT_EMPLOYE, opts } from '../../utils/labels';

export default function Employes() {
  return (
    <CrudPage<Employe>
      title="Employés"
      subtitle="Dossiers du personnel : contrat, salaire, CNSS, chauffeurs"
      endpoint="/employes"
      module="rh"
      entityLabel="employé"
      modalWidth={860}
      dateFields={['dateNaissance', 'dateEmbauche', 'dateFinContrat']}
      defaults={() => ({ typeContrat: 'CDI', statut: 'ACTIF', dateEmbauche: dayjs(), chauffeur: false, primesFixes: 0 })}
      searchText={(e) => `${e.matricule} ${e.nom} ${e.prenom} ${e.poste} ${e.telephone ?? ''}`}
      form={() => (
        <>
          <Divider orientation="left" orientationMargin={0} style={{ marginTop: 0 }}>Identité</Divider>
          <Row gutter={16}>
            <Col span={6}><Form.Item name="matricule" label="Matricule" tooltip="Généré automatiquement si vide"><Input placeholder="Auto" /></Form.Item></Col>
            <Col span={9}><Form.Item name="nom" label="Nom" rules={[{ required: true }]}><Input /></Form.Item></Col>
            <Col span={9}><Form.Item name="prenom" label="Prénom(s)" rules={[{ required: true }]}><Input /></Form.Item></Col>
            <Col span={6}><Form.Item name="sexe" label="Sexe"><Radio.Group options={[{ value: 'M', label: 'M' }, { value: 'F', label: 'F' }]} optionType="button" /></Form.Item></Col>
            <Col span={6}><Form.Item name="dateNaissance" label="Date de naissance"><DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={6}><Form.Item name="telephone" label="Téléphone"><Input /></Form.Item></Col>
            <Col span={6}><Form.Item name="numeroPiece" label="N° pièce d'identité"><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="adresse" label="Adresse"><Input /></Form.Item></Col>
            <Col span={6}><Form.Item name="situationFamiliale" label="Situation familiale"><Select allowClear options={['Célibataire', 'Marié(e)', 'Divorcé(e)', 'Veuf(ve)'].map((v) => ({ value: v, label: v }))} /></Form.Item></Col>
            <Col span={6}><Form.Item name="nombreEnfants" label="Enfants"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item></Col>
          </Row>
          <Divider orientation="left" orientationMargin={0}>Contrat & rémunération</Divider>
          <Row gutter={16}>
            <Col span={8}><Form.Item name="poste" label="Poste" rules={[{ required: true }]}><Input /></Form.Item></Col>
            <Col span={8}><Form.Item name="departement" label="Département"><Select allowClear options={opts(DEPARTEMENT)} /></Form.Item></Col>
            <Col span={8}><Form.Item name="typeContrat" label="Type de contrat" rules={[{ required: true }]}><Select options={opts(CONTRAT)} /></Form.Item></Col>
            <Col span={8}><Form.Item name="dateEmbauche" label="Date d'embauche" rules={[{ required: true }]}><DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="dateFinContrat" label="Fin de contrat"><DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="statut" label="Statut"><Select options={Object.entries(STATUT_EMPLOYE).map(([value, s]) => ({ value, label: s.label }))} /></Form.Item></Col>
            <Col span={8}><Form.Item name="salaireBase" label="Salaire de base mensuel" rules={[{ required: true }]}><MoneyInput /></Form.Item></Col>
            <Col span={8}><Form.Item name="primesFixes" label="Primes fixes mensuelles"><MoneyInput /></Form.Item></Col>
            <Col span={8}><Form.Item name="numeroCnss" label="N° CNSS"><Input /></Form.Item></Col>
            <Col span={8}><Form.Item name="banque" label="Banque"><Input /></Form.Item></Col>
            <Col span={8}><Form.Item name="numeroCompte" label="N° de compte"><Input /></Form.Item></Col>
            <Col span={8}><Form.Item name="chauffeur" label="Chauffeur" valuePropName="checked"><Switch checkedChildren="Oui" unCheckedChildren="Non" /></Form.Item></Col>
            <Col span={8}><Form.Item name="numeroPermis" label="N° de permis"><Input /></Form.Item></Col>
            <Col span={16}><Form.Item name="observations" label="Observations"><Input /></Form.Item></Col>
          </Row>
        </>
      )}
      csv={[
        { title: 'Matricule', value: (e) => e.matricule },
        { title: 'Nom', value: (e) => e.nom },
        { title: 'Prénom', value: (e) => e.prenom },
        { title: 'Poste', value: (e) => e.poste },
        { title: 'Département', value: (e) => (e.departement ? DEPARTEMENT[e.departement] : '') },
        { title: 'Contrat', value: (e) => CONTRAT[e.typeContrat] },
        { title: 'Embauche', value: (e) => date(e.dateEmbauche) },
        { title: 'Salaire de base', value: (e) => e.salaireBase },
        { title: 'Téléphone', value: (e) => e.telephone },
        { title: 'CNSS', value: (e) => e.numeroCnss },
        { title: 'Statut', value: (e) => STATUT_EMPLOYE[e.statut].label },
      ]}
      columns={[
        { title: 'Matricule', dataIndex: 'matricule', render: (v) => <Tag>{v}</Tag> },
        { title: 'Nom et prénom', dataIndex: 'nomComplet', render: (v, e) => <span><strong>{v}</strong>{e.chauffeur && <Tag color="blue" style={{ marginLeft: 8 }}>Chauffeur</Tag>}</span> },
        { title: 'Poste', dataIndex: 'poste' },
        { title: 'Département', dataIndex: 'departement', render: (d) => (d ? DEPARTEMENT[d] : '—'),
          filters: Object.entries(DEPARTEMENT).map(([value, text]) => ({ value, text })), onFilter: (v, r) => r.departement === v },
        { title: 'Contrat', dataIndex: 'typeContrat', render: (c) => CONTRAT[c] },
        { title: 'Embauche', dataIndex: 'dateEmbauche', render: date },
        { title: 'Téléphone', dataIndex: 'telephone' },
        { title: 'Salaire de base', dataIndex: 'salaireBase', align: 'right', render: (v) => <Money value={v} /> },
        { title: 'Statut', dataIndex: 'statut', render: (s) => <Tag color={STATUT_EMPLOYE[s].color}>{STATUT_EMPLOYE[s].label}</Tag>,
          filters: Object.entries(STATUT_EMPLOYE).map(([value, s]) => ({ value, text: s.label })), onFilter: (v, r) => r.statut === v },
      ]}
    />
  );
}
