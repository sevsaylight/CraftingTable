import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Grid,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import SendIcon from '@mui/icons-material/Send';
import { Link as RouterLink, useParams } from 'react-router-dom';
import {
  askProductQuestion,
  fetchProductDetail,
  fetchProductQuestions,
} from '../api/storeApi';
import { extractErrorMessage } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ProductImage from '../components/common/ProductImage';
import StockChip from '../components/common/StockChip';

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

export default function ProductDetailPage() {
  const { productId } = useParams();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [quantity, setQuantity] = useState(1);
  const [questionText, setQuestionText] = useState('');
  const [questionError, setQuestionError] = useState('');
  const [submittingQuestion, setSubmittingQuestion] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const loadQuestions = useCallback(async () => {
    try {
      const data = await fetchProductQuestions(productId);
      setQuestions(Array.isArray(data) ? data : []);
    } catch {
      setQuestions([]);
    }
  }, [productId]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [item, qa] = await Promise.all([
          fetchProductDetail(productId),
          fetchProductQuestions(productId).catch(() => []),
        ]);
        if (!active) return;
        setProduct(item);
        setQuestions(Array.isArray(qa) ? qa : []);
        setQuantity(1);
      } catch (err) {
        if (!active) return;
        setError(extractErrorMessage(err, 'Could not load product details.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [productId]);

  const handleAddToCart = () => {
    if (!product || product.stockQuantity <= 0) return;
    addItem(product, quantity);
    setSnackbar({
      open: true,
      message: `Added ${quantity} × "${product.title}" to your cart.`,
    });
  };

  const handleAskQuestion = async (event) => {
    event.preventDefault();
    const trimmed = questionText.trim();
    if (trimmed.length < 5) {
      setQuestionError('Please enter a question of at least 5 characters.');
      return;
    }

    setSubmittingQuestion(true);
    setQuestionError('');
    try {
      await askProductQuestion(productId, trimmed);
      setQuestionText('');
      setSnackbar({ open: true, message: 'Your question has been submitted.' });
      await loadQuestions();
    } catch (err) {
      setQuestionError(extractErrorMessage(err, 'Could not submit your question.'));
    } finally {
      setSubmittingQuestion(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Skeleton variant="text" width={140} height={36} sx={{ mb: 2 }} />
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Skeleton variant="rounded" height={380} />
          </Grid>
          <Grid size={{ xs: 12, md: 7 }}>
            <Skeleton variant="text" height={50} />
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="rounded" height={180} sx={{ mt: 2 }} />
          </Grid>
        </Grid>
      </Container>
    );
  }

  if (error || !product) {
    return (
      <Container maxWidth="lg">
        <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
          <Alert severity="error" sx={{ width: '100%' }}>
            {error || 'Product not found.'}
          </Alert>
          <Button component={RouterLink} to="/catalog" startIcon={<ArrowBackIcon />}>
            Back to catalog
          </Button>
        </Stack>
      </Container>
    );
  }

  const maxStock = Number(product.stockQuantity ?? 0);
  const outOfStock = maxStock <= 0;

  return (
    <Container maxWidth="lg">
      <Stack spacing={4}>
        <Box>
          <Button component={RouterLink} to="/catalog" startIcon={<ArrowBackIcon />} size="small">
            Back to catalog
          </Button>
        </Box>

        {/* Product Overview */}
        <Paper variant="outlined" sx={{ p: { xs: 2.5, md: 4 } }}>
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 5 }}>
              <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
                <ProductImage
                  imageUrl={product.imageUrl}
                  title={product.title}
                  categorySlug={product.categorySlug}
                  categoryName={product.categoryName}
                  height={360}
                />
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 7 }}>
              <Stack spacing={2}>
                <Stack
                  direction="row"
                  spacing={1}
                  useFlexGap
                  sx={{ alignItems: 'center', flexWrap: 'wrap' }}
                >
                  <Chip
                    label={product.categoryName}
                    size="small"
                    color="secondary"
                    variant="outlined"
                    component={RouterLink}
                    to={`/catalog?category=${encodeURIComponent(product.categorySlug || '')}`}
                    clickable
                  />
                  <StockChip stockQuantity={maxStock} />
                  <Typography variant="caption" color="text.secondary">
                    SKU: {product.sku}
                  </Typography>
                </Stack>

                <Typography variant="h4" component="h1">
                  {product.title}
                </Typography>

                <Typography variant="subtitle1" color="text.secondary">
                  By <strong>{product.authorOrCreator}</strong>
                </Typography>

                <Typography variant="h4" color="primary.dark" sx={{ fontWeight: 800 }}>
                  ${Number(product.price).toFixed(2)}
                </Typography>

                <Divider />

                <Typography variant="body1" sx={{ lineHeight: 1.7 }}>
                  {product.description}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Available stock: <strong>{maxStock}</strong> unit{maxStock === 1 ? '' : 's'}
                </Typography>

                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={2}
                  sx={{ pt: 1, alignItems: 'stretch' }}
                >
                  <TextField
                    type="number"
                    size="small"
                    label="Quantity"
                    disabled={outOfStock}
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (Number.isNaN(val)) return;
                      setQuantity(Math.max(1, Math.min(val, maxStock)));
                    }}
                    slotProps={{ htmlInput: { min: 1, max: Math.max(1, maxStock) } }}
                    sx={{ width: { xs: '100%', sm: 120 } }}
                  />
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<AddShoppingCartIcon />}
                    disabled={outOfStock}
                    onClick={handleAddToCart}
                  >
                    {outOfStock ? 'Out of stock' : 'Add to cart'}
                  </Button>
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </Paper>

        {/* Product Q&A */}
        <Paper variant="outlined" sx={{ p: { xs: 2.5, md: 4 } }}>
          <Stack spacing={3}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <QuestionAnswerIcon color="primary" />
              <Typography variant="h5" component="h2">
                Product Questions &amp; Answers ({questions.length})
              </Typography>
            </Stack>

            {isAuthenticated ? (
              <Box component="form" onSubmit={handleAskQuestion}>
                <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
                  <TextField
                    fullWidth
                    multiline
                    minRows={2}
                    label="Ask a question about this product"
                    placeholder="Edition details, dimensions, compatibility, shipping..."
                    value={questionText}
                    onChange={(e) => {
                      setQuestionText(e.target.value);
                      if (questionError) setQuestionError('');
                    }}
                    error={Boolean(questionError)}
                    helperText={questionError || 'Our team will reply directly under this product.'}
                    required
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<SendIcon />}
                    disabled={submittingQuestion}
                  >
                    {submittingQuestion ? 'Submitting...' : 'Submit question'}
                  </Button>
                </Stack>
              </Box>
            ) : (
              <Alert
                severity="info"
                action={
                  <Button color="inherit" size="small" component={RouterLink} to="/login">
                    Sign in
                  </Button>
                }
              >
                Sign in to ask a question about this product.
              </Alert>
            )}

            <Divider />

            {questions.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No questions have been asked yet. Be the first to ask!
              </Typography>
            ) : (
              <Stack spacing={2}>
                {questions.map((q) => {
                  const asker = q.askedByName || q.userName || 'Customer';
                  const replier = q.answeredByName || 'CraftingTable Support';
                  const isAnswered = q.status === 'ANSWERED' || Boolean(q.answerText);

                  return (
                    <Paper key={q.id} variant="outlined" sx={{ p: 2, bgcolor: '#FAFAF7' }}>
                      <Stack spacing={1}>
                        <Stack
                          direction="row"
                          sx={{
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 1,
                          }}
                        >
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            Q: {q.questionText}
                          </Typography>
                          <Chip
                            label={isAnswered ? 'Answered' : 'Pending'}
                            color={isAnswered ? 'success' : 'warning'}
                            size="small"
                            variant="outlined"
                          />
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                          Asked by {asker} · {formatDate(q.createdAt)}
                        </Typography>

                        {q.answerText && (
                          <Box
                            sx={{
                              mt: 1,
                              pl: 2,
                              borderLeft: '3px solid',
                              borderColor: 'primary.main',
                            }}
                          >
                            <Typography variant="body2">
                              <strong>A:</strong> {q.answerText}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {replier}
                              {q.answeredAt ? ` · ${formatDate(q.answeredAt)}` : ''}
                            </Typography>
                          </Box>
                        )}
                      </Stack>
                    </Paper>
                  );
                })}
              </Stack>
            )}
          </Stack>
        </Paper>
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
