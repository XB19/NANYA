import type { ThemeConfig } from 'antd';

export const COLORS = {
  primary: '#0b5cab',
  accent: '#f5a623',
  success: '#1f9d55',
  danger: '#d64545',
  teal: '#13a8a8',
  sider: '#0d1b2a',
  muted: '#64748b',
};

export const theme: ThemeConfig = {
  token: {
    colorPrimary: COLORS.primary,
    colorSuccess: COLORS.success,
    colorError: COLORS.danger,
    colorWarning: COLORS.accent,
    borderRadius: 8,
    fontFamily: "'Segoe UI', Inter, system-ui, -apple-system, Roboto, sans-serif",
    colorBgLayout: '#f3f5f9',
    fontSize: 14,
  },
  components: {
    Layout: { siderBg: COLORS.sider, headerBg: '#ffffff', headerHeight: 60 },
    Menu: {
      darkItemBg: COLORS.sider,
      darkSubMenuItemBg: '#0a1622',
      darkItemSelectedBg: COLORS.primary,
      itemBorderRadius: 6,
    },
    Table: { headerBg: '#f7f9fc', headerColor: '#334155', rowHoverBg: '#f5f9ff' },
    Card: { headerFontSize: 15 },
  },
};
