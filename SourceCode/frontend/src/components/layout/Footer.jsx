import { Box, Container, Divider, Link, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: '#1F2421',
        color: '#E2E8E4',
        borderTop: '3px solid #2E7D32',
        py: 4,
        mt: 'auto',
      }}
    >
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={3}
          sx={{ mb: 2.5, justifyContent: 'space-between' }}
        >
          <Box sx={{ maxWidth: 360 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#FFFFFF', mb: 0.5 }}>
              CraftingTable
            </Typography>
            <Typography variant="body2" sx={{ color: '#B7C2BB' }}>
              Curated guides, music discs, pixel stationery, block sets, and desk gear inspired by classic crafting culture.
            </Typography>
          </Box>

          <Stack direction="row" spacing={3} sx={{ alignItems: 'flex-start' }}>
            <Link component={RouterLink} to="/catalog" color="inherit" underline="hover" variant="body2">
              Catalog
            </Link>
            <Link component={RouterLink} to="/cart" color="inherit" underline="hover" variant="body2">
              Cart
            </Link>
            <Link component={RouterLink} to="/orders" color="inherit" underline="hover" variant="body2">
              Orders
            </Link>
          </Stack>
        </Stack>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.12)', mb: 2 }} />

        <Typography variant="caption" sx={{ color: '#9BA8A0' }}>
          © {new Date().getFullYear()} CraftingTable Store. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
}

