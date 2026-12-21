import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { fetchAdminOrders, updateAdminOrderStatus } from '../../api/storeApi';
import { extractErrorMessage } from '../../api/apiClient';

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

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

export default function AdminOrdersTab() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const loadOrders = useCallback(async (filter = '') => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminOrders(filter);
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not load orders.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders(statusFilter);
  }, [loadOrders, statusFilter]);

  const handleStatusChange = async (order, nextStatus) => {
    if (nextStatus === order.status) return;
    setUpdatingId(order.id);
    try {
      const updated = await updateAdminOrderStatus(order.id, nextStatus);
      setOrders((prev) => {
        const mapped = prev.map((item) => (item.id === order.id ? updated : item));
        return statusFilter ? mapped.filter((item) => item.status === statusFilter) : mapped;
      });
      if (selectedOrder?.id === order.id) {
        setSelectedOrder(updated);
      }
      setSnackbar({
        open: true,
        message: `Order ${order.orderCode} updated to ${nextStatus}.`,
        severity: 'success',
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: extractErrorMessage(err, 'Could not update order status.'),
        severity: 'error',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
        }}
      >
        <Box>
          <Typography variant="h6" component="h2">
            Order Management ({orders.length})
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Monitor customer orders, inspect items, and update fulfillment statuses.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={() => loadOrders(statusFilter)}
          disabled={loading}
        >
          Refresh
        </Button>
      </Stack>

      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        <Chip
          label="All orders"
          color={statusFilter === '' ? 'primary' : 'default'}
          variant={statusFilter === '' ? 'filled' : 'outlined'}
          onClick={() => setStatusFilter('')}
        />
        {ORDER_STATUSES.map((status) => (
          <Chip
            key={status}
            label={status}
            color={statusFilter === status ? 'primary' : 'default'}
            variant={statusFilter === status ? 'filled' : 'outlined'}
            onClick={() => setStatusFilter(status)}
          />
        ))}
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      {loading ? (
        <Skeleton variant="rounded" height={280} />
      ) : orders.length === 0 ? (
        <Alert severity="info">No orders found for the selected status.</Alert>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small" aria-label="Admin orders">
            <TableHead>
              <TableRow sx={{ bgcolor: '#F4F5F0' }}>
                <TableCell sx={{ fontWeight: 700 }}>Order code</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Customer</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Placed</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Total</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Details</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => {
                const customer =
                  order.customerName ||
                  order.userFullName ||
                  order.userName ||
                  order.customerEmail ||
                  order.userEmail ||
                  'Customer';

                return (
                  <TableRow key={order.id} hover>
                    <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {order.orderCode}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{customer}</Typography>
                      {(order.userEmail || order.customerEmail) && (
                        <Typography variant="caption" color="text.secondary">
                          {order.userEmail || order.customerEmail}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      ${Number(order.totalAmount).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Select
                        size="small"
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(e) => handleStatusChange(order, e.target.value)}
                        inputProps={{ 'aria-label': `Status for order ${order.orderCode}` }}
                        sx={{ minWidth: 145 }}
                      >
                        {ORDER_STATUSES.map((status) => (
                          <MenuItem key={status} value={status}>
                            {status}
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<VisibilityIcon />}
                        onClick={() => setSelectedOrder(order)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Order Detail Dialog */}
      <Dialog open={Boolean(selectedOrder)} onClose={() => setSelectedOrder(null)} fullWidth maxWidth="sm">
        {selectedOrder && (
          <>
            <DialogTitle>
              <Stack
                direction="row"
                spacing={1.5}
                useFlexGap
                sx={{ alignItems: 'center', flexWrap: 'wrap' }}
              >
                <span>Order {selectedOrder.orderCode}</span>
                <Chip
                  label={selectedOrder.status}
                  color={STATUS_COLORS[selectedOrder.status] || 'default'}
                  size="small"
                />
              </Stack>
            </DialogTitle>
            <DialogContent dividers>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                    Shipping address
                  </Typography>
                  <Typography variant="body2">{selectedOrder.shippingAddress}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                    Payment reference
                  </Typography>
                  <Typography variant="body2">{selectedOrder.paymentReference}</Typography>
                </Box>
                <Divider />
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: '#F4F5F0' }}>
                        <TableCell sx={{ fontWeight: 700 }}>Product</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Unit</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Qty</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {(Array.isArray(selectedOrder.items) ? selectedOrder.items : []).map((item, idx) => {
                        const lineTotal =
                          item.lineTotal !== undefined && item.lineTotal !== null
                            ? Number(item.lineTotal)
                            : Number(item.unitPrice) * Number(item.quantity);
                        return (
                          <TableRow key={item.id ?? `${selectedOrder.id}-${idx}`}>
                            <TableCell>{item.productTitle}</TableCell>
                            <TableCell align="right">${Number(item.unitPrice).toFixed(2)}</TableCell>
                            <TableCell align="right">{item.quantity}</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600 }}>
                              ${lineTotal.toFixed(2)}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    Order Total
                  </Typography>
                  <Typography variant="h6" color="primary.dark" sx={{ fontWeight: 800 }}>
                    ${Number(selectedOrder.totalAmount).toFixed(2)}
                  </Typography>
                </Stack>
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setSelectedOrder(null)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2500}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Stack>
  );
}
