import { useEffect, useRef, useState } from 'react';
import { Link, useBlocker, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Box, Button, Card, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, FormControlLabel, InputAdornment, Radio, RadioGroup, TextField, Typography
} from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CategoryPicker from '../../components/Admin/CategoryPicker';
import ImagesField from '../../components/Admin/ImagesField';
import PageHeader from '../../components/Admin/PageHeader';
import SupplierPicker from '../../components/Admin/SupplierPicker';
import SpecsField from '../../components/Admin/SpecsField';
import { useCatalog } from '../../context/CatalogContext';
import { useFeedback } from '../../context/FeedbackContext';
import { createItem, updateItem } from '../../services/api';
import { toForm, toProduct, validateForm } from '../../utils/adminProducts';

const Section = ({ title, children }) => (
  <Card component="section" sx={{ p: { xs: 2, md: 3 }, mb: 2 }}>
    <Typography variant="h6" component="h2" sx={{ mb: 2 }}>{title}</Typography>
    {children}
  </Card>
);

// Kaydedilmemiş değişiklik varken sayfadan çıkışı sorar
function LeaveGuard({ active }) {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => active() && currentLocation.pathname !== nextLocation.pathname);

  useEffect(() => {
    const warn = (event) => active() && event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [active]);

  return (
    <Dialog open={blocker.state === 'blocked'} onClose={() => blocker.reset?.()} maxWidth="xs" fullWidth>
      <DialogTitle>Değişiklikler kaydedilmedi</DialogTitle>
      <DialogContent><DialogContentText>Sayfadan çıkarsanız yaptığınız değişiklikler kaybolur.</DialogContentText></DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button color="inherit" onClick={() => blocker.proceed?.()}>Kaydetmeden çık</Button>
        <Button variant="contained" onClick={() => blocker.reset?.()}>Düzenlemeye dön</Button>
      </DialogActions>
    </Dialog>
  );
}

function ProductForm({ product, initialForm }) {
  const { categories, products, features, update } = useCatalog();
  const { notify } = useFeedback();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const formRef = useRef(null);
  const leaving = useRef(false);

  const isDirty = () => !leaving.current && JSON.stringify(form) !== JSON.stringify(initialForm);

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };
  const textProps = (field) => ({
    fullWidth: true,
    value: form[field],
    onChange: (event) => setField(field, event.target.value),
    error: !!errors[field],
    helperText: errors[field]
  });

  // Hatalı ilk alana götürür
  useEffect(() => {
    if (Object.values(errors).some(Boolean)) formRef.current.querySelector('[aria-invalid="true"]')?.focus();
  }, [errors]);

  // Listeden gelindiyse geri dönmek arama, filtre ve kaydırma yerini korur
  const goToList = () => (state?.fromList ? navigate(-1) : navigate('/admin/products'));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validateForm(form, products, product?._id);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      const body = toProduct(form, features);
      const { data } = product ? await updateItem(product._id, body) : await createItem(body);
      update('products', (list) => (product ? list.map((item) => (item._id === data._id ? data : item)) : [...list, data]));
      notify(product ? 'Değişiklikler kaydedildi' : 'Ürün eklendi');
      leaving.current = true;
      goToList();
    } catch (error) {
      notify(error.message, 'error');
      setSaving(false);
    }
  };

  return (
    <Box component="form" ref={formRef} noValidate onSubmit={handleSubmit}>
      <LeaveGuard active={isDirty} />

      <Section title="Temel bilgiler">
        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 2fr' } }}>
          <TextField label="Ürün kodu (barkod)" required {...textProps('barcode')} />
          <TextField label="Ürün adı" required {...textProps('name')} />
          <CategoryPicker
            categories={categories}
            value={form.categoryId}
            onChange={(id) => setField('categoryId', id)}
            leavesOnly
            required
            error={!!errors.categoryId}
            helperText={errors.categoryId || 'Yazarak arayabilirsiniz'}
            sx={{ gridColumn: '1 / -1' }}
          />
          <TextField label="Açıklama (isteğe bağlı)" multiline minRows={3} {...textProps('description')} sx={{ gridColumn: '1 / -1' }} />
        </Box>
      </Section>

      <Section title="Tedarikçi">
        <SupplierPicker
          value={form.supplierId}
          onChange={(id) => setField('supplierId', id)}
          allowCreate
          label="Tedarikçi (isteğe bağlı)"
          helperText="Ticari unvanı yazarak arayın. Sitede görünmez."
        />
      </Section>

      <Section title="Fiyat">
        <RadioGroup
          aria-label="Fiyat"
          value={form.showPrice ? 'show' : 'ask'}
          onChange={(event) => setField('showPrice', event.target.value === 'show')}
        >
          <FormControlLabel value="ask" control={<Radio />} label={'Sitede “Fiyat sorun” yazsın'} />
          <FormControlLabel value="show" control={<Radio />} label="Fiyatı sitede göster" />
        </RadioGroup>
        {form.showPrice && (
          <TextField
            label="Fiyat"
            {...textProps('price')}
            fullWidth={false}
            sx={{ mt: 1.5, width: 260, maxWidth: '100%' }}
            slotProps={{ htmlInput: { inputMode: 'decimal' }, input: { endAdornment: <InputAdornment position="end">₺</InputAdornment> } }}
          />
        )}
      </Section>

      <Section title="Resimler">
        <ImagesField
          images={form.images}
          onChange={(change) => setForm((prev) => ({ ...prev, images: change(prev.images) }))}
          onUploadingChange={setUploading}
        />
      </Section>

      <Section title="Özellikler">
        <SpecsField features={features} form={form} setForm={setForm} />
      </Section>

      <Box sx={{ position: 'sticky', bottom: 0, zIndex: 2, display: 'flex', justifyContent: 'flex-end', gap: 1.5, py: 1.5, bgcolor: 'background.default', borderTop: 1, borderColor: 'divider' }}>
        <Button color="inherit" size="large" onClick={goToList} disabled={saving}>Vazgeç</Button>
        <Button type="submit" variant="contained" size="large" loading={saving} disabled={uploading}>
          {uploading ? 'Resimler yükleniyor…' : product ? 'Değişiklikleri kaydet' : 'Ürünü ekle'}
        </Button>
      </Box>
    </Box>
  );
}

function ProductEditor({ product, source }) {
  const { features } = useCatalog();
  // Kopyada kod ve resimler boş gelir, çünkü her ürüne özeldir
  const [initialForm] = useState(() => {
    const form = toForm(product || source, features);
    return product ? form : { ...form, barcode: '', images: [] };
  });

  return (
    <>
      <PageHeader
        title={product ? 'Ürünü düzenle' : 'Yeni ürün'}
        description={
          product ? `${product.name} · ${product.barcode}`
            : source && `${source.name} (${source.barcode}) ürününden kopyalandı. Yeni kodu yazıp resimleri ekleyin.`
        }
      >
        {product && (
          <Button color="secondary" startIcon={<OpenInNewIcon />} component="a" href={`/urun/${product._id}`} target="_blank">Sitede gör</Button>
        )}
      </PageHeader>
      <ProductForm product={product} initialForm={initialForm} />
    </>
  );
}

export default function ProductEdit() {
  const { productId } = useParams();
  const [params] = useSearchParams();
  const { products } = useCatalog();
  const byId = (id) => products.find((product) => product._id === id);
  const copyId = params.get('kopya');

  if (productId && !byId(productId)) {
    return (
      <>
        <PageHeader title="Ürün bulunamadı" description="Bu ürün silinmiş olabilir." />
        <Button variant="contained" component={Link} to="/admin/products">Ürünlere dön</Button>
      </>
    );
  }
  return <ProductEditor key={productId || copyId || 'new'} product={byId(productId)} source={byId(copyId)} />;
}
