import { Box, Typography } from '@mui/material';
import usePageTitle from '../../utils/usePageTitle';

export default function PageHeader({ title, description, children }) {
  usePageTitle(`${title} - Yönetim`);
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
      <Box>
        <Typography variant="h2" component="h1">{title}</Typography>
        {description && <Typography color="text.secondary" sx={{ mt: 0.5, maxWidth: '70ch' }}>{description}</Typography>}
      </Box>
      {children && <Box sx={{ display: 'flex', gap: 1 }}>{children}</Box>}
    </Box>
  );
}
