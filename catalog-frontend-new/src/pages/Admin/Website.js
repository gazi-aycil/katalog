import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Box, Button, Card, Skeleton, Tab, Tabs, Typography } from '@mui/material';
import HistoryIcon from '@mui/icons-material/History';
import PreviewIcon from '@mui/icons-material/VisibilityOutlined';
import LeaveGuard from '../../components/Admin/LeaveGuard';
import PageHeader from '../../components/Admin/PageHeader';
import VersionsDialog from '../../components/Admin/VersionsDialog';
import { FieldGrid } from '../../components/Admin/WebsiteFields';
import { SECTIONS, sectionHasError } from '../../components/Admin/websiteSections';
import { useFeedback } from '../../context/FeedbackContext';
import { getSiteContent, saveSiteContent } from '../../services/api';
import { mergeContent, pagePath, prepareContent, setAt, validateContent } from '../../utils/siteContent';
import { openPreview } from '../../utils/sitePreview';

function WebsiteForm({ initial }) {
  const { notify } = useFeedback();
  const [params, setParams] = useSearchParams();
  const [saved, setSaved] = useState(initial); // { version, content }: yayındaki hâl
  const [content, setContent] = useState(initial.content);
  const [errors, setErrors] = useState({});
  const [failedTries, setFailedTries] = useState(0);
  const [saving, setSaving] = useState(false);
  const [uploads, setUploads] = useState(0);
  const [versionsOpen, setVersionsOpen] = useState(false);
  const formRef = useRef(null);

  const section = SECTIONS.find(({ id }) => id === params.get('bolum')) || SECTIONS[0];
  const openSection = (id) => setParams({ bolum: id }, { replace: true });
  const dirty = useMemo(() => JSON.stringify(content) !== JSON.stringify(saved.content), [content, saved]);
  const isDirty = useCallback(() => dirty, [dirty]);
  const closeVersions = useCallback(() => setVersionsOpen(false), []);

  const setValue = useCallback((path, value) => {
    setContent((current) => setAt(current, path, value));
    // Listede sıra değişince eski hata yanlış kayıtta kalmasın diye altındakiler de silinir
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== path && !key.startsWith(`${path}.`))));
  }, []);
  const setUploading = useCallback((active) => setUploads((count) => count + (active ? 1 : -1)), []);
  const form = { content, errors, setValue, setUploading };

  // Hatalı ilk alana götürür
  useEffect(() => {
    if (failedTries > 0) formRef.current.querySelector('[aria-invalid="true"]')?.focus();
  }, [failedTries]);

  // Bilerek <form> değil: bir alanda Enter'a basmak siteyi yanlışlıkla yayınlamasın
  const handlePublish = async () => {
    const found = validateContent(content);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const target = sectionHasError(section, found) ? section : SECTIONS.find((item) => sectionHasError(item, found));
      if (target && target !== section) openSection(target.id);
      setFailedTries((count) => count + 1);
      notify(`Yayınlanmadı. ${target ? `“${target.label}” bölümünde` : 'Formda'} düzeltilmesi gereken alan var.`, 'error');
      return;
    }

    setSaving(true);
    try {
      const result = await saveSiteContent(prepareContent(content), saved.version);
      const next = { version: result.version, content: mergeContent(result.content) };
      setSaved(next);
      setContent(next.content);
      notify('Değişiklikler yayınlandı');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePreview = () => {
    const draft = prepareContent(content);
    const lastPage = section.id === 'ek-sayfalar' && draft.pages[draft.pages.length - 1];
    openPreview(draft, lastPage ? pagePath(lastPage) : section.preview);
  };

  const handlePick = (picked) => {
    setContent(mergeContent(picked));
    setErrors({});
    notify('Sürüm yüklendi. Siteye geçirmek için kaydedip yayınlayın.', 'info');
  };

  return (
    <Box ref={formRef}>
      <LeaveGuard active={isDirty} />
      <PageHeader title="Web sitesi" description="Sitedeki yazıları, görselleri, menüyü ve sayfaları buradan değiştirin. Ürünler ve ürün grupları kendi bölümlerinden yönetilir.">
        <Button color="secondary" startIcon={<HistoryIcon />} onClick={() => setVersionsOpen(true)}>Önceki sürümler</Button>
      </PageHeader>

      <Tabs value={section.id} onChange={(_, id) => openSection(id)} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile aria-label="Site bölümleri" sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>
        {SECTIONS.map((item) => (
          <Tab key={item.id} value={item.id} label={item.label} sx={{ textTransform: 'none', fontWeight: 700, ...(sectionHasError(item, errors) && { color: 'error.main' }) }} />
        ))}
      </Tabs>

      <Box key={section.id} role="tabpanel" aria-label={section.label}>
        {section.groups.map((group) => (
          <Card key={group.title} component="section" sx={{ p: { xs: 2, md: 3 }, mb: 2 }}>
            <Typography variant="h6" component="h2">{group.title}</Typography>
            {group.text && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{group.text}</Typography>}
            <Box sx={{ mt: 2 }}><FieldGrid fields={group.fields} form={form} /></Box>
          </Card>
        ))}
      </Box>

      <Box sx={{ position: 'sticky', bottom: 0, zIndex: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', gap: 1.5, py: 1.5, bgcolor: 'background.default', borderTop: 1, borderColor: 'divider' }}>
        <Typography role="status" variant="body2" color="text.secondary" sx={{ mr: 'auto' }}>{dirty ? 'Yayınlanmamış değişiklikler var' : 'Site güncel'}</Typography>
        <Button color="secondary" startIcon={<PreviewIcon />} onClick={handlePreview} disabled={uploads > 0}>Önizle</Button>
        <Button variant="contained" size="large" onClick={handlePublish} loading={saving} disabled={!dirty || uploads > 0}>
          {uploads > 0 ? 'Görsel yükleniyor…' : 'Kaydet ve yayınla'}
        </Button>
      </Box>

      {versionsOpen && <VersionsDialog onPick={handlePick} onClose={closeVersions} />}
    </Box>
  );
}

export default function Website() {
  const [initial, setInitial] = useState(null); // null: yükleniyor
  const [loadError, setLoadError] = useState('');

  const load = useCallback(async () => {
    setLoadError('');
    try {
      const { version, content } = await getSiteContent();
      setInitial({ version, content: mergeContent(content) });
    } catch (error) {
      setLoadError(error.message);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  if (initial) return <WebsiteForm initial={initial} />;
  return (
    <>
      <PageHeader title="Web sitesi" />
      {loadError ? (
        <Card sx={{ p: 5, textAlign: 'center' }} role="alert">
          <Typography sx={{ mb: 2 }}>Site içeriği yüklenemedi. {loadError}</Typography>
          <Button variant="contained" onClick={load}>Tekrar dene</Button>
        </Card>
      ) : <Skeleton variant="rounded" height={320} />}
    </>
  );
}
