import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  FormControl,
  FormControlLabel,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Snackbar,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { useSearchParams } from 'react-router-dom';
import { fetchCatalog, fetchCategories } from '../api/storeApi';
import { extractErrorMessage } from '../api/apiClient';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/common/ProductCard';

export default function CatalogPage() {
  const { addItem } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();

  const categorySlug = searchParams.get('category') || '';
  const urlQuery = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'newest';

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [inStockOnly, setInStockOnly] = useState(false);

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((data) => {
        if (active) setCategories(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        // Error banner will be handled by catalog request
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (categorySlug) params.categorySlug = categorySlug;
        if (urlQuery) params.q = urlQuery;
        if (sort && sort !== 'newest') params.sort = sort;

        const data = await fetchCatalog(params);
        if (!active) return;
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!active) return;
        setError(
          extractErrorMessage(
            err,
            'Could not load products. Verify that the backend is running on port 8080.'
          )
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProducts();
    return () => {
      active = false;
    };
  }, [categorySlug, urlQuery, sort]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    });
    setSearchParams(next);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    updateParams({ q: searchInput.trim() });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setInStockOnly(false);
    setSearchParams({});
  };

  const visibleProducts = useMemo(() => {
    if (!inStockOnly) return products;
    return products.filter((item) => Number(item.stockQuantity) > 0);
  }, [products, inStockOnly]);

  const handleAddToCart = (product) => {
    addItem(product, 1);
    setSnackbar({ open: true, message: `"${product.title}" added to cart.` });
  };

  const activeCategoryName = categories.find((c) => c.slug === categorySlug)?.name;

  return (
    <Container maxWidth="lg">
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" component="h1">
            {activeCategoryName || 'Catalog'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {loading
              ? 'Loading items...'
              : `${visibleProducts.length} product${visibleProducts.length === 1 ? '' : 's'} shown`}
          </Typography>
        </Box>

        {/* Filters */}
        <Paper variant="outlined" sx={{ p: 2.5 }}>
          <Stack spacing={2}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={2}
              sx={{ alignItems: { xs: 'stretch', md: 'center' } }}
            >
              <Box component="form" onSubmit={handleSearchSubmit} sx={{ flexGrow: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Search title, creator, or SKU"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <Button type="submit" size="small" startIcon={<SearchIcon />}>
                            Search
                          </Button>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Box>

              <FormControl size="small" sx={{ minWidth: 190 }}>
                <InputLabel id="sort-label">Sort by</InputLabel>
                <Select
                  labelId="sort-label"
                  value={sort}
                  label="Sort by"
                  onChange={(e) => updateParams({ sort: e.target.value === 'newest' ? '' : e.target.value })}
                >
                  <MenuItem value="newest">Newest arrivals</MenuItem>
                  <MenuItem value="price_asc">Price: Low to high</MenuItem>
                  <MenuItem value="price_desc">Price: High to low</MenuItem>
                  <MenuItem value="title_asc">Title: A to Z</MenuItem>
                  <MenuItem value="oldest">Oldest first</MenuItem>
                </Select>
              </FormControl>

              <FormControlLabel
                control={
                  <Switch
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                  />
                }
                label="In stock only"
                sx={{ whiteSpace: 'nowrap' }}
              />
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              sx={{ flexWrap: 'wrap', alignItems: 'center' }}
            >
              <Chip
                label="All categories"
                color={!categorySlug ? 'primary' : 'default'}
                variant={!categorySlug ? 'filled' : 'outlined'}
                onClick={() => updateParams({ category: '' })}
              />
              {categories.map((cat) => (
                <Chip
                  key={cat.id}
                  label={cat.name}
                  color={categorySlug === cat.slug ? 'primary' : 'default'}
                  variant={categorySlug === cat.slug ? 'filled' : 'outlined'}
                  onClick={() => updateParams({ category: cat.slug })}
                />
              ))}

              {(categorySlug || urlQuery || sort !== 'newest' || inStockOnly) && (
                <Button
                  size="small"
                  color="secondary"
                  startIcon={<ClearIcon />}
                  onClick={handleClearFilters}
                >
                  Clear filters
                </Button>
              )}
            </Stack>
          </Stack>
        </Paper>

        {error && <Alert severity="error">{error}</Alert>}

        {loading ? (
          <Grid container spacing={2.5}>
            {Array.from({ length: 6 }).map((_, idx) => (
              <Grid key={idx} size={{ xs: 12, sm: 6, md: 4 }}>
                <Skeleton variant="rounded" height={340} />
              </Grid>
            ))}
          </Grid>
        ) : visibleProducts.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" gutterBottom>
              No matching products found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Try adjusting your search keywords, category, or stock filter.
            </Typography>
            <Button variant="outlined" onClick={handleClearFilters}>
              Reset filters
            </Button>
          </Paper>
        ) : (
          <Grid container spacing={2.5}>
            {visibleProducts.map((product) => (
              <Grid key={product.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <ProductCard product={product} onAddToCart={handleAddToCart} />
              </Grid>
            ))}
          </Grid>
        )}
      </Stack>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2500}
        onClose={() => setSnackbar({ open: false, message: '' })}
        message={snackbar.message}
      />
    </Container>
  );
}
