import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import ShoppingCartCheckoutIcon from '@mui/icons-material/ShoppingCartCheckout';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductImage from '../components/common/ProductImage';

export default function CartPage() {
  const { items, totalItems, subtotal, updateQuantity, removeItem, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  const handleConfirmClear = () => {
    clearCart();
    setClearDialogOpen(false);
  };

  if (items.length === 0) {
    return (
      <Container maxWidth="md">
        <Paper variant="outlined" sx={{ p: { xs: 4, md: 6 }, textAlign: 'center' }}>
          <Stack spacing={2} sx={{ alignItems: 'center' }}>
            <ShoppingBagIcon sx={{ fontSize: 56, color: 'text.secondary' }} />
            <Typography variant="h4" component="h1">
              Your cart is empty
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 420 }}>
              Explore our curated guides, music discs, stationery, block sets, and desk gear to start building your order.
            </Typography>
            <Button variant="contained" size="large" component={RouterLink} to="/catalog">
              Browse catalog
            </Button>
          </Stack>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Stack spacing={3}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          sx={{
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
          }}
        >
          <Box>
            <Typography variant="h4" component="h1">
              Shopping Cart
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {totalItems} item{totalItems === 1 ? '' : 's'} ready for checkout
            </Typography>
          </Box>
          <Button
            color="error"
            size="small"
            startIcon={<DeleteOutlineIcon />}
            onClick={() => setClearDialogOpen(true)}
          >
            Clear cart
          </Button>
        </Stack>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Stack spacing={2}>
              {items.map((item) => {
                const maxStock = Number.isFinite(Number(item.stockQuantity))
                  ? Number(item.stockQuantity)
                  : 99;
                const lineTotal = Number(item.price) * item.quantity;

                return (
                  <Paper key={item.productId} variant="outlined" sx={{ p: 2 }}>
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      spacing={2}
                      sx={{ alignItems: { sm: 'center' } }}
                    >
                      <Box
                        component={RouterLink}
                        to={`/catalog/${item.productId}`}
                        sx={{
                          width: { xs: '100%', sm: 100 },
                          flexShrink: 0,
                          borderRadius: 1,
                          overflow: 'hidden',
                          border: '1px solid',
                          borderColor: 'divider',
                          textDecoration: 'none',
                        }}
                      >
                        <ProductImage
                          imageUrl={item.imageUrl}
                          title={item.title}
                          categorySlug={item.categorySlug}
                          categoryName={item.categoryName}
                          height={96}
                        />
                      </Box>

                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          {item.categoryName}
                        </Typography>
                        <Typography
                          variant="h6"
                          component="h2"
                          sx={{ fontSize: '1rem', lineHeight: 1.3 }}
                        >
                          <Box
                            component={RouterLink}
                            to={`/catalog/${item.productId}`}
                            sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
                          >
                            {item.title}
                          </Box>
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {item.authorOrCreator}
                        </Typography>
                        <Typography variant="body2" color="primary.dark" sx={{ fontWeight: 700, mt: 0.5 }}>
                          ${Number(item.price).toFixed(2)} each
                        </Typography>
                        {item.quantity >= maxStock && (
                          <Typography
                            variant="caption"
                            color="warning.main"
                            sx={{ mt: 0.5, display: 'block' }}
                          >
                            Maximum available stock reached ({maxStock})
                          </Typography>
                        )}
                      </Box>

                      <Stack
                        direction={{ xs: 'row', sm: 'column' }}
                        spacing={1}
                        sx={{
                          minWidth: { sm: 140 },
                          alignItems: { xs: 'center', sm: 'flex-end' },
                          justifyContent: 'space-between',
                        }}
                      >
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                          ${lineTotal.toFixed(2)}
                        </Typography>

                        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                          <IconButton
                            size="small"
                            aria-label={`Decrease quantity of ${item.title}`}
                            disabled={item.quantity <= 1}
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            sx={{ border: '1px solid', borderColor: 'divider' }}
                          >
                            <RemoveIcon fontSize="small" />
                          </IconButton>

                          <Typography
                            variant="body2"
                            sx={{ minWidth: 28, textAlign: 'center', fontWeight: 700 }}
                          >
                            {item.quantity}
                          </Typography>

                          <IconButton
                            size="small"
                            aria-label={`Increase quantity of ${item.title}`}
                            disabled={item.quantity >= maxStock}
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            sx={{ border: '1px solid', borderColor: 'divider' }}
                          >
                            <AddIcon fontSize="small" />
                          </IconButton>

                          <IconButton
                            size="small"
                            color="error"
                            aria-label={`Remove ${item.title} from cart`}
                            onClick={() => removeItem(item.productId)}
                            sx={{ ml: 0.5 }}
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      </Stack>
                    </Stack>
                  </Paper>
                );
              })}

              <Box>
                <Button component={RouterLink} to="/catalog" startIcon={<ArrowBackIcon />} size="small">
                  Continue shopping
                </Button>
              </Box>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Paper variant="outlined" sx={{ p: 3, position: { md: 'sticky' }, top: { md: 88 } }}>
              <Stack spacing={2}>
                <Typography variant="h6" component="h2">
                  Order Summary
                </Typography>

                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Subtotal ({totalItems} item{totalItems === 1 ? '' : 's'})
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    ${subtotal.toFixed(2)}
                  </Typography>
                </Stack>

                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Shipping
                  </Typography>
                  <Typography variant="body2" color="success.main" sx={{ fontWeight: 600 }}>
                    Free
                  </Typography>
                </Stack>

                <Divider />

                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    Total
                  </Typography>
                  <Typography variant="h5" color="primary.dark" sx={{ fontWeight: 800 }}>
                    ${subtotal.toFixed(2)}
                  </Typography>
                </Stack>

                {!isAuthenticated && (
                  <Alert severity="info" sx={{ py: 0.5 }}>
                    You will be asked to sign in before completing checkout.
                  </Alert>
                )}

                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  startIcon={<ShoppingCartCheckoutIcon />}
                  onClick={() => navigate('/checkout')}
                >
                  Proceed to checkout
                </Button>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </Stack>

      <Dialog open={clearDialogOpen} onClose={() => setClearDialogOpen(false)}>
        <DialogTitle>Clear shopping cart?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will remove all {totalItems} item{totalItems === 1 ? '' : 's'} from your cart.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClearDialogOpen(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={handleConfirmClear}>
            Clear cart
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
