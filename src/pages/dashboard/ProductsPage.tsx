import React, { useMemo, useState } from 'react';
import { Edit3, GitCompare, LayoutGrid, List, Package, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge, EmptyState, Modal, ProductVisual, Sparkline } from '../../components/ui/Primitives';
import { Product, ProductCategory } from '../../types';
import { formatMoney } from '../../utils/format';
import { translateCategory } from '../../i18n/translations';

const CATEGORIES: ProductCategory[] = [
  'Audio & Wearables',
  'Computing & Peripherals',
  'Power & Charging',
  'Smart Home',
  'Office Equipment',
];

const VISUAL_TYPES: Product['visualType'][] = [
  'headphones',
  'keyboard',
  'power',
  'purifier',
  'monitor',
  'ssd',
  'mouse',
  'lamp',
  'scale',
  'printer',
];

export const ProductsPage: React.FC = () => {
  const {
    lang,
    t,
    products,
    offers,
    suppliers,
    currency,
    addProduct,
    updateProduct,
    deleteProduct,
    navigateTo,
  } = useApp();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [view, setView] = useState<'table' | 'grid'>('table');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [cat, setCat] = useState<ProductCategory>('Audio & Wearables');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [monthlyVolume, setMonthlyVolume] = useState('40');
  const [stockLevel, setStockLevel] = useState('25');
  const [visualType, setVisualType] = useState<Product['visualType']>('headphones');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const mQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      const mC = category === 'All' || p.category === category;
      return mQ && mC;
    });
  }, [products, search, category]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setSku(`PW-NEW-${Math.floor(100 + Math.random() * 899)}`);
    setCat('Audio & Wearables');
    setPurchasePrice('');
    setSellingPrice('');
    setMonthlyVolume('40');
    setStockLevel('25');
    setVisualType('headphones');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setName(p.name);
    setSku(p.sku);
    setCat(p.category);
    setPurchasePrice(String(p.currentPurchasePrice));
    setSellingPrice(String(p.sellingPrice));
    setMonthlyVolume(String(p.monthlyVolume));
    setStockLevel(String(p.stockLevel));
    setVisualType(p.visualType);
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pPrice = Number(purchasePrice);
    const sPrice = Number(sellingPrice);
    const mVol = Number(monthlyVolume) || 10;
    const stock = Number(stockLevel) || 0;

    if (!name.trim() || !sku.trim()) {
      setError(lang === 'uz' ? 'Mahsulot nomi va SKU majburiy.' : 'Product name and SKU are required.');
      return;
    }
    if (!Number.isFinite(pPrice) || pPrice <= 0 || !Number.isFinite(sPrice) || sPrice <= 0) {
      setError(
        lang === 'uz'
          ? 'Xarid va sotuv narxlari musbat son bo‘lishi kerak.'
          : 'Purchase and selling prices must be valid positive numbers.'
      );
      return;
    }

    if (editing) {
      updateProduct(editing.id, {
        name: name.trim(),
        sku: sku.trim().toUpperCase(),
        category: cat,
        previousPurchasePrice: editing.currentPurchasePrice,
        currentPurchasePrice: pPrice,
        sellingPrice: sPrice,
        monthlyVolume: mVol,
        stockLevel: stock,
        visualType,
      });
    } else {
      addProduct({
        name: name.trim(),
        sku: sku.trim().toUpperCase(),
        category: cat,
        currentPurchasePrice: pPrice,
        previousPurchasePrice: Math.round(pPrice * 1.04),
        sellingPrice: sPrice,
        monthlyVolume: mVol,
        stockLevel: stock,
        visualType,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#20D6C7]">
            {t('prodTag')}
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {t('prodTitle')}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#929BAD]">{t('prodSub')}</p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="pw-btn-primary inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#20D6C7] px-4 py-2 text-xs font-semibold text-[#080B12]"
        >
          <Plus size={15} />
          {t('addProduct')}
        </button>
      </div>

      <div className="pw-panel rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-1 flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#929BAD]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchProdSku')}
              className="w-full rounded-lg border border-white/10 bg-[#151E2B] pl-9 pr-3 py-2 text-xs text-[#F5F7FA] placeholder:text-[#929BAD]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as 'All' | ProductCategory)}
            className="rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-xs text-[#F5F7FA]"
          >
            <option value="All">{translateCategory('All', lang)}</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {translateCategory(c, lang)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 self-end sm:self-auto rounded-lg border border-white/10 bg-[#0D131F] p-1">
          <button
            type="button"
            onClick={() => setView('table')}
            className={`rounded p-1.5 ${view === 'table' ? 'bg-[#151E2B] text-[#20D6C7]' : 'text-[#929BAD]'}`}
          >
            <List size={15} />
          </button>
          <button
            type="button"
            onClick={() => setView('grid')}
            className={`rounded p-1.5 ${view === 'grid' ? 'bg-[#151E2B] text-[#20D6C7]' : 'text-[#929BAD]'}`}
          >
            <LayoutGrid size={15} />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Package size={20} />}
          title={lang === 'uz' ? 'Mahsulot topilmadi' : 'No products found'}
          description={lang === 'uz' ? "Yangi mahsulot qo'shing yoki filtrni tozalang." : 'Add a product or clear filters.'}
          action={
            <button
              type="button"
              onClick={openCreate}
              className="rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white"
            >
              {t('addProduct')}
            </button>
          }
        />
      ) : view === 'table' ? (
        <div className="pw-panel rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#0D131F] text-[10px] uppercase tracking-wider text-[#929BAD]">
                  <th className="px-4 py-3">{t('colProduct')}</th>
                  <th className="px-4 py-3">{t('colCategory')}</th>
                  <th className="px-4 py-3 text-right">{t('colPurchaseCost')}</th>
                  <th className="px-4 py-3 text-right">{t('colSellingPrice')}</th>
                  <th className="px-4 py-3 text-right">{t('colMargin')}</th>
                  <th className="px-4 py-3 text-center">{t('colTrend14d')}</th>
                  <th className="px-4 py-3 text-center">{t('colSuppliers')}</th>
                  <th className="px-4 py-3 text-right">{t('colActions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filtered.map((p) => {
                  const margin =
                    p.sellingPrice > 0
                      ? ((p.sellingPrice - p.currentPurchasePrice) / p.sellingPrice) * 100
                      : 0;
                  const linkedCount = offers.filter((o) => o.productId === p.id).length;
                  return (
                    <tr
                      key={p.id}
                      onClick={() => setDetailProduct(p)}
                      className="cursor-pointer hover:bg-white/[0.025] transition-colors"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <ProductVisual type={p.visualType} size="sm" />
                          <div>
                            <div className="font-semibold text-[#F5F7FA]">{p.name}</div>
                            <div className="font-mono text-[10px] text-[#929BAD]">{p.sku}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[#929BAD]">{translateCategory(p.category, lang)}</td>
                      <td className="px-4 py-3.5 text-right font-mono text-[#F5F7FA] whitespace-nowrap">
                        {formatMoney(p.currentPurchasePrice, currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-[#F5F7FA] whitespace-nowrap">
                        {formatMoney(p.sellingPrice, currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <Badge variant={margin >= 30 ? 'positive' : margin >= 20 ? 'cyan' : 'warning'}>
                          {margin.toFixed(1)}%
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-center">
                          <Sparkline
                            data={p.history.slice(-14).map((h) => h.bestSupplier)}
                            color="#20D6C7"
                            width={66}
                            height={22}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center font-mono text-[#929BAD]">
                        {linkedCount}
                      </td>
                      <td
                        className="px-4 py-3.5 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => navigateTo('comparison', { productId: p.id })}
                            className="rounded p-1.5 text-[#929BAD] hover:bg-white/[0.08] hover:text-[#20D6C7]"
                            title={t('compareOffers')}
                          >
                            <GitCompare size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="rounded p-1.5 text-[#929BAD] hover:bg-white/[0.08] hover:text-white"
                            title={t('edit')}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                            className="rounded p-1.5 text-[#929BAD] hover:bg-[#FF647C]/15 hover:text-[#FF647C]"
                            title={t('delete')}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => {
            const margin =
              p.sellingPrice > 0
                ? ((p.sellingPrice - p.currentPurchasePrice) / p.sellingPrice) * 100
                : 0;
            const linkedCount = offers.filter((o) => o.productId === p.id).length;
            return (
              <div
                key={p.id}
                onClick={() => setDetailProduct(p)}
                className="cursor-pointer pw-panel rounded-xl p-5 hover:border-white/20 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <ProductVisual type={p.visualType} size="md" />
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#F5F7FA] truncate">{p.name}</h3>
                      <p className="font-mono text-[11px] text-[#929BAD]">{p.sku}</p>
                    </div>
                  </div>
                  <Badge variant="positive">{margin.toFixed(1)}%</Badge>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-[#080B12]/70 border border-white/[0.06] p-3 text-xs">
                  <div>
                    <span className="text-[10px] text-[#929BAD]">{t('colPurchaseCost')}</span>
                    <div className="font-mono font-semibold text-[#F5F7FA] mt-0.5">
                      {formatMoney(p.currentPurchasePrice, currency)}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#929BAD]">{t('colSellingPrice')}</span>
                    <div className="font-mono font-semibold text-[#20D6C7] mt-0.5">
                      {formatMoney(p.sellingPrice, currency)}
                    </div>
                  </div>
                </div>

                <div
                  className="mt-4 flex items-center justify-between pt-3 border-t border-white/[0.06]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-[11px] text-[#929BAD]">
                    {linkedCount} {lang === 'uz' ? 'ta yetkazib beruvchi' : 'linked suppliers'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="rounded-md bg-white/[0.06] px-2.5 py-1 text-[11px] text-[#F5F7FA]"
                    >
                      {t('edit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(p.id)}
                      className="rounded-md bg-[#FF647C]/12 px-2.5 py-1 text-[11px] text-[#FF647C]"
                    >
                      {t('delete')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(detailProduct)}
        onClose={() => setDetailProduct(null)}
        title={detailProduct?.name ?? ''}
        subtitle={
          detailProduct
            ? `${detailProduct.sku} · ${translateCategory(detailProduct.category, lang)}`
            : ''
        }
        maxWidth="max-w-xl"
      >
        {detailProduct && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-lg bg-[#151E2B] p-3">
                <div className="text-[10px] text-[#929BAD]">{t('colPurchaseCost')}</div>
                <div className="mt-1 font-mono text-sm font-bold text-[#F5F7FA]">
                  {formatMoney(detailProduct.currentPurchasePrice, currency)}
                </div>
              </div>
              <div className="rounded-lg bg-[#151E2B] p-3">
                <div className="text-[10px] text-[#929BAD]">{t('colSellingPrice')}</div>
                <div className="mt-1 font-mono text-sm font-bold text-[#20D6C7]">
                  {formatMoney(detailProduct.sellingPrice, currency)}
                </div>
              </div>
              <div className="rounded-lg bg-[#151E2B] p-3">
                <div className="text-[10px] text-[#929BAD]">
                  {lang === 'uz' ? 'Qoldiq / Oylik' : 'Stock / Monthly'}
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-[#F5F7FA]">
                  {detailProduct.stockLevel} / {detailProduct.monthlyVolume}
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#929BAD] mb-2">
                {t('colSuppliers')}
              </h4>
              <div className="space-y-2">
                {offers
                  .filter((o) => o.productId === detailProduct.id)
                  .map((o) => {
                    const sup = suppliers.find((s) => s.id === o.supplierId);
                    return (
                      <div
                        key={o.id}
                        className="flex items-center justify-between rounded-lg bg-[#151E2B]/70 border border-white/[0.06] px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-[#F5F7FA]">{sup?.name}</div>
                          <div className="text-[11px] text-[#929BAD]">
                            MOQ {o.minOrderQty} · {t('colDelivery')} {formatMoney(o.deliveryCost, currency)}
                          </div>
                        </div>
                        <div className="font-mono font-bold text-[#20D6C7]">
                          {formatMoney(o.unitPrice, currency)}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const id = detailProduct.id;
                  setDetailProduct(null);
                  navigateTo('comparison', { productId: id });
                }}
                className="rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white"
              >
                {t('compareOffers')}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `${t('edit')} — ${editing.name}` : t('addProduct')}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-[#FF647C]/15 border border-[#FF647C]/30 px-3 py-2 text-xs text-[#FF647C]">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs text-[#929BAD] mb-1">
              {lang === 'uz' ? 'Mahsulot nomi *' : 'Product Name *'}
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Masalan: Studiya Mikrofon USB"
              className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">SKU *</label>
              <input
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">{t('colCategory')}</label>
              <select
                value={cat}
                onChange={(e) => setCat(e.target.value as ProductCategory)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {translateCategory(c, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">
                {t('colPurchaseCost')} (UZS) *
              </label>
              <input
                type="number"
                min={1000}
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(e.target.value)}
                placeholder="450000"
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">
                {t('colSellingPrice')} (UZS) *
              </label>
              <input
                type="number"
                min={1000}
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                placeholder="690000"
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">
                {lang === 'uz' ? 'Oylik hajm' : 'Monthly Vol'}
              </label>
              <input
                type="number"
                min={1}
                value={monthlyVolume}
                onChange={(e) => setMonthlyVolume(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">
                {lang === 'uz' ? 'Omborda' : 'In Stock'}
              </label>
              <input
                type="number"
                min={0}
                value={stockLevel}
                onChange={(e) => setStockLevel(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">
                {lang === 'uz' ? 'Belgi' : 'Icon'}
              </label>
              <select
                value={visualType}
                onChange={(e) => setVisualType(e.target.value as Product['visualType'])}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
              >
                {VISUAL_TYPES.map((vt) => (
                  <option key={vt} value={vt}>
                    {vt}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs text-[#929BAD]"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white"
            >
              {t('save')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
