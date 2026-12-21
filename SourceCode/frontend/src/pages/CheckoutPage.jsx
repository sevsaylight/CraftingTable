import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  Divider,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LockIcon from '@mui/icons-material/Lock';
import PaymentsIcon from '@mui/icons-material/Payments';
import { Link as RouterLink } from 'react-router-dom';
import { placeOrder } from '../api/storeApi';
import { extractErrorMessage } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function CheckoutPage() {
  const { profile, firebaseUser } = useAuth();
  const { items, totalItems, subtotal, clearCart } = useCart();

  const [shippingAddress, setShippingAddress] = useState('');
  const [addressError, setAddressError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  if (confirmedOrder) {
    return (
      <Container maxWidth="md">
        <Paper variant="outlined" sx={{ p: { xs: 3, md: 5 } }}>
          <Stack spacing={2.5} sx={{ alignItems: 'center', textAlign: 'center' }}>
            <CheckCircleOutlineIcon color="success" sx={{ fontSize: 64 }} />
            <Typography variant="h4" component="h1">
              Order confirmed!
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 480 }}>
              Thank you for your purchase. Stock has been reserved and your simulated payment has been recorded.
            </Typography>

            <Paper
              variant="outlined"
              sx={{ p: 2.5, width: '100%', maxWidth: 480, bgcolor: '#FAFAF7', textAlign: 'left' }}
            >
              <Stack spacing={1}>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Order code
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {confirmedOrder.orderCode}
                  </Typography>
                </Stack>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Status
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {confirmedOrder.status}
                  </Typography>
                </Stack>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Payment reference
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {confirmedOrder.paymentReference}
                  </Typography>
                </Stack>
                <Divider sx={{ my: 0.5 }} />
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="subtitle2">Total paid</Typography>
                  <Typography variant="subtitle1" color="primary.dark" sx={{ fontWeight: 800 }}>
                    \${Number(confirmedOrder.totalAmount).toFixed(2)}
                  </Typography>
                </Stack>
              </Stack>
            </Paper>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 1 }}>
              <Button variant="contained" component={RouterLink} to="/orders">
                View my orders
              </Button>
              <Button variant="outlined" component={RouterLink} to="/catalog">
                Continue shopping
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container maxWidth="sm">
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Stack spacing={2} sx={{ alignItems: 'center' }}>
            <Typography variant="h5" component="h1">
              Nothing to check out
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Your cart is currently empty. Add products before proceeding to checkout.
            </Typography>
            <Button variant="contained" component={RouterLink} to="/catalog">
              Browse catalog
            </Button>
          </Stack>
        </Paper>
      </Container>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedAddress = shippingAddress.trim();

    if (trimmedAddress.length < 10) {
      setAddressError('Please enter a full shipping address (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    setAddressError('');
    setSubmitError('');

    try {
      const payload = {
        shippingAddress: trimmedAddress,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      };

      const order = await placeOrder(payload);
      setConfirmedOrder(order);
      clearCart();
    } catch (err) {
      setSubmitError(
        extractErrorMessage(err, 'Could not place your order. Please review your cart and try again.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="lg">
      <Stack spacing={3}>
        <Box>
          <Button component={RouterLink} to="/cart" startIcon={<ArrowBackIcon />} size="small" sx={{ mb: 1 }}>
            Back to cart
          </Button>
          <Typography variant="h4" component="h1">
            Checkout
          </Typography>
        </Box>

        {submitError && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" component={RouterLink} to="/cart">
                Edit cart
              </Button>
            }
          >
            {submitError}
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Paper variant="outlined" sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Box component="form" onSubmit={handleSubmit}>
                <Stack spacing={3}>
                  <Box>
                    <Typography variant="h6" component="h2" gutterBottom>
                      Customer Details
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Name: <strong>{profile?.fullName || firebaseUser?.displayName || 'Customer'}</strong>
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Email: <strong>{profile?.email || firebaseUser?.email}</strong>
                    </Typography>
                  </Box>

                  <Divider />

                  <Box>
                    <Typography variant="h6" component="h2" gutterBottom>
                      Shipping Address
                    </Typography>
                    <TextField
                      id="shipping-address"
                      fullWidth
                      required
                      multiline
                      minRows={3}
                      label="Full delivery address"
                      placeholder="Street address, apartment/suite, city, postal code, country"
                      value={shippingAddress}
                      onChange={(e) => {
                        setShippingAddress(e.target.value);
                        if (addressError) setAddressError('');
                      }}
                      error={Boolean(addressError)}
                      helperText={
                        addressError || 'Stock is verified and locked atomically when you submit the order.'
                      }
                    />
                  </Box>

                  <Divider />

                  <Box>
                    <Stack direction="row" spacing={1} sx={{ mb: 1, alignItems: 'center' }}>
                      <PaymentsIcon color="primary" fontSize="small" />
                      <Typography variant="h6" component="h2">
                        Payment Method
                      </Typography>
                    </Stack>
                    <Alert severity="info">
                      This demo store uses simulated payment processing. No card details are required; a unique
                      <strong> SIM-</strong> payment reference is generated upon confirmation.
                    </Alert>
                  </Box>

                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    startIcon={<LockIcon />}
                    disabled={submitting}
                  >
                    {submitting
                      ? 'Placing order...'
                      : `Place order · $${subtotal.toFixed(2)}`}
                  </Button>
                </Stack>
              </Box>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, md: 5 }}>
            <Paper variant="outlined" sx={{ p: 3 }}>
              <Stack spacing={2}>
                <Typography variant="h6" component="h2">
                  Order Items ({totalItems})
                </Typography>

                <Stack divider={<Divider flexItem />} spacing={1.5}>
                  {items.map((item) => (
                    <Stack
                      key={item.productId}
                      direction="row"
                      spacing={2}
                      sx={{ justifyContent: 'space-between' }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {item.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Qty {item.quantity} × \${Number(item.price).toFixed(2)}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                        \${(Number(item.price) * item.quantity).toFixed(2)}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>

                <Divider />

                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    Total
                  </Typography>
                  <Typography variant="h5" color="primary.dark" sx={{ fontWeight: 800 }}>
                    \${subtotal.toFixed(2)}
                  </Typography>
                </Stack>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </Stack>
    </Container>
  );
}
