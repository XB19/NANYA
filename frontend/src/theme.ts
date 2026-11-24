import type { ThemeConfig } from 'antd';

/**
 * Charte NANYA, tirée du logo :
 * bleu ardoise des flèches, bleu clair, cyan, vert du nom « Nanya » et bandeau cyan pâle.
 * Les teintes utilisées pour le texte et les boutons sont légèrement renforcées pour rester lisibles.
 */
export const COLORS = {
  primary: '#3b6cc7',      // bleu Nanya (boutons, liens, sélection)
  slate: '#4f74a8',        // bleu ardoise du logo
  sky: '#78a8f8',          // bleu clair du logo
  cyan: '#00bff5',         // cyan du logo (accents)
  green: '#2e9a7e',        // vert « Nanya » (succès, résultats positifs)
  pale: '#e6fbf9',         // cyan pâle du bandeau (fonds de mise en avant)
  amber: '#d97706',
  danger: '#d64545',
  sider: '#1b2a44',        // bleu nuit dérivé de l'ardoise
  muted: '#64748b',
};

export const theme: ThemeConfig = {
  token: {
    colorPrimary: COLORS.primary,
    colorInfo: COLORS.primary,
    colorSuccess: COLORS.green,
    colorError: COLORS.danger,
    colorWarning: COLORS.amber,
    colorLink: COLORS.primary,
    borderRadius: 8,
    fontFamily: "'Segoe UI', Inter, system-ui, -apple-system, Roboto, sans-serif",
    colorBgLayout: '#f2f6fb',
    fontSize: 14,
  },
  components: {
    Layout: { siderBg: COLORS.sider, headerBg: '#ffffff', headerHeight: 60 },
    Menu: {
      darkItemBg: COLORS.sider,
      darkSubMenuItemBg: '#152238',
      darkItemSelectedBg: COLORS.primary,
      darkItemColor: '#c3d1e6',
      itemBorderRadius: 6,
    },
    Table: { headerBg: '#f4f8fd', headerColor: '#334155', rowHoverBg: '#f2f8ff' },
    Card: { headerFontSize: 15 },
  },
};
