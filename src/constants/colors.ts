export const Colors = {
  primary: '#1A56DB',
  primaryLight: '#EBF5FF',
  primaryDark: '#1E40AF',

  success: '#057A55',
  successLight: '#DEF7EC',
  warning: '#C27803',
  warningLight: '#FDF6B2',
  danger: '#E02424',
  dangerLight: '#FDE8E8',
  info: '#1C64F2',
  infoLight: '#E1EFFE',

  white: '#FFFFFF',
  black: '#111928',
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',

  background: '#F3F4F6',
  cardBackground: '#FFFFFF',
  border: '#E5E7EB',
  textPrimary: '#111928',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
};

export const OrderStatusColors: Record<string, { bg: string; text: string; label: string }> = {
  pending: { bg: '#FDF6B2', text: '#C27803', label: 'Beklemede' },
  processing: { bg: '#E1EFFE', text: '#1C64F2', label: 'İşlemde' },
  ready: { bg: '#DEF7EC', text: '#057A55', label: 'Hazır' },
  shipped: { bg: '#EDEBFE', text: '#7E3AF2', label: 'Kargoda' },
  delivered: { bg: '#DEF7EC', text: '#057A55', label: 'Teslim Edildi' },
  cancelled: { bg: '#FDE8E8', text: '#E02424', label: 'İptal' },
};

export const PriorityColors: Record<string, { bg: string; text: string; label: string }> = {
  low: { bg: Colors.gray100, text: Colors.gray600, label: 'Düşük' },
  normal: { bg: Colors.infoLight, text: Colors.info, label: 'Normal' },
  high: { bg: Colors.warningLight, text: Colors.warning, label: 'Yüksek' },
  urgent: { bg: Colors.dangerLight, text: Colors.danger, label: 'Acil' },
};

export const WarehouseStatusColors: Record<string, { bg: string; text: string; label: string }> = {
  in_stock: { bg: Colors.successLight, text: Colors.success, label: 'Stokta' },
  low_stock: { bg: Colors.warningLight, text: Colors.warning, label: 'Az Stok' },
  out_of_stock: { bg: Colors.dangerLight, text: Colors.danger, label: 'Stok Yok' },
  reserved: { bg: Colors.infoLight, text: Colors.info, label: 'Rezerve' },
};
