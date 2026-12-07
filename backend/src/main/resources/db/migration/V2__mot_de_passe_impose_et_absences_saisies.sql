-- v1.0.1
-- Changement de mot de passe imposé (mot de passe initial ou réinitialisé par l'administrateur).
alter table app_user add column doit_changer_mot_de_passe boolean not null default false;

-- Jours d'absence saisis à la main sur un bulletin : distingués du calcul automatique,
-- pour que les absences approuvées après la génération soient bien prises en compte.
alter table bulletin_paie add column jours_absence_force integer;
-- Brouillons existants : on ne peut pas savoir si leurs jours d'absence ont été saisis à la main,
-- on les conserve donc tels quels plutôt que de risquer d'écraser une saisie.
update bulletin_paie set jours_absence_force = jours_absence where statut = 'BROUILLON' and jours_absence > 0;
