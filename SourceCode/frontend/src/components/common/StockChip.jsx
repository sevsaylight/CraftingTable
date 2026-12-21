import { Chip } from '@mui/material';

export default function StockChip({ stockQuantity, size = 'small' }) {
  const qty = Number(stockQuantity ?? 0);

  if (qty <= 0) {
    return <Chip label="Out of stock" color="error" size={size} variant="outlined" />;
  }
  if (qty <= 5) {
    return <Chip label={`Low stock (${qty})`} color="warning" size={size} />;
  }
  return <Chip label="In stock" color="success" size={size} variant="outlined" />;
}
