import { useState } from 'react';
import { Box, Button, Chip, TextField, Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';

const GroupTitle = ({ children }) => (
  <Typography component="h3" sx={{ fontWeight: 700, mt: 3, mb: 1 }}>{children}</Typography>
);

function ChoiceGroup({ title, features, chosen, onToggle }) {
  if (features.length === 0) return null;
  return (
    <Box role="group" aria-label={title}>
      <GroupTitle>{title}</GroupTitle>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {features.map(({ _id, name }) => {
          const selected = chosen.includes(_id);
          return (
            <Chip
              key={_id}
              label={name}
              icon={selected ? <CheckIcon /> : undefined}
              color={selected ? 'secondary' : 'default'}
              variant={selected ? 'filled' : 'outlined'}
              aria-pressed={selected}
              onClick={() => onToggle(_id)}
              sx={{ height: 36, maxWidth: '100%' }}
            />
          );
        })}
      </Box>
    </Box>
  );
}

// Ölçüler yazılır, kullanım alanları ve özellikler dokunarak seçilir
export default function SpecsField({ features, form, setForm }) {
  const [custom, setCustom] = useState('');
  const ofType = (type) => features.filter((feature) => feature.type === type);
  const measurements = ofType('product_measurements');

  const toggle = (id) => setForm((prev) => ({
    ...prev,
    chosen: prev.chosen.includes(id) ? prev.chosen.filter((item) => item !== id) : [...prev.chosen, id]
  }));

  const addCustom = () => {
    const text = custom.trim();
    if (text && !form.manual.includes(text)) setForm((prev) => ({ ...prev, manual: [...prev.manual, text] }));
    setCustom('');
  };

  return (
    <>
      <Typography variant="body2" color="text.secondary">
        Ürüne uyanları işaretleyin. Listede olmayan bir özelliği sürekli kullanacaksanız Özellikler sayfasından ekleyin.
      </Typography>

      {measurements.length > 0 && (
        <>
          <GroupTitle>Ölçüler</GroupTitle>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' } }}>
            {measurements.map(({ _id, name }) => (
              <TextField
                key={_id}
                label={name}
                size="small"
                value={form.values[_id] || ''}
                onChange={(event) => {
                  const { value } = event.target;
                  setForm((prev) => ({ ...prev, values: { ...prev.values, [_id]: value } }));
                }}
              />
            ))}
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Boş bırakılan ölçü sitede görünmez.</Typography>
        </>
      )}
      <ChoiceGroup title="Kullanım alanları" features={ofType('usage_area')} chosen={form.chosen} onToggle={toggle} />
      <ChoiceGroup title="Ürün özellikleri" features={ofType('product_properties')} chosen={form.chosen} onToggle={toggle} />

      <GroupTitle>Yalnızca bu ürüne özel</GroupTitle>
      <Box sx={{ display: 'flex', gap: 1, maxWidth: 460 }}>
        <TextField
          label="Özellik yazın"
          size="small"
          fullWidth
          value={custom}
          onChange={(event) => setCustom(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault(); // Enter formu kaydetmesin
            addCustom();
          }}
        />
        <Button variant="outlined" color="secondary" onClick={addCustom} disabled={!custom.trim()}>Ekle</Button>
      </Box>
      {form.manual.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
          {form.manual.map((text, index) => (
            <Chip
              key={index}
              label={text}
              onDelete={() => setForm((prev) => ({ ...prev, manual: prev.manual.filter((_, i) => i !== index) }))}
            />
          ))}
        </Box>
      )}
    </>
  );
}
