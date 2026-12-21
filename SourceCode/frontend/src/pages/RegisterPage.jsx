import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  Divider,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import GoogleIcon from '@mui/icons-material/Google';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function formatFirebaseError(error) {
  switch (error?.code) {
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing sign-in.';
    default:
      return error?.message || 'Could not create your account. Please try again.';
  }
}

export default function RegisterPage() {
  const { register, loginWithGoogle, authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from?.pathname || '/';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const passwordMismatch = Boolean(confirmPassword) && password !== confirmPassword;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const synced = await register(fullName, email, password);
      if (synced) {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(formatFirebaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setSubmitting(true);

    try {
      const synced = await loginWithGoogle();
      if (synced) {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(formatFirebaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const displayedError = error || authError;

  return (
    <Container maxWidth="xs" sx={{ py: { xs: 1, md: 3 } }}>
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 4 } }}>
        <Stack spacing={2.5}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Create account
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Join CraftingTable to place orders and ask product questions.
            </Typography>
          </Box>

          {displayedError && <Alert severity="error">{displayedError}</Alert>}

          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2}>
              <TextField
                id="register-name"
                label="Full name"
                autoComplete="name"
                fullWidth
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />

              <TextField
                id="register-email"
                label="Email address"
                type="email"
                autoComplete="email"
                fullWidth
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <TextField
                id="register-password"
                label="Password"
                type="password"
                autoComplete="new-password"
                fullWidth
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                helperText="Minimum 6 characters."
              />

              <TextField
                id="register-confirm-password"
                label="Confirm password"
                type="password"
                autoComplete="new-password"
                fullWidth
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                error={passwordMismatch}
                helperText={passwordMismatch ? 'Passwords do not match.' : ''}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                startIcon={<PersonAddIcon />}
                disabled={submitting}
              >
                {submitting ? 'Creating account...' : 'Create account'}
              </Button>
            </Stack>
          </Box>

          <Divider>or</Divider>

          <Button
            variant="outlined"
            size="large"
            fullWidth
            startIcon={<GoogleIcon />}
            disabled={submitting}
            onClick={handleGoogleSignIn}
          >
            Continue with Google
          </Button>

          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            Already have an account?{' '}
            <Link component={RouterLink} to="/login" state={location.state} underline="hover">
              Sign in
            </Link>
          </Typography>
        </Stack>
      </Paper>
    </Container>
  );
}

