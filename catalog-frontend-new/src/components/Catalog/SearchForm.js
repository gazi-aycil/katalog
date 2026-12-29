import { Box, Button, InputBase } from '@mui/material';

export default function SearchForm({ defaultValue = '', onSearch, autoFocus = false, sx }) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch(new FormData(event.currentTarget).get('q').trim());
  };

  return (
    <Box
      component="form"
      role="search"
      onSubmit={handleSubmit}
      sx={{ display: 'flex', width: '100%', maxWidth: 500, bgcolor: 'background.paper', border: 2, borderColor: 'text.primary', borderRadius: 1, overflow: 'hidden', '&:focus-within': { borderColor: 'accent.main' }, ...sx }}
    >
      <InputBase
        key={defaultValue}
        name="q"
        type="search"
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        placeholder="Ürün adı veya kod"
        inputProps={{ 'aria-label': 'Ürün ara', enterKeyHint: 'search' }}
        sx={{ flex: 1, px: 2, py: 0.75, '& input:focus-visible': { outline: 'none' } }}
      />
      <Button type="submit" variant="contained" color="secondary" sx={{ borderRadius: 0, px: 3 }}>Ara</Button>
    </Box>
  );
}
