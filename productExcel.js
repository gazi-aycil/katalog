const XLSX = require('xlsx');
const { findCategoryPath, categoryNames, listLeafPaths } = require('./categoryTree');

const ASK_FOR_PRICE = 'Fiyat Alınız';
const LIST_SEPARATOR = '|';
const HEADERS = ['Barkod', 'Ürün Adı', 'Açıklama', 'Kategori', 'Fiyat', 'Özellikler', 'Resimler', 'Tedarikçi'];
const REQUIRED_HEADERS = ['Barkod', 'Ürün Adı', 'Kategori'];

const pathLabel = (path) => path.map(node => node.name.trim()).join(' > ');
const pathKey = (label) => label.split('>').map(part => part.trim().toLocaleLowerCase('tr')).join('>');
const supplierKey = (name) => name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr');
const splitList = (value) => value.split(LIST_SEPARATOR).map(part => part.trim()).filter(Boolean);

function toBuffer(sheets) {
  const workbook = XLSX.utils.book_new();
  for (const { name, rows, widths } of sheets) {
    const sheet = XLSX.utils.aoa_to_sheet(rows);
    sheet['!cols'] = widths.map(wch => ({ wch }));
    XLSX.utils.book_append_sheet(workbook, sheet, name);
  }
  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
}

const PRODUCT_WIDTHS = [18, 32, 40, 50, 14, 60, 60, 34];

function buildTemplate(categories, suppliers) {
  return toBuffer([
    { name: 'Ürünler', rows: [HEADERS], widths: PRODUCT_WIDTHS },
    {
      name: 'Kategoriler',
      rows: [['Kategori sütununa yazılabilecek değerler'], ...listLeafPaths(categories).map(path => [pathLabel(path)])],
      widths: [70]
    },
    {
      name: 'Tedarikçiler',
      rows: [
        ['Tedarikçi sütununa yazılabilecek değerler'],
        ...suppliers.map(({ tradeName }) => [tradeName]).sort(([a], [b]) => a.localeCompare(b, 'tr'))
      ],
      widths: [50]
    },
    {
      name: 'Yardım',
      rows: [
        ['Sütun', 'Açıklama'],
        ['Barkod', 'Zorunlu. Kayıtlı bir barkod tekrar eklenmez.'],
        ['Ürün Adı', 'Zorunlu.'],
        ['Kategori', 'Zorunlu. "Kategoriler" sayfasındaki bir satırı aynen yazın.'],
        ['Fiyat', `Sayı (ör. 1250,50). Boş bırakılırsa "${ASK_FOR_PRICE}" olur.`],
        ['Özellikler', `Birden fazlaysa ${LIST_SEPARATOR} ile ayırın (ör. Genişlik: 50 cm ${LIST_SEPARATOR} Su Geçirmez).`],
        ['Resimler', `Resim adresleri, birden fazlaysa ${LIST_SEPARATOR} ile ayırın.`],
        ['Tedarikçi', 'İsteğe bağlı. "Tedarikçiler" sayfasındaki ticari unvanı aynen yazın. Sitede görünmez.']
      ],
      widths: [16, 80]
    }
  ]);
}

function buildExport(items, categories, suppliers) {
  const tradeNames = new Map(suppliers.map(supplier => [String(supplier._id), supplier.tradeName]));
  const rows = items.map(item => {
    const path = findCategoryPath(categories, item.categoryId);
    return [
      item.barcode,
      item.name,
      item.description || '',
      path ? pathLabel(path) : item.category,
      item.price,
      (item.specs || []).join(` ${LIST_SEPARATOR} `),
      (item.images || []).join(` ${LIST_SEPARATOR} `),
      tradeNames.get(String(item.supplierId)) || ''
    ];
  });
  return toBuffer([{ name: 'Ürünler', rows: [HEADERS, ...rows], widths: PRODUCT_WIDTHS }]);
}

function parsePrice(value) {
  if (typeof value === 'number') return value >= 0 ? value : null;
  const text = String(value).trim();
  if (text === '' || text === ASK_FOR_PRICE) return ASK_FOR_PRICE;
  return /^\d+([.,]\d{1,2})?$/.test(text) ? Number(text.replace(',', '.')) : null;
}

// Excel'i okur. Dosyanın kendisi geçersizse hata fırlatır, satır hatalarını listeler.
function parseProducts(buffer, categories, suppliers) {
  let sheet;
  try {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    sheet = workbook.Sheets[workbook.SheetNames[0]];
  } catch {
    throw new Error('Excel dosyası okunamadı');
  }

  const [headers = []] = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  const missing = REQUIRED_HEADERS.filter(header => !headers.includes(header));
  if (missing.length > 0) throw new Error(`Eksik sütun: ${missing.join(', ')}`);

  const leafPaths = new Map(listLeafPaths(categories).map(path => [pathKey(pathLabel(path)), path]));
  const suppliersByName = new Map(suppliers.map(supplier => [supplierKey(supplier.tradeName), supplier]));
  const seenBarcodes = new Set();
  const products = [];
  const errors = [];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

  for (const data of rows) {
    const row = data.__rowNum__ + 1; // Excel'de görünen satır numarası
    const text = (header) => String(data[header] ?? '').trim();
    const barcode = text('Barkod');
    const name = text('Ürün Adı');
    const path = leafPaths.get(pathKey(text('Kategori')));
    const price = parsePrice(data['Fiyat'] ?? '');
    const supplierName = text('Tedarikçi');
    const supplier = suppliersByName.get(supplierKey(supplierName));

    let error = null;
    if (!barcode) error = 'Barkod boş';
    else if (!name) error = 'Ürün adı boş';
    else if (seenBarcodes.has(barcode)) error = 'Barkod dosyada birden fazla kez var';
    else if (!path) error = 'Kategori bulunamadı veya alt kategorileri var';
    else if (price === null) error = 'Fiyat geçersiz';
    else if (supplierName && !supplier) error = 'Tedarikçi bulunamadı';

    if (barcode) seenBarcodes.add(barcode);
    if (error) {
      errors.push({ row, error, data });
      continue;
    }

    products.push({
      row,
      data,
      item: {
        barcode,
        name,
        description: text('Açıklama'),
        ...categoryNames(path),
        categoryId: path[path.length - 1]._id,
        price,
        specs: splitList(text('Özellikler')),
        images: splitList(text('Resimler')),
        supplierId: supplier?._id
      }
    });
  }

  return { total: rows.length, products, errors };
}

module.exports = { buildTemplate, buildExport, parseProducts };
