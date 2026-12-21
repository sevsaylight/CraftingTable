import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Stack,
  Typography,
} from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import { Link as RouterLink } from 'react-router-dom';
import ProductImage from './ProductImage';
import StockChip from './StockChip';

export default function ProductCard({ product, onAddToCart }) {
  const outOfStock = Number(product.stockQuantity) <= 0;
  const formattedPrice = Number(product.price).toFixed(2);

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        '&:hover': {
          borderColor: 'primary.main',
          transform: 'translateY(-2px)',
        },
      }}
    >
      <Box
        component={RouterLink}
        to={`/catalog/${product.id}`}
        sx={{ textDecoration: 'none', display: 'block' }}
      >
        <ProductImage
          imageUrl={product.imageUrl}
          title={product.title}
          categorySlug={product.categorySlug}
          categoryName={product.categoryName}
          height={190}
        />
      </Box>

      <CardContent sx={{ flexGrow: 1, pb: 1 }}>
        <Stack
          direction="row"
          sx={{ mb: 1, justifyContent: 'space-between', alignItems: 'center' }}
        >
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            {product.categoryName}
          </Typography>
          <StockChip stockQuantity={product.stockQuantity} />
        </Stack>

        <Typography
          component="h2"
          variant="h6"
          sx={{
            fontSize: '1.05rem',
            lineHeight: 1.3,
            mb: 0.5,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {product.title}
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {product.authorOrCreator}
        </Typography>

        <Typography variant="h6" color="primary.dark" sx={{ fontWeight: 800 }}>
          ${formattedPrice}
        </Typography>
      </CardContent>

      <CardActions sx={{ px: 2, pb: 2, pt: 0, gap: 1 }}>
        <Button
          component={RouterLink}
          to={`/catalog/${product.id}`}
          variant="outlined"
          size="small"
          sx={{ flexGrow: 1 }}
        >
          Details
        </Button>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddShoppingCartIcon />}
          disabled={outOfStock}
          onClick={() => onAddToCart(product)}
          sx={{ flexGrow: 1 }}
        >
          {outOfStock ? 'Sold out' : 'Add'}
        </Button>
      </CardActions>
    </Card>
  );
}
