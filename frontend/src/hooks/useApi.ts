import { useCallback, useEffect, useRef, useState } from 'react';
import { App } from 'antd';
import { api, errorMessage } from '../api/client';

/** Chargement d'une ressource GET avec rechargement à la demande. */
export function useApi<T>(url: string | null, params?: Record<string, unknown>, initial?: T) {
  const { message } = App.useApp();
  const [data, setData] = useState<T | undefined>(initial);
  const [loading, setLoading] = useState(false);
  const key = JSON.stringify(params ?? {});
  const seq = useRef(0);

  const reload = useCallback(async () => {
    if (!url) return;
    const id = ++seq.current;
    setLoading(true);
    try {
      const r = await api.get<T>(url, { params: JSON.parse(key) });
      if (id === seq.current) setData(r.data);
    } catch (e) {
      message.error(errorMessage(e));
    } finally {
      if (id === seq.current) setLoading(false);
    }
  }, [url, key, message]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, reload, setData };
}

export type OptionKind = 'camions' | 'clients' | 'intermediaires' | 'chauffeurs' | 'employes' | 'comptes';

const URLS: Record<OptionKind, string> = {
  camions: '/camions',
  clients: '/clients',
  intermediaires: '/intermediaires',
  chauffeurs: '/employes/chauffeurs',
  employes: '/employes/annuaire',
  comptes: '/compta/comptes',
};

interface Opt {
  value: number | string;
  label: string;
  raw: Record<string, unknown>;
}

/** Listes déroulantes alimentées par les référentiels. */
export function useOptions(kind: OptionKind) {
  const { data } = useApi<Record<string, unknown>[]>(URLS[kind], undefined, []);
  const options: Opt[] = (data ?? [])
    .filter((r) => r.actif !== false && r.statut !== 'SORTI')
    .map((r) => {
      switch (kind) {
        case 'camions':
          return { value: r.id as number, label: `${r.plaqueTete}${r.plaqueRemorque ? ' / ' + r.plaqueRemorque : ''}`, raw: r };
        case 'chauffeurs':
        case 'employes':
          return { value: r.id as number, label: `${r.nomComplet} (${r.matricule})`, raw: r };
        case 'comptes':
          return { value: r.numero as string, label: `${r.numero} - ${r.libelle}`, raw: r };
        default:
          return { value: r.id as number, label: r.nom as string, raw: r };
      }
    });
  return options;
}
