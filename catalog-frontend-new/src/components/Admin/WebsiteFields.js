import { useId, useState } from 'react';
import {
  Autocomplete, Box, Button, Collapse, FormControlLabel, FormHelperText, IconButton, InputAdornment, Link, Switch, TextField, Tooltip, Typography
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import DownIcon from '@mui/icons-material/ArrowDownward';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import UpIcon from '@mui/icons-material/ArrowUpward';
import UploadIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import CatalogImage from '../Catalog/CatalogImage';
import { useCatalog } from '../../context/CatalogContext';
import { useFeedback } from '../../context/FeedbackContext';
import { uploadImages } from '../../services/api';
import { EMPTY_ITEMS } from '../../siteDefaults';
import { getAt, pagePath, sitePages } from '../../utils/siteContent';

// Bütün alanlar aynı özellikleri alır:
//   field: websiteSections.js'teki tarifi, path: içerikteki tam yeri
//   form: { content, errors, setValue(path, value), setUploading(bool) }

const wide = { gridColumn: '1 / -1' };

function TextInput({ field, path, form }) {
  const error = form.errors[path];
  const long = field.type === 'long';
  return (
    <TextField
      label={field.label}
      required={field.required}
      placeholder={field.placeholder}
      multiline={long}
      minRows={long ? field.rows || 2 : undefined}
      value={getAt(form.content, path)}
      onChange={(event) => form.setValue(path, event.target.value)}
      error={!!error}
      helperText={error || field.help}
      fullWidth
    />
  );
}

function LinkInput({ field, path, form }) {
  const pages = sitePages(form.content);
  const error = form.errors[path];
  return (
    <Autocomplete
      freeSolo
      options={pages.map(({ to }) => to)}
      filterOptions={(options) => options}
      inputValue={getAt(form.content, path)}
      onInputChange={(_, value, reason) => reason !== 'reset' && form.setValue(path, value)}
      onChange={(_, value) => form.setValue(path, value || '')}
      value={null}
      renderOption={({ key, ...props }, to) => (
        <Box component="li" key={key} {...props} sx={{ justifyContent: 'space-between !important', gap: 2 }}>
          {pages.find((page) => page.to === to)?.label}
          <Typography component="span" variant="body2" color="text.secondary">{to}</Typography>
        </Box>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={field.label}
          required={field.required}
          error={!!error}
          helperText={error || pages.find(({ to }) => to === getAt(form.content, path))?.label || field.help}
        />
      )}
    />
  );
}

function SwitchInput({ field, path, form }) {
  return (
    <FormControlLabel
      control={<Switch checked={getAt(form.content, path)} onChange={(event) => form.setValue(path, event.target.checked)} />}
      label={field.label}
    />
  );
}

function ColorInput({ field, path, form }) {
  const value = getAt(form.content, path);
  const valid = /^#[0-9a-f]{6}$/i.test(value);
  const error = form.errors[path];
  return (
    <TextField
      label={field.label}
      value={value}
      onChange={(event) => form.setValue(path, event.target.value)}
      error={!!error}
      helperText={error || field.help}
      fullWidth
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Box
                component="input"
                type="color"
                aria-label="Renk seç"
                value={valid ? value : '#000000'}
                onChange={(event) => form.setValue(path, event.target.value.toUpperCase())}
                sx={{ width: 40, height: 32, p: 0, border: 0, bgcolor: 'transparent', cursor: 'pointer' }}
              />
            </InputAdornment>
          ),
          endAdornment: value.toUpperCase() !== '#DD4F14' && <Button size="small" onClick={() => form.setValue(path, '#DD4F14')} sx={{ flexShrink: 0 }}>Logo rengi</Button>
        }
      }}
    />
  );
}

function AreasInput({ field, path, form }) {
  const { features } = useCatalog();
  const value = getAt(form.content, path);
  const error = form.errors[path];
  // Panelden silinmiş bir kullanım alanı seçili kaldıysa listede yine görünür
  const options = [...new Set([...features.filter(({ type }) => type === 'usage_area').map(({ name }) => name.trim()), ...value])];
  return (
    <Autocomplete
      multiple
      disableCloseOnSelect
      options={options}
      value={value}
      onChange={(_, next) => form.setValue(path, next)}
      noOptionsText="Kullanım alanı bulunamadı"
      renderInput={(params) => <TextField {...params} label={field.label} error={!!error} helperText={error || field.help} />}
    />
  );
}

function ImageInput({ field, path, form }) {
  const { notify } = useFeedback();
  const [uploading, setUploading] = useState(false);
  const value = getAt(form.content, path);

  const handleFile = async (event) => {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    form.setUploading(true);
    try {
      const [url] = await uploadImages([file]);
      form.setValue(path, url);
    } catch (error) {
      notify(`Görsel yüklenemedi. ${error.message}`, 'error');
    } finally {
      setUploading(false);
      form.setUploading(false);
    }
  };

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{field.label}</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
        {value && <CatalogImage src={value} alt="Seçili görsel" width={400} sx={{ width: 200, aspectRatio: '3 / 2', borderRadius: 1 }} />}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Button component="label" variant="outlined" color="secondary" startIcon={<UploadIcon />} loading={uploading} loadingPosition="start">
            {value ? 'Görseli değiştir' : 'Görsel ekle'}
            <input type="file" accept="image/*" hidden onChange={handleFile} />
          </Button>
          {value && <Button color="inherit" onClick={() => form.setValue(path, '')} disabled={uploading}>Kaldır</Button>}
        </Box>
      </Box>
    </Box>
  );
}

const move = (list, from, to) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

function MoveButtons({ name, index, count, onMove }) {
  return (
    <>
      <IconButton size="small" aria-label={`${name}: yukarı taşı`} disabled={index === 0} onClick={() => onMove(index, index - 1)}><UpIcon fontSize="small" /></IconButton>
      <IconButton size="small" aria-label={`${name}: aşağı taşı`} disabled={index === count - 1} onClick={() => onMove(index, index + 1)}><DownIcon fontSize="small" /></IconButton>
    </>
  );
}

const rowSx = { border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: 'background.paper' };

// Sabit kayıtlar: yalnızca sırası ve görünürlüğü değişir
function OrderInput({ field, path, form }) {
  const items = getAt(form.content, path);
  return (
    <Box sx={{ display: 'grid', gap: 1 }}>
      {items.map(({ id, visible }, index) => (
        <Box key={id} sx={{ ...rowSx, display: 'flex', alignItems: 'center', gap: 0.5, pl: 2, pr: 1, py: 0.5 }}>
          <Typography sx={{ flexGrow: 1, fontWeight: 600, color: visible ? 'text.primary' : 'text.secondary' }}>{field.names[id]}</Typography>
          <MoveButtons name={field.names[id]} index={index} count={items.length} onMove={(from, to) => form.setValue(path, move(items, from, to))} />
          <Switch checked={visible} onChange={(event) => form.setValue(`${path}.${index}.visible`, event.target.checked)} slotProps={{ input: { 'aria-label': `${field.names[id]}: göster` } }} />
        </Box>
      ))}
    </Box>
  );
}

function ListInput({ field, path, form }) {
  const { confirm } = useFeedback();
  const [openIndex, setOpenIndex] = useState(null);
  const id = useId();
  const items = getAt(form.content, path);
  const hasError = (index) => Object.keys(form.errors).some((key) => key.startsWith(`${path}.${index}.`));

  const handleMove = (from, to) => {
    form.setValue(path, move(items, from, to));
    if (openIndex === from) setOpenIndex(to);
    else if (openIndex === to) setOpenIndex(from);
  };
  const handleAdd = () => {
    // Listenin şablonu, araya giren sıra numaraları çıkarılmış yoluyla bulunur
    form.setValue(path, [...items, EMPTY_ITEMS[path.replace(/\.\d+/g, '')]]);
    setOpenIndex(items.length);
  };
  const askDelete = (index, name) => confirm({
    title: 'Listeden çıkarılsın mı?',
    text: `${name} listeden çıkarılacak. Kaydedip yayınlayana kadar sitede kalır.`,
    action: 'Çıkar',
    onConfirm: () => {
      form.setValue(path, items.filter((_, i) => i !== index));
      setOpenIndex(null);
    }
  });

  return (
    <Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1 }}>
        {items.map((item, index) => {
          const name = item[field.nameKey] || 'Adsız';
          // Hatalı kayıt, hatası görünsün diye açık durur
          const open = openIndex === index || hasError(index);
          return (
            <Box key={index} sx={{ ...rowSx, ...(hasError(index) && { borderColor: 'error.main' }) }}>
              <Box sx={{ display: 'flex', alignItems: 'center', pr: 1 }}>
                <Button
                  color="inherit"
                  aria-expanded={open}
                  aria-controls={`${id}-${index}`}
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  startIcon={<ExpandMoreIcon sx={{ transform: open ? 'none' : 'rotate(-90deg)', transition: 'transform .2s' }} />}
                  sx={{ flexGrow: 1, minWidth: 0, justifyContent: 'flex-start', textAlign: 'left', py: 1.25, pl: 2, overflowWrap: 'anywhere', color: item.visible === false ? 'text.secondary' : 'text.primary' }}
                >
                  {name}{item.visible === false && ' (gizli)'}
                </Button>
                <MoveButtons name={name} index={index} count={items.length} onMove={handleMove} />
                <Tooltip title="Çıkar"><IconButton size="small" aria-label={`${name}: listeden çıkar`} onClick={() => askDelete(index, name)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
              </Box>
              <Collapse in={open} unmountOnExit id={`${id}-${index}`}>
                <Box sx={{ p: 2, pt: 1 }}>
                  {field.pagePath && item.slug && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Adresi: <Link href={pagePath(item)} target="_blank">{pagePath(item)}</Link>
                    </Typography>
                  )}
                  <FieldGrid fields={field.fields} basePath={`${path}.${index}`} form={form} />
                </Box>
              </Collapse>
            </Box>
          );
        })}
      </Box>
      {items.length === 0 && <FormHelperText sx={{ mb: 1 }}>Henüz bir şey eklenmedi.</FormHelperText>}
      <Button startIcon={<AddIcon />} onClick={handleAdd} sx={{ mt: 1 }}>{field.add}</Button>
    </Box>
  );
}

const INPUTS = { text: TextInput, long: TextInput, link: LinkInput, switch: SwitchInput, color: ColorInput, areas: AreasInput, image: ImageInput, order: OrderInput, list: ListInput };
const LABELED = ['list', 'order'];

export function FieldGrid({ fields, basePath = '', form }) {
  return (
    <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' } }}>
      {fields.map((field) => {
        const Input = INPUTS[field.type || 'text'];
        const labeled = LABELED.includes(field.type);
        return (
          <Box key={field.path} role={labeled ? 'group' : undefined} aria-label={labeled ? field.label : undefined} sx={field.half ? undefined : wide}>
            {labeled && basePath && <Typography sx={{ fontWeight: 700, mb: 1 }}>{field.label}</Typography>}
            <Input field={field} path={basePath ? `${basePath}.${field.path}` : field.path} form={form} />
          </Box>
        );
      })}
    </Box>
  );
}
