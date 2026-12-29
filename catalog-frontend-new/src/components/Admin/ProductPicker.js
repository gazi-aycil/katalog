import { Autocomplete, TextField } from '@mui/material';
import { searchProducts } from '../../utils/catalog';
import { productLabel } from '../../utils/discounts';

const MAX_OPTIONS = 50; // Uzun liste açılırken takılmasın; yazdıkça daralır
const filterOptions = (options, { inputValue }) => searchProducts(options, inputValue).slice(0, MAX_OPTIONS);

// Ad veya kodla aranabilen ürün seçimi
export default function ProductPicker({ products, value, onChange, ...textFieldProps }) {
  return (
    <Autocomplete
      options={products}
      value={products.find((product) => product._id === value) || null}
      onChange={(_, product) => onChange(product?._id || '')}
      getOptionLabel={productLabel}
      getOptionKey={(product) => product._id}
      isOptionEqualToValue={(product, selected) => product._id === selected._id}
      filterOptions={filterOptions}
      noOptionsText="Ürün bulunamadı"
      clearText="Temizle"
      openText="Ürünleri göster"
      closeText="Kapat"
      renderInput={(params) => <TextField {...params} label="Ürün" {...textFieldProps} />}
    />
  );
}
