import { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import AlbumIcon from '@mui/icons-material/Album';
import EditNoteIcon from '@mui/icons-material/EditNote';
import ExtensionIcon from '@mui/icons-material/Extension';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import { resolveImageUrl } from '../../api/apiClient';

const CATEGORY_STYLE = {
  'guides-books': { bg: '#E3EFE4', accent: '#1B5E20', Icon: MenuBookIcon },
  'music-discs': { bg: '#E4E7F1', accent: '#3949AB', Icon: AlbumIcon },
  'pixel-stationery': { bg: '#F4ECE1', accent: '#6D4C41', Icon: EditNoteIcon },
  'block-sets-toys': { bg: '#EFE6F5', accent: '#6A1B9A', Icon: ExtensionIcon },
  'desk-gear-gifts': { bg: '#F8EED8', accent: '#B45309', Icon: LightbulbIcon },
};

export default function ProductImage({
  imageUrl,
  title,
  categorySlug,
  categoryName,
  height = 200,
}) {
  const [hasError, setHasError] = useState(false);
  const resolvedSrc = resolveImageUrl(imageUrl);

  useEffect(() => {
    setHasError(false);
  }, [resolvedSrc]);

  if (resolvedSrc && !hasError) {
    return (
      <Box
        component="img"
        src={resolvedSrc}
        alt={title}
        onError={() => setHasError(true)}
        sx={{
          width: '100%',
          height,
          objectFit: 'cover',
          display: 'block',
          bgcolor: '#ECEEE8',
        }}
      />
    );
  }

  const style = CATEGORY_STYLE[categorySlug] || {
    bg: '#E8ECE6',
    accent: '#2E7D32',
    Icon: Inventory2Icon,
  };
  const Icon = style.Icon;

  return (
    <Box
      role="img"
      aria-label={title}
      sx={{
        width: '100%',
        height,
        bgcolor: style.bg,
        borderBottom: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        px: 2,
        textAlign: 'center',
      }}
    >
      <Box
        sx={{
          width: 64,
          height: 64,
          borderRadius: 1,
          bgcolor: style.accent,
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'inset 0 -4px 0 rgba(0,0,0,0.2)',
        }}
      >
        <Icon sx={{ fontSize: 34 }} />
      </Box>
      <Typography
        variant="caption"
        sx={{ color: style.accent, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}
      >
        {categoryName || 'CraftingTable'}
      </Typography>
    </Box>
  );
}
