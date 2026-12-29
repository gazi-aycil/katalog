import { useState } from 'react';
import { Autocomplete, Box, Button, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SupplierDialog from './SupplierDialog';
import { useCatalog } from '../../context/CatalogContext';
import { searchSuppliers, supplierDetail } from '../../utils/suppliers';

// Seçim yaparken listenin tamamı, yazınca eşleşenler çıkar
const filterOptions = (options, { inputValue }) => searchSuppliers(options, inputValue);

// Ticari unvandan tedarikçi seçimi. allowCreate: listede yoksa buradan yeni kayıt açılır
export default function SupplierPicker({ value, onChange, allowCreate = false, extraOptions = [], ...textFieldProps }) {
  const { suppliers } = useCatalog();
  const [input, setInput] = useState('');
  const [newName, setNewName] = useState(null); // null: pencere kapalı
  const options = [...extraOptions, ...suppliers];

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 1.5 }}>
      <Autocomplete
        options={options}
        value={options.find((option) => option._id === value) || null}
        onChange={(_, option) => onChange(option?._id || '')}
        inputValue={input}
        onInputChange={(_, text) => setInput(text)}
        getOptionLabel={(option) => option.tradeName}
        getOptionKey={(option) => option._id}
        isOptionEqualToValue={(option, selected) => option._id === selected._id}
        filterOptions={filterOptions}
        renderOption={({ key, ...props }, option) => (
          <Box component="li" key={key} {...props}>
            <Box>
              <Typography>{option.tradeName}</Typography>
              <Typography variant="body2" color="text.secondary">{supplierDetail(option)}</Typography>
            </Box>
          </Box>
        )}
        noOptionsText={
          allowCreate && input.trim() ? (
            <Button startIcon={<AddIcon />} onClick={() => setNewName(input.trim())}>“{input.trim()}” adıyla yeni tedarikçi ekle</Button>
          ) : 'Tedarikçi bulunamadı'
        }
        clearText="Temizle"
        openText="Tedarikçileri göster"
        closeText="Kapat"
        sx={{ flex: '1 1 260px', minWidth: 0 }}
        renderInput={(params) => <TextField {...params} label="Tedarikçi" {...textFieldProps} />}
      />
      {allowCreate && (
        <Button variant="outlined" color="secondary" startIcon={<AddIcon />} onClick={() => setNewName('')} sx={{ height: 56 }}>Yeni tedarikçi</Button>
      )}
      {newName !== null && (
        <SupplierDialog initialValues={{ tradeName: newName }} onSaved={(supplier) => onChange(supplier._id)} onClose={() => setNewName(null)} />
      )}
    </Box>
  );
}
