import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Card, IconButton, Link, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/EditOutlined';
import CategoryDialog from '../../components/Admin/CategoryDialog';
import PageHeader from '../../components/Admin/PageHeader';
import CatalogImage from '../../components/Catalog/CatalogImage';
import { useCatalog } from '../../context/CatalogContext';
import { useFeedback } from '../../context/FeedbackContext';
import { createCategory, deleteCategory, getCategoryById, updateCategory } from '../../services/api';
import { countProducts, listCategories, productsOf } from '../../utils/catalog';
import { addChild, editNode, removeNode } from '../../utils/categoryTree';

function CategoryRow({ entry, count, onAdd, onEdit, onDelete }) {
  const { id, path } = entry;
  const { name, imageUrl } = path[path.length - 1];
  const depth = path.length - 1;

  return (
    <Box
      component="li"
      sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, md: 2 }, pl: { xs: 1 + depth * 2, md: 2 + depth * 5 }, pr: { xs: 0.5, md: 2 }, py: 1, borderTop: depth ? 1 : 0, borderColor: 'divider', '&:hover': { bgcolor: '#FBF8F6' } }}
    >
      <CatalogImage src={imageUrl} alt="" width={120} markHeight={26} sx={{ width: depth ? 40 : 52, height: depth ? 40 : 52, borderRadius: 1, flexShrink: 0 }} />
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: depth ? 500 : 700, lineHeight: 1.3, overflowWrap: 'anywhere' }}>{name}</Typography>
        <Typography variant="body2" color="text.secondary">
          {count > 0 ? (
            <Link component={RouterLink} to={`/admin/products?kategori=${id}`} color="inherit">{count} ürün</Link>
          ) : 'Ürün yok'}
          {!imageUrl && ' · Resim yok'}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', flexShrink: 0 }}>
        <Tooltip title="Alt kategori ekle"><IconButton aria-label={`${name} içine alt kategori ekle`} onClick={() => onAdd(entry)}><AddIcon /></IconButton></Tooltip>
        <Tooltip title="Düzenle"><IconButton aria-label={`${name} düzenle`} onClick={() => onEdit(entry)}><EditIcon /></IconButton></Tooltip>
        <Tooltip title="Sil"><IconButton aria-label={`${name} sil`} onClick={() => onDelete(entry)}><DeleteIcon /></IconButton></Tooltip>
      </Box>
    </Box>
  );
}

export default function Categories() {
  const { categories, products, update } = useCatalog();
  const { notify, confirm } = useFeedback();
  const [dialog, setDialog] = useState(null); // { title, category, siblings, save }

  const counts = useMemo(
    () => new Map(listCategories(categories).map(({ id, path }) => [id, countProducts(path[path.length - 1], products)])),
    [categories, products]
  );

  // Sunucu ana kategoriyi ağacıyla birlikte kaydeder. Başka yerde yapılan değişiklik
  // silinmesin diye ağacın son hali alınıp değişiklik onun üstüne uygulanır.
  const saveTree = async (rootId, change) => {
    const { data: current } = await getCategoryById(rootId);
    const { name, imageUrl, subcategories } = change(current);
    const { data: saved } = await updateCategory(rootId, { name, imageUrl, subcategories });
    update('categories', (list) => list.map((root) => (root._id === rootId ? saved : root)));
  };

  const openAddRoot = () => setDialog({
    title: 'Yeni ana kategori',
    siblings: categories,
    save: async (values) => {
      const { data } = await createCategory({ ...values, subcategories: [] });
      update('categories', (list) => [...list, data]);
      notify('Kategori eklendi');
    }
  });

  const openAdd = ({ id, path }) => {
    const parent = path[path.length - 1];
    const ownCount = productsOf(parent, products).length;
    if (ownCount > 0) {
      notify(`${parent.name} içinde ${ownCount} ürün var. Alt kategori açmak için önce bu ürünleri başka bir kategoriye taşıyın.`, 'warning');
      return;
    }
    setDialog({
      title: `${parent.name} içine alt kategori`,
      siblings: parent.subcategories || [],
      save: async (values) => {
        await saveTree(path[0]._id, (root) => addChild(root, id, { ...values, subcategories: [] }));
        notify('Alt kategori eklendi');
      }
    });
  };

  const openEdit = ({ id, path }) => {
    const siblings = path.length > 1 ? path[path.length - 2].subcategories : categories;
    setDialog({
      title: 'Kategoriyi düzenle',
      category: path[path.length - 1],
      siblings: siblings.filter((sibling) => sibling._id !== id),
      save: async (values) => {
        await saveTree(path[0]._id, (root) => editNode(root, id, (node) => ({ ...node, ...values })));
        notify('Kategori kaydedildi');
      }
    });
  };

  const askDelete = ({ id, path }) => {
    const { name, subcategories = [] } = path[path.length - 1];
    const count = counts.get(id);
    if (count > 0) {
      notify(`${name} silinemez, içinde ${count} ürün var. Önce ürünleri silin veya başka bir kategoriye taşıyın.`, 'warning');
      return;
    }
    const childCount = listCategories(subcategories).length;
    confirm({
      title: 'Kategori silinsin mi?',
      text: `${name}${childCount ? ` ve içindeki ${childCount} alt kategori` : ''} siteden kaldırılacak. Bu işlem geri alınamaz.`,
      action: 'Kategoriyi sil',
      onConfirm: async () => {
        if (path.length === 1) {
          await deleteCategory(id);
          update('categories', (list) => list.filter((root) => root._id !== id));
        } else {
          await saveTree(path[0]._id, (root) => removeNode(root, id));
        }
        notify('Kategori silindi');
      }
    });
  };

  return (
    <Box sx={{ pb: 6 }}>
      <PageHeader title="Kategoriler" description="Ürünler, altında başka kategori bulunmayan kategorilere eklenir.">
        <Button variant="contained" startIcon={<AddIcon />} onClick={openAddRoot}>Ana kategori</Button>
      </PageHeader>

      {categories.length === 0 && <Typography color="text.secondary">Henüz kategori yok. İlk ana kategoriyi ekleyin.</Typography>}
      {categories.map((root) => (
        <Card key={root._id} component="ul" sx={{ m: 0, mb: 1.5, p: 0, listStyle: 'none' }}>
          {listCategories([root]).map((entry) => (
            <CategoryRow key={entry.id} entry={entry} count={counts.get(entry.id)} onAdd={openAdd} onEdit={openEdit} onDelete={askDelete} />
          ))}
        </Card>
      ))}

      {dialog && (
        <CategoryDialog
          title={dialog.title}
          category={dialog.category}
          siblings={dialog.siblings}
          onSave={dialog.save}
          onClose={() => setDialog(null)}
        />
      )}
    </Box>
  );
}
