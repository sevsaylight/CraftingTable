import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Container,
  Grid,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import StorefrontIcon from '@mui/icons-material/Storefront';
import { Link as RouterLink } from 'react-router-dom';
import { fetchCatalog, fetchCategories } from '../api/storeApi';
import { extractErrorMessage } from '../api/apiClient';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/common/ProductCard';

export default function HomePage() {
  const { addItem } = useCart();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  useEffect(() => {
    let active = true;
    async function loadHome() {
      setLoading(true);
      setError('');
      try {
        const [cats, items] = await Promise.all([fetchCategories(), fetchCatalog()]);
        if (!active) return;
        setCategories(Array.isArray(cats) ? cats : []);
        setProducts(Array.isArray(items) ? items.slice(0, 6) : []);
      } catch (err) {
        if (!active) return;
        setError(
          extractErrorMessage(
            err,
            'Could not load store data. Make sure the Spring Boot backend is running on port 8080.'
          )
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  const handleAddToCart = (product) => {
    addItem(product, 1);
    setSnackbar({ open: true, message: `"${product.title}" added to cart.` });
  };

  return (
    <Container maxWidth="lg">
      <Stack spacing={5}>
        {/* Hero */}
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 3, md: 5 },
            bgcolor: '#1F2421',
            color: '#FFFFFF',
            borderColor: '#2E7D32',
            borderBottomWidth: 4,
          }}
        >
          <Stack spacing={2} sx={{ maxWidth: 680, alignItems: 'flex-start' }}>
            <Typography
              variant="overline"
              sx={{ color: 'primary.light', fontWeight: 700, letterSpacing: '0.1em' }}
            >
              Books · Music Discs · Pixel Stationery · Block Sets
            </Typography>
            <Typography variant="h3" component="h1" sx={{ fontSize: { xs: '2rem', md: '2.75rem' } }}>
              Craft your shelf with curated guides, discs, and desk gear.
            </Typography>
            <Typography variant="body1" sx={{ color: '#CBD5CE' }}>
              Explore handcrafted editions, collectible vinyl pressings, and modular building kits
              with real-time stock tracking and direct product Q&amp;A.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 1 }}>
              <Button
                variant="contained"
                size="large"
                component={RouterLink}
                to="/catalog"
                startIcon={<StorefrontIcon />}
              >
                Browse full catalog
              </Button>
              <Button
                variant="outlined"
                size="large"
                component={RouterLink}
                to="/catalog?category=guides-books"
                sx={{ color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.4)' }}
              >
                Explore Guides &amp; Books
              </Button>
            </Stack>
          </Stack>
        </Paper>

        {error && <Alert severity="error">{error}</Alert>}

        {/* Categories */}
        <Box>
          <Stack
            direction="row"
            sx={{ mb: 2, justifyContent: 'space-between', alignItems: 'center' }}
          >
            <Typography variant="h5" component="h2">
              Shop by category
            </Typography>
            <Button component={RouterLink} to="/catalog" size="small">
              View all
            </Button>
          </Stack>

          <Grid container spacing={2}>
            {loading
              ? Array.from({ length: 5 }).map((_, idx) => (
                  <Grid key={idx} size={{ xs: 12, sm: 6, md: 4 }}>
                    <Skeleton variant="rounded" height={104} />
                  </Grid>
                ))
              : categories.map((cat) => (
                  <Grid key={cat.id} size={{ xs: 12, sm: 6, md: 4 }}>
                    <Card
                      variant="outlined"
                      sx={{ height: '100%', '&:hover': { borderColor: 'primary.main' } }}
                    >
                      <CardActionArea
                        component={RouterLink}
                        to={`/catalog?category=${encodeURIComponent(cat.slug)}`}
                        sx={{ height: '100%' }}
                      >
                        <CardContent>
                          <Typography variant="h6" component="h3" sx={{ fontSize: '1.05rem', mb: 0.5 }}>
                            {cat.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {cat.description}
                          </Typography>
                        </CardContent>
                      </CardActionArea>
                    </Card>
                  </Grid>
                ))}
          </Grid>
        </Box>

        {/* Featured Products */}
        <Box>
          <Stack
            direction="row"
            sx={{ mb: 2, justifyContent: 'space-between', alignItems: 'center' }}
          >
            <Typography variant="h5" component="h2">
              Featured products
            </Typography>
            <Button component={RouterLink} to="/catalog" size="small">
              See all products
            </Button>
          </Stack>

          {loading ? (
            <Grid container spacing={2.5}>
              {Array.from({ length: 6 }).map((_, idx) => (
                <Grid key={idx} size={{ xs: 12, sm: 6, md: 4 }}>
                  <Skeleton variant="rounded" height={340} />
                </Grid>
              ))}
            </Grid>
          ) : products.length === 0 && !error ? (
            <Alert severity="info">No products are available in the catalog yet.</Alert>
          ) : (
            <Grid container spacing={2.5}>
              {products.map((product) => (
                <Grid key={product.id} size={{ xs: 12, sm: 6, md: 4 }}>
                  <ProductCard product={product} onAddToCart={handleAddToCart} />
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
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
