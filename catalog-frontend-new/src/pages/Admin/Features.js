import { useMemo, useState } from 'react';
import { Box, Button, Card, IconButton, TextField, Typography } from '@mui/material';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import PageHeader from '../../components/Admin/PageHeader';
import { useCatalog } from '../../context/CatalogContext';
import { useFeedback } from '../../context/FeedbackContext';
import { createFeature, deleteFeature } from '../../services/api';
import { normalize } from '../../utils/catalog';
import { countFeatureUse } from '../../utils/productSpecs';

const GROUPS = [
  { type: 'usage_area', title: 'Kullanım alanları', description: 'Ürünün nerede kullanıldığı. Müşteri ürünleri bunlara göre filtreler.', example: 'Örn. Şömine Çevresi' },
  { type: 'product_measurements', title: 'Ölçüler', description: 'Değeri her üründe ayrıca yazılır.', example: 'Örn. Kalınlık' },
  { type: 'product_properties', title: 'Ürün özellikleri', description: 'Ürünün niteliği.', example: 'Örn. Leke Tutmaz' }
];

function FeatureGroup({ group, features, useCounts, onDelete }) {
  const { update } = useCatalog();
  const { notify } = useFeedback();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return setError('Bir ad yazın');
    if (features.some((feature) => normalize(feature.name).trim() === normalize(trimmed))) return setError('Bu ad listede var');

    setSaving(true);
    try {
      const { data } = await createFeature({ name: trimmed, type: group.type, hasValue: group.type === 'product_measurements' });
      update('features', (list) => [...list, data]);
      setName('');
      notify(`${trimmed} eklendi`);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card component="section" sx={{ p: 2 }}>
      <Typography variant="h6" component="h2">{group.title}</Typography>
      <Typography variant="body2" color="text.secondary">{group.description}</Typography>
      <Box component="form" noValidate onSubmit={handleSubmit} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, my: 2 }}>
        <TextField
          label="Yeni ekle"
          placeholder={group.example}
          size="small"
          fullWidth
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError('');
          }}
          error={!!error}
          helperText={error}
        />
        <Button type="submit" variant="contained" loading={saving} sx={{ height: 40 }}>Ekle</Button>
      </Box>
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {features.map((feature) => (
          <Box component="li" key={feature._id} sx={{ display: 'flex', alignItems: 'center', borderTop: 1, borderColor: 'divider', py: 0.5 }}>
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography sx={{ fontSize: '0.95rem', overflowWrap: 'anywhere' }}>{feature.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {useCounts.get(feature._id) ? `${useCounts.get(feature._id)} üründe` : 'Kullanılmıyor'}
              </Typography>
            </Box>
            <IconButton aria-label={`${feature.name} sil`} onClick={() => onDelete(feature)}><DeleteIcon /></IconButton>
          </Box>
        ))}
      </Box>
    </Card>
  );
}

export default function Features() {
  const { products, features, update } = useCatalog();
  const { notify, confirm } = useFeedback();
  const useCounts = useMemo(() => countFeatureUse(products, features), [products, features]);

  const askDelete = (feature) => {
    const count = useCounts.get(feature._id);
    confirm({
      title: 'Listeden silinsin mi?',
      text: count
        ? `${feature.name}, ${count} üründe kullanılıyor. O ürünlerde yazmaya devam eder, ancak yeni ürünlerde seçilemez${feature.type === 'usage_area' ? ' ve müşteri filtresinden kalkar' : ''}.`
        : `${feature.name} hiçbir üründe kullanılmıyor.`,
      action: 'Listeden sil',
      onConfirm: async () => {
        await deleteFeature(feature._id);
        update('features', (list) => list.filter((item) => item._id !== feature._id));
        notify(`${feature.name} silindi`);
      }
    });
  };

  return (
    <Box sx={{ pb: 6 }}>
      <PageHeader title="Özellikler" description="Ürün eklerken seçtiğiniz hazır listeler. Buraya eklediğiniz her şey ürün formunda çıkar." />
      <Box sx={{ display: 'grid', gap: 2, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(3, minmax(0, 1fr))' } }}>
        {GROUPS.map((group) => (
          <FeatureGroup
            key={group.type}
            group={group}
            features={features.filter((feature) => feature.type === group.type)}
            useCounts={useCounts}
            onDelete={askDelete}
          />
        ))}
      </Box>
    </Box>
  );
}
