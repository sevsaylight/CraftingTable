import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SaveIcon from '@mui/icons-material/Save';
import WarningIcon from '@mui/icons-material/Warning';
import { fetchAdminInventory, updateAdminStock } from '../../api/storeApi';
import { extractErrorMessage } from '../../api/apiClient';
import StockChip from '../../components/common/StockChip';

export default function AdminInventoryTab() {
  const [items, setItems] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [maxStockInput, setMaxStockInput] = useState('');
  const [activeMaxStock, setActiveMaxStock] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const loadInventory = useCallback(async (maxStockFilter = '') => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminInventory(maxStockFilter);
      const list = Array.isArray(data) ? data : [];
      setItems(list);
      const nextDrafts = {};
      list.forEach((product) => {
        nextDrafts[product.id] = String(product.stockQuantity ?? 0);
      });
      setDrafts(nextDrafts);
      setActiveMaxStock(maxStockFilter);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not load inventory.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInventory('');
  }, [loadInventory]);

  const handleApplyFilter = (event) => {
    event.preventDefault();
    const trimmed = maxStockInput.trim();
    if (trimmed !== '' && (Number.isNaN(Number(trimmed)) || Number(trimmed) < 0)) {
      setError('Max stock filter must be 0 or greater.');
      return;
    }
    loadInventory(trimmed);
  };

  const handleSaveStock = async (product) => {
    const raw = drafts[product.id];
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed) || parsed < 0) {
      setSnackbar({
        open: true,
        message: 'Stock quantity must be a non-negative integer.',
        severity: 'error',
      });
      return;
    }

    setSavingId(product.id);
    try {
      const updated = await updateAdminStock(product.id, parsed);
      setItems((prev) => prev.map((item) => (item.id === product.id ? updated : item)));
      setDrafts((prev) => ({ ...prev, [product.id]: String(updated.stockQuantity) }));
      setSnackbar({
        open: true,
        message: `Stock updated for "${product.title}" (${updated.stockQuantity}).`,
        severity: 'success',
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: extractErrorMessage(err, 'Could not update stock.'),
        severity: 'error',
      });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', md: 'center' },
        }}
      >
        <Box>
          <Typography variant="h6" component="h2">
            Inventory Tracking ({items.length})
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Sorted by lowest stock first. Filter low-stock items and update quantities directly.
          </Typography>
        </Box>

        <Stack
          component="form"
          onSubmit={handleApplyFilter}
          direction="row"
          spacing={1}
          useFlexGap
          sx={{ alignItems: 'center', flexWrap: 'wrap' }}
        >
          <TextField
            size="small"
            type="number"
            label="Max stock"
            value={maxStockInput}
            onChange={(e) => setMaxStockInput(e.target.value)}
            slotProps={{ htmlInput: { min: 0, step: 1 } }}
            sx={{ width: 120 }}
          />
          <Button type="submit" variant="outlined" size="small">
            Filter
          </Button>
          <Button
            size="small"
            color="warning"
            variant={activeMaxStock === '5' ? 'contained' : 'outlined'}
            startIcon={<WarningIcon />}
            onClick={() => {
              setMaxStockInput('5');
              loadInventory('5');
            }}
          >
            Low stock (&le; 5)
          </Button>
          {activeMaxStock !== '' && (
            <Button
              size="small"
              onClick={() => {
                setMaxStockInput('');
                loadInventory('');
              }}
            >
              Show all
            </Button>
          )}
          <Button
            size="small"
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => loadInventory(activeMaxStock)}
            disabled={loading}
          >
            Refresh
          </Button>
        </Stack>
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      {loading ? (
        <Skeleton variant="rounded" height={280} />
      ) : items.length === 0 ? (
        <Alert severity="info">No products match the current stock filter.</Alert>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small" aria-label="Admin inventory">
            <TableHead>
              <TableRow sx={{ bgcolor: '#F4F5F0' }}>
                <TableCell sx={{ fontWeight: 700 }}>Product</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>SKU</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Quantity</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Update</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((product) => {
                const draftVal = drafts[product.id] ?? String(product.stockQuantity ?? 0);
                const parsedDraft = parseInt(draftVal, 10);
                const isChanged = !Number.isNaN(parsedDraft) && parsedDraft !== product.stockQuantity;

                return (
                  <TableRow key={product.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{product.title}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{product.sku}</TableCell>
                    <TableCell>{product.categoryName}</TableCell>
                    <TableCell>
                      <StockChip stockQuantity={product.stockQuantity} />
                    </TableCell>
                    <TableCell align="right">
                      <TextField
                        type="number"
                        size="small"
                        value={draftVal}
                        onChange={(e) =>
                          setDrafts((prev) => ({ ...prev, [product.id]: e.target.value }))
                        }
                        slotProps={{
                          htmlInput: {
                            min: 0,
                            step: 1,
                            'aria-label': `Stock quantity for ${product.title}`,
                          },
                        }}
                        sx={{ width: 96 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant={isChanged ? 'contained' : 'outlined'}
                        startIcon={<SaveIcon />}
                        disabled={!isChanged || savingId === product.id}
                        onClick={() => handleSaveStock(product)}
                      >
                        {savingId === product.id ? 'Saving...' : 'Save'}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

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
