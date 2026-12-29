import { useState } from 'react';
import { Alert, Box, Button, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import PageHeader from '../../components/Admin/PageHeader';
import { useCatalog } from '../../context/CatalogContext';
import { useFeedback } from '../../context/FeedbackContext';
import { exportProducts, exportProductsTemplate, importProductsExcel } from '../../services/api';
import { loadCatalog } from '../../services/catalogApi';

const MAX_SIZE_MB = 20;

const saveFile = (blob, name) => {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const Step = ({ number, title, text, children }) => (
  <Box component="li" sx={{ display: 'flex', gap: 2, py: 2, borderTop: 1, borderColor: 'divider' }}>
    <Box aria-hidden sx={{ width: 32, height: 32, borderRadius: '50%', bgcolor: 'secondary.main', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, flexShrink: 0 }}>{number}</Box>
    <Box>
      <Typography component="h3" sx={{ fontWeight: 700, lineHeight: '32px' }}>{title}</Typography>
      <Typography color="text.secondary" sx={{ mb: children ? 1.5 : 0 }}>{text}</Typography>
      {children}
    </Box>
  </Box>
);

function ImportResult({ results }) {
  const { success, errors } = results;
  return (
    <Box sx={{ mt: 2 }} role="status">
      <Alert severity={errors.length === 0 ? 'success' : 'warning'}>
        {success > 0 ? `${success} ürün eklendi.` : 'Yeni ürün eklenmedi.'}
        {errors.length > 0 && ` ${errors.length} satır eklenmedi. Aşağıdaki satırları düzeltip dosyayı yeniden yükleyebilirsiniz; eklenmiş ürünler ikinci kez eklenmez.`}
      </Alert>
      {errors.length > 0 && (
        <TableContainer sx={{ mt: 1, maxHeight: 420 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow><TableCell>Satır</TableCell><TableCell>Ürün</TableCell><TableCell>Neden eklenmedi</TableCell></TableRow>
            </TableHead>
            <TableBody>
              {errors.map(({ row, error, data }) => (
                <TableRow key={row}>
                  <TableCell>{row}</TableCell>
                  <TableCell>{[data['Barkod'], data['Ürün Adı']].filter(Boolean).join(' · ') || '-'}</TableCell>
                  <TableCell>{error}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}

export default function ExcelImport() {
  const { update } = useCatalog();
  const { notify } = useFeedback();
  const [busy, setBusy] = useState(null); // 'template' | 'import' | 'export'
  const [results, setResults] = useState(null);

  const run = async (name, action) => {
    setBusy(name);
    try {
      await action();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy(null);
    }
  };

  const downloadTemplate = () => run('template', async () => saveFile((await exportProductsTemplate()).data, 'urun-sablonu.xlsx'));
  const downloadProducts = () => run('export', async () => {
    const date = new Date().toLocaleDateString('sv'); // 2026-01-31
    saveFile((await exportProducts()).data, `urunler-${date}.xlsx`);
  });

  const handleFile = (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    if (!/\.xlsx?$/i.test(file.name)) return notify('Yalnızca Excel dosyası (.xlsx veya .xls) yükleyebilirsiniz.', 'error');
    if (file.size > MAX_SIZE_MB * 1024 * 1024) return notify(`Dosya ${MAX_SIZE_MB} MB’tan büyük olamaz.`, 'error');

    setResults(null);
    run('import', async () => {
      const { data } = await importProductsExcel(file);
      setResults(data.results);
      if (data.results.success > 0) {
        const { products } = await loadCatalog();
        update('products', () => products);
      }
    });
  };

  return (
    <Box sx={{ pb: 6 }}>
      <PageHeader title="Excel ile ekle" description="Çok sayıda yeni ürünü tek seferde ekleyin. Kayıtlı ürünler değişmez." />

      <Card sx={{ px: { xs: 2, md: 3 }, py: 1 }}>
        <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', '& > li:first-of-type': { borderTop: 0 } }}>
          <Step number={1} title="Şablonu indirin" text="Sütunları hazır, boş bir Excel dosyasıdır. Kategori listesi ve açıklamalar da içindedir.">
            <Button variant="outlined" color="secondary" startIcon={<DownloadIcon />} onClick={downloadTemplate} loading={busy === 'template'} disabled={!!busy}>Şablonu indir</Button>
          </Step>
          <Step number={2} title="Ürünleri yazın" text="Her satıra bir ürün yazın. Barkod, ürün adı ve kategori zorunludur. Fiyatı boş bırakırsanız sitede “Fiyat sorun” yazar." />
          <Step number={3} title="Dosyayı yükleyin" text="Hatalı satır varsa atlanır ve nedeni gösterilir, diğerleri eklenir.">
            <Button component="label" variant="contained" startIcon={<UploadIcon />} loading={busy === 'import'} disabled={!!busy}>
              Excel dosyasını seç
              <input type="file" accept=".xlsx,.xls" hidden onChange={handleFile} />
            </Button>
          </Step>
        </Box>
        {results && <Box sx={{ pb: 2 }}><ImportResult results={results} /></Box>}
      </Card>

      <Card sx={{ p: { xs: 2, md: 3 }, mt: 2 }}>
        <Typography variant="h6" component="h2">Ürün listesini indir</Typography>
        <Typography color="text.secondary" sx={{ mb: 1.5 }}>Kayıtlı bütün ürünleri Excel dosyası olarak bilgisayarınıza kaydeder.</Typography>
        <Button variant="outlined" color="secondary" startIcon={<DownloadIcon />} onClick={downloadProducts} loading={busy === 'export'} disabled={!!busy}>Ürünleri indir</Button>
      </Card>
    </Box>
  );
}
