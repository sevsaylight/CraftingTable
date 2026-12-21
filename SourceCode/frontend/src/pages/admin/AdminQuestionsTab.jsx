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
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import ReplyIcon from '@mui/icons-material/Reply';
import { answerAdminQuestion, fetchAdminQuestions } from '../../api/storeApi';
import { extractErrorMessage } from '../../api/apiClient';

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

export default function AdminQuestionsTab() {
  const [questions, setQuestions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [answerText, setAnswerText] = useState('');
  const [answerError, setAnswerError] = useState('');
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const loadQuestions = useCallback(async (filter = '') => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminQuestions(filter);
      setQuestions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not load product questions.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuestions(statusFilter);
  }, [loadQuestions, statusFilter]);

  const handleOpenReply = (question) => {
    setSelectedQuestion(question);
    setAnswerText(question.answerText || '');
    setAnswerError('');
  };

  const handleSubmitAnswer = async (event) => {
    event.preventDefault();
    const trimmed = answerText.trim();
    if (trimmed.length < 3) {
      setAnswerError('Please enter a response of at least 3 characters.');
      return;
    }

    setSaving(true);
    setAnswerError('');
    try {
      await answerAdminQuestion(selectedQuestion.id, trimmed);
      setSelectedQuestion(null);
      setAnswerText('');
      setSnackbar({ open: true, message: 'Reply published.', severity: 'success' });
      await loadQuestions(statusFilter);
    } catch (err) {
      setAnswerError(extractErrorMessage(err, 'Could not publish your reply.'));
    } finally {
      setSaving(false);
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
            Product Q&amp;A Support ({questions.length})
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Review incoming customer questions and publish official store replies.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={() => loadQuestions(statusFilter)}
          disabled={loading}
        >
          Refresh
        </Button>
      </Stack>

      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        <Chip
          label="Pending"
          color={statusFilter === 'PENDING' ? 'warning' : 'default'}
          variant={statusFilter === 'PENDING' ? 'filled' : 'outlined'}
          onClick={() => setStatusFilter('PENDING')}
        />
        <Chip
          label="Answered"
          color={statusFilter === 'ANSWERED' ? 'success' : 'default'}
          variant={statusFilter === 'ANSWERED' ? 'filled' : 'outlined'}
          onClick={() => setStatusFilter('ANSWERED')}
        />
        <Chip
          label="All questions"
          color={statusFilter === '' ? 'primary' : 'default'}
          variant={statusFilter === '' ? 'filled' : 'outlined'}
          onClick={() => setStatusFilter('')}
        />
      </Stack>

      {error && <Alert severity="error">{error}</Alert>}

      {loading ? (
        <Skeleton variant="rounded" height={240} />
      ) : questions.length === 0 ? (
        <Alert severity="info">
          {statusFilter === 'PENDING'
            ? 'No pending questions right now.'
            : 'No questions found for the selected filter.'}
        </Alert>
      ) : (
        <Stack spacing={2}>
          {questions.map((q) => {
            const isAnswered = q.status === 'ANSWERED' || Boolean(q.answerText);
            const productLabel = q.productTitle || (q.productId ? `Product #${q.productId}` : 'Product');
            const asker = q.askedByName || q.userName || 'Customer';

            return (
              <Paper key={q.id} variant="outlined" sx={{ p: 2.5 }}>
                <Stack spacing={1.5}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    sx={{
                      justifyContent: 'space-between',
                      alignItems: { xs: 'flex-start', sm: 'center' },
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1}
                      useFlexGap
                      sx={{ alignItems: 'center', flexWrap: 'wrap' }}
                    >
                      <Chip label={productLabel} size="small" color="secondary" variant="outlined" />
                      <Chip
                        label={isAnswered ? 'Answered' : 'Pending'}
                        size="small"
                        color={isAnswered ? 'success' : 'warning'}
                        variant="outlined"
                      />
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      Asked by {asker} · {formatDate(q.createdAt)}
                    </Typography>
                  </Stack>

                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    Q: {q.questionText}
                  </Typography>

                  {q.answerText && (
                    <Box
                      sx={{
                        pl: 2,
                        borderLeft: '3px solid',
                        borderColor: 'primary.main',
                        bgcolor: '#FAFAF7',
                        py: 1,
                        pr: 1.5,
                      }}
                    >
                      <Typography variant="body2">
                        <strong>A:</strong> {q.answerText}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {q.answeredByName || 'CraftingTable Support'}
                        {q.answeredAt ? ` · ${formatDate(q.answeredAt)}` : ''}
                      </Typography>
                    </Box>
                  )}

                  <Divider />

                  <Box>
                    <Button
                      size="small"
                      variant={isAnswered ? 'outlined' : 'contained'}
                      startIcon={<ReplyIcon />}
                      onClick={() => handleOpenReply(q)}
                    >
                      {isAnswered ? 'Edit reply' : 'Reply'}
                    </Button>
                  </Box>
                </Stack>
              </Paper>
            );
          })}
        </Stack>
      )}

      {/* Reply Dialog */}
      <Dialog
        open={Boolean(selectedQuestion)}
        onClose={() => !saving && setSelectedQuestion(null)}
        fullWidth
        maxWidth="sm"
      >
        {selectedQuestion && (
          <Box component="form" onSubmit={handleSubmitAnswer}>
            <DialogTitle>Reply to Customer Question</DialogTitle>
            <DialogContent dividers>
              <Stack spacing={2}>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: '#FAFAF7' }}>
                  <Typography variant="caption" color="text.secondary" gutterBottom sx={{ display: 'block' }}>
                    {selectedQuestion.productTitle || `Product #${selectedQuestion.productId}`}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {selectedQuestion.questionText}
                  </Typography>
                </Paper>

                {answerError && <Alert severity="error">{answerError}</Alert>}

                <TextField
                  label="Official reply"
                  fullWidth
                  required
                  multiline
                  minRows={3}
                  value={answerText}
                  onChange={(e) => {
                    setAnswerText(e.target.value);
                    if (answerError) setAnswerError('');
                  }}
                  placeholder="Write a clear, helpful answer for this product..."
                />
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setSelectedQuestion(null)} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" variant="contained" disabled={saving}>
                {saving ? 'Publishing...' : 'Publish reply'}
              </Button>
            </DialogActions>
          </Box>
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
