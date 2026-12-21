import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import { Link as RouterLink } from 'react-router-dom';
import { fetchMyOrders } from '../api/storeApi';
import { extractErrorMessage } from '../api/apiClient';

const STATUS_COLORS = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  SHIPPED: 'secondary',
  DELIVERED: 'success',
  CANCELLED: 'error',
};


function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadOrders() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchMyOrders();
        if (!active) return;
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!active) return;
        setError(extractErrorMessage(err, 'Could not load your orders.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  return (
    <Container maxWidth="lg">
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" component="h1">
            My Orders
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Track your order status, payment references, and purchased items.
          </Typography>
        </Box>

        {error && <Alert severity="error">{error}</Alert>}

        {loading ? (
          <Stack spacing={2}>
            {Array.from({ length: 2 }).map((_, idx) => (
              <Skeleton key={idx} variant="rounded" height={200} />
            ))}
          </Stack>
        ) : orders.length === 0 && !error ? (
          <Paper variant="outlined" sx={{ p: { xs: 4, md: 6 }, textAlign: 'center' }}>
            <Stack spacing={2} sx={{ alignItems: 'center' }}>
              <ReceiptLongIcon sx={{ fontSize: 52, color: 'text.secondary' }} />
              <Typography variant="h6">No orders yet</Typography>
              <Typography variant="body2" color="text.secondary">
                Once you complete a checkout, your order receipt will appear here.
              </Typography>
              <Button variant="contained" component={RouterLink} to="/catalog">
                Start shopping
              </Button>
            </Stack>
          </Paper>
        ) : (
          <Stack spacing={3}>
            {orders.map((order) => {
              const items = Array.isArray(order.items) ? order.items : [];
              const chipColor = STATUS_COLORS[order.status] || 'default';

              return (
                <Paper key={order.id} variant="outlined" sx={{ p: { xs: 2, md: 3 } }}>
                  <Stack spacing={2}>
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      spacing={1}
                      sx={{
                        justifyContent: 'space-between',
                        alignItems: { xs: 'flex-start', sm: 'center' },
                      }}
                    >
                      <Box>
                        <Stack
                          direction="row"
                          spacing={1.5}
                          useFlexGap
                          sx={{ alignItems: 'center', flexWrap: 'wrap' }}
                        >
                          <Typography variant="h6" component="h2">
                            {order.orderCode}
                          </Typography>
                          <Chip label={order.status} color={chipColor} size="small" />
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                          Placed on {formatDate(order.createdAt)}
                        </Typography>
                      </Box>

                      <Typography variant="h6" color="primary.dark" sx={{ fontWeight: 800 }}>
                        \${Number(order.totalAmount).toFixed(2)}
                      </Typography>
                    </Stack>

                    <Divider />

                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      spacing={2}
                      sx={{ justifyContent: 'space-between' }}
                    >
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                          Shipping address
                        </Typography>
                        <Typography variant="body2">{order.shippingAddress}</Typography>
                      </Box>
                      <Box sx={{ textAlign: { sm: 'right' } }}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                          Payment reference
                        </Typography>
                        <Typography variant="body2">{order.paymentReference}</Typography>
                      </Box>
                    </Stack>

                    <TableContainer component={Paper} variant="outlined">
                      <Table size="small" aria-label={`Items in order ${order.orderCode}`}>
                        <TableHead>
                          <TableRow sx={{ bgcolor: '#F4F5F0' }}>
                            <TableCell sx={{ fontWeight: 700 }}>Product</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700 }}>Unit price</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700 }}>Qty</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700 }}>Line total</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {items.map((item, index) => {
                            const lineTotal =
                              item.lineTotal !== undefined && item.lineTotal !== null
                                ? Number(item.lineTotal)
                                : Number(item.unitPrice) * Number(item.quantity);

                            return (
                              <TableRow key={item.id ?? `${order.id}-${index}`}>
                                <TableCell>
                                  {item.productId ? (
                                    <Button
                                      component={RouterLink}
                                      to={`/catalog/${item.productId}`}
                                      size="small"
                                      sx={{ p: 0, textAlign: 'left', justifyContent: 'flex-start' }}
                                    >
                                      {item.productTitle}
                                    </Button>
                                  ) : (
                                    item.productTitle
                                  )}
                                </TableCell>
                                <TableCell align="right">
                                  \${Number(item.unitPrice).toFixed(2)}
                                </TableCell>
                                <TableCell align="right">{item.quantity}</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 600 }}>
                                  \${lineTotal.toFixed(2)}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Stack>
                </Paper>
              );
            })}
          </Stack>
        )}
      </Stack>
    </Container>
  );
}
