import { useMemo } from 'react';
import { Autocomplete, TextField } from '@mui/material';
import { listCategories, normalize } from '../../utils/catalog';

const filterOptions = (options, { inputValue }) => {
  const words = normalize(inputValue).split(/\s+/).filter(Boolean);
  return options.filter((option) => words.every((word) => normalize(option.label).includes(word)));
};

// Yazarak aranabilen kategori seçimi. leavesOnly: yalnızca ürün eklenebilen (alt kategorisi olmayan) kategoriler
export default function CategoryPicker({ categories, value, onChange, leavesOnly = false, sx, ...textFieldProps }) {
  const options = useMemo(
    () => listCategories(categories).filter((option) => !leavesOnly || option.isLeaf || option.id === value),
    [categories, leavesOnly, value]
  );

  return (
    <Autocomplete
      options={options}
      value={options.find((option) => option.id === value) || null}
      onChange={(_, option) => onChange(option?.id || '')}
      getOptionKey={(option) => option.id}
      isOptionEqualToValue={(option, selected) => option.id === selected.id}
      filterOptions={filterOptions}
      noOptionsText="Kategori bulunamadı"
      clearText="Temizle"
      openText="Kategorileri göster"
      closeText="Kapat"
      sx={sx}
      renderInput={(params) => <TextField {...params} label="Kategori" {...textFieldProps} />}
    />
  );
}
