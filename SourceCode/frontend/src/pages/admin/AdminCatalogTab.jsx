import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Snackbar,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import UploadIcon from '@mui/icons-material/Upload';
import RefreshIcon from '@mui/icons-material/Refresh';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import {
  createAdminProduct,
  fetchAdminProducts,
  fetchCategories,
  setAdminProductActive,
  updateAdminProduct,
  uploadAdminProductImage,
} from '../../api/storeApi';
import { extractErrorMessage, resolveImageUrl } from '../../api/apiClient';
import StockChip from '../../components/common/StockChip';

const EMPTY_FORM = {
  categoryId: '',
  sku: '',
  title: '',
  authorOrCreator: '',
  description: '',
  price: '',
  stockQuantity: '0',
  imageUrl: '',
  active: true,
};

export default function AdminCatalogTab() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [prods, cats] = await Promise.all([fetchAdminProducts(), fetchCategories()]);
      setProducts(Array.isArray(prods) ? prods : []);
      setCategories(Array.isArray(cats) ? cats : []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not load catalog data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const showToast = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id ?? '',
    });
    setFormError('');
    setDialogOpen(true);
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setForm({
      categoryId: product.categoryId ?? '',
      sku: product.sku ?? '',
      title: product.title ?? '',
      authorOrCreator: product.authorOrCreator ?? '',
      description: product.description ?? '',
      price: product.price !== undefined ? String(product.price) : '',
      stockQuantity: product.stockQuantity !== undefined ? String(product.stockQuantity) : '0',
      imageUrl: product.imageUrl ?? '',
      active: Boolean(product.active),
    });
    setFormError('');
    setDialogOpen(true);
  };

  const handleChange = (field) => (event) => {
    const value = field === 'active' ? event.target.checked : event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setFormError('');

    const priceNum = Number(form.price);
    const stockNum = parseInt(form.stockQuantity, 10);

    if (!form.categoryId) {
      setFormError('Please select a category.');
      return;
    }
    if (!form.sku.trim() || !form.title.trim() || !form.authorOrCreator.trim() || !form.description.trim()) {
      setFormError('SKU, title, author/creator, and description are required.');
      return;
    }
    if (Number.isNaN(priceNum) || priceNum <= 0) {
      setFormError('Price must be greater than 0.');
      return;
    }
    if (Number.isNaN(stockNum) || stockNum < 0) {
      setFormError('Stock quantity must be 0 or greater.');
      return;
    }

    const payload = {
      categoryId: Number(form.categoryId),
      sku: form.sku.trim(),
      title: form.title.trim(),
      authorOrCreator: form.authorOrCreator.trim(),
      description: form.description.trim(),
      price: priceNum,
      stockQuantity: stockNum,
      imageUrl: form.imageUrl.trim() || null,
      active: Boolean(form.active),
    };

    setSaving(true);
    try {
      if (editingProduct) {
        await updateAdminProduct(editingProduct.id, payload);
        showToast(`Updated "${payload.title}".`);
      } else {
        await createAdminProduct(payload);
        showToast(`Created "${payload.title}".`);
      }
      setDialogOpen(false);
      await loadData();
    } catch (err) {
      setFormError(extractErrorMessage(err, 'Could not save product.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (product) => {
    try {
      const nextActive = !product.active;
      const updated = await setAdminProductActive(product.id, nextActive);
      setProducts((prev) => prev.map((item) => (item.id === product.id ? updated : item)));
      showToast(`"${product.title}" marked as ${nextActive ? 'Active' : 'Inactive'}.`);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not update product status.'), 'error');
    }
  };

  const handleUploadImage = async (product, event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploadingId(product.id);
    try {
      const updated = await uploadAdminProductImage(product.id, file);
      setProducts((prev) => prev.map((item) => (item.id === product.id ? updated : item)));
      showToast(`Image uploaded for "${product.title}".`);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not upload product image.'), 'error');
    } finally {
      setUploadingId(null);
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
            Catalog Management ({products.length})
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Create or edit products, upload cover images, and toggle catalog visibility.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={loadData} disabled={loading}>
            Refresh
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Add product
          </Button>
        </Stack>
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      {loading ? (
        <Skeleton variant="rounded" height={320} />
      ) : products.length === 0 ? (
        <Alert severity="info">No products found. Click "Add product" to create the first item.</Alert>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small" aria-label="Admin product catalog">
            <TableHead>
              <TableRow sx={{ bgcolor: '#F4F5F0' }}>
                <TableCell sx={{ fontWeight: 700 }}>Product</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>SKU</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Price</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Stock</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id} hover>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                      <Avatar
                        variant="rounded"
                        src={resolveImageUrl(product.imageUrl)}
                        alt={product.title}
                        sx={{ width: 44, height: 44, bgcolor: '#E8ECE6', color: 'primary.dark' }}
                      >
                        <Inventory2Icon fontSize="small" />
                      </Avatar>
                      <Box sx={{ minWidth: 160 }}>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {product.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {product.authorOrCreator}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>{product.categoryName}</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{product.sku}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                    ${Number(product.price).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <Typography variant="body2" sx={{ minWidth: 24 }}>
                        {product.stockQuantity}
                      </Typography>
                      <StockChip stockQuantity={product.stockQuantity} />
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <FormControlLabel
                      control={
                        <Switch
                          size="small"
                          checked={Boolean(product.active)}
                          onChange={() => handleToggleActive(product)}
                        />
                      }
                      label={
                        <Chip
                          label={product.active ? 'Active' : 'Inactive'}
                          color={product.active ? 'success' : 'default'}
                          size="small"
                          variant="outlined"
                        />
                      }
                    />
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title="Upload image">
                      <span>
                        <IconButton
                          component="label"
                          size="small"
                          disabled={uploadingId === product.id}
                          aria-label={`Upload image for ${product.title}`}
                        >
                          <UploadIcon fontSize="small" />
                          <input
                            hidden
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            onChange={(e) => handleUploadImage(product, e)}
                          />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title="Edit product">
                      <IconButton
                        size="small"
                        onClick={() => handleOpenEdit(product)}
                        aria-label={`Edit ${product.title}`}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => !saving && setDialogOpen(false)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={handleSave}>
          <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2} sx={{ pt: 0.5 }}>
              {formError && <Alert severity="error">{formError}</Alert>}

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth size="small" required>
                    <InputLabel id="product-category-label">Category</InputLabel>
                    <Select
                      labelId="product-category-label"
                      value={form.categoryId}
                      label="Category"
                      onChange={handleChange('categoryId')}
                    >
                      {categories.map((cat) => (
                        <MenuItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="SKU"
                    size="small"
                    fullWidth
                    required
                    value={form.sku}
                    onChange={handleChange('sku')}
                    placeholder="CT-BK-004"
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Product title"
                    size="small"
                    fullWidth
                    required
                    value={form.title}
                    onChange={handleChange('title')}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Author / Creator"
                    size="small"
                    fullWidth
                    required
                    value={form.authorOrCreator}
                    onChange={handleChange('authorOrCreator')}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Price (USD)"
                    type="number"
                    size="small"
                    fullWidth
                    required
                    value={form.price}
                    onChange={handleChange('price')}
                    slotProps={{ htmlInput: { min: '0.01', step: '0.01' } }}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Stock quantity"
                    type="number"
                    size="small"
                    fullWidth
                    required
                    value={form.stockQuantity}
                    onChange={handleChange('stockQuantity')}
                    slotProps={{ htmlInput: { min: 0, step: 1 } }}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Image URL (optional)"
                    size="small"
                    fullWidth
                    value={form.imageUrl}
                    onChange={handleChange('imageUrl')}
                    helperText="Leave blank to upload a file later from the table."
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Description"
                    size="small"
                    fullWidth
                    required
                    multiline
                    minRows={3}
                    value={form.description}
                    onChange={handleChange('description')}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <FormControlLabel
                    control={<Switch checked={form.active} onChange={handleChange('active')} />}
                    label="Visible in storefront catalog"
                  />
                </Grid>
              </Grid>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? 'Saving...' : editingProduct ? 'Save changes' : 'Create product'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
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
