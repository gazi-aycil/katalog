import { Box } from '@mui/material';

export default function CatalogGrid({ columns = 4, children }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: { xs: 1.5, md: 3 },
        mt: { xs: 2, md: 3 },
        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))', md: `repeat(${columns}, minmax(0, 1fr))` }
      }}
    >
      {children}
    </Box>
  );
}
