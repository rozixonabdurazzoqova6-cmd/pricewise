import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Edit3,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Star,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge, EmptyState, Modal } from '../../components/ui/Primitives';
import { Supplier } from '../../types';
import { formatMoney } from '../../utils/format';

export const SuppliersPage: React.FC = () => {
  const {
    lang,
    t,
    suppliers,
    offers,
    products,
    currency,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    upsertOffer,
  } = useApp();

  const [search, setSearch] = useState('');
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [supplierModal, setSupplierModal] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [quoteModal, setQuoteModal] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [telegram, setTelegram] = useState('');
  const [location, setLocation] = useState('');
  const [minOrderQty, setMinOrderQty] = useState('10');
  const [deliveryDays, setDeliveryDays] = useState('2');
  const [deliveryConditions, setDeliveryConditions] = useState('');
  const [reliabilityRating, setReliabilityRating] = useState('4.7');
  const [paymentTerms, setPaymentTerms] = useState("15 kunlik muddat / Pul o'tkazish");

  const [qSupId, setQSupId] = useState(suppliers[0]?.id ?? '');
  const [qProdId, setQProdId] = useState(products[0]?.id ?? '');
  const [qUnitPrice, setQUnitPrice] = useState('');
  const [qDeliveryCost, setQDeliveryCost] = useState('85000');
  const [qMoq, setQMoq] = useState('10');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return suppliers.filter((s) => {
      const matchQ =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q) ||
        s.contactPerson.toLowerCase().includes(q);
      return matchQ && s.reliabilityRating >= minRating;
    });
  }, [suppliers, search, minRating]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setContactPerson('');
    setPhone('+998 71 ');
    setEmail('');
    setTelegram('@');
    setLocation('Toshkent');
    setMinOrderQty('10');
    setDeliveryDays('2');
    setDeliveryConditions('Kuryer va viloyatlarga yetkazish mavjud');
    setReliabilityRating('4.6');
    setPaymentTerms("Oldindan to'lov / Hisob-faktura");
    setError('');
    setSupplierModal(true);
  };

  const openEdit = (s: Supplier) => {
    setEditing(s);
    setName(s.name);
    setContactPerson(s.contactPerson);
    setPhone(s.phone);
    setEmail(s.email);
    setTelegram(s.telegram);
    setLocation(s.location);
    setMinOrderQty(String(s.minOrderQty));
    setDeliveryDays(String(s.deliveryDays));
    setDeliveryConditions(s.deliveryConditions);
    setReliabilityRating(String(s.reliabilityRating));
    setPaymentTerms(s.paymentTerms);
    setError('');
    setSupplierModal(true);
  };

  const handleSaveSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contactPerson.trim()) {
      setError(
        lang === 'uz'
          ? "Kompaniya nomi va mas'ul shaxs kiritilishi shart."
          : 'Company name and contact person are required.'
      );
      return;
    }
    const payload: Omit<Supplier, 'id'> = {
      name: name.trim(),
      contactPerson: contactPerson.trim(),
      phone: phone.trim(),
      email: email.trim(),
      telegram: telegram.trim(),
      location: location.trim(),
      minOrderQty: Math.max(1, Number(minOrderQty) || 1),
      deliveryDays: Math.max(1, Number(deliveryDays) || 1),
      deliveryConditions: deliveryConditions.trim(),
      reliabilityRating: Math.min(5, Math.max(1, Number(reliabilityRating) || 4.5)),
      paymentTerms: paymentTerms.trim(),
      verified: true,
    };
    if (editing) updateSupplier(editing.id, payload);
    else addSupplier(payload);
    setSupplierModal(false);
  };

  const handleSaveQuote = (e: React.FormEvent) => {
    e.preventDefault();
    const uPrice = Number(qUnitPrice);
    const dCost = Number(qDeliveryCost) || 0;
    const moq = Math.max(1, Number(qMoq) || 1);
    if (!qSupId || !qProdId || !Number.isFinite(uPrice) || uPrice <= 0) {
      setError(
        lang === 'uz'
          ? 'Yetkazib beruvchi, mahsulot va musbat dona narxini kiriting.'
          : 'Select a supplier, product, and valid unit price.'
      );
      return;
    }
    const sup = suppliers.find((s) => s.id === qSupId);
    upsertOffer({
      supplierId: qSupId,
      productId: qProdId,
      unitPrice: uPrice,
      deliveryCost: dCost,
      minOrderQty: moq,
      inStock: true,
      leadTimeDays: sup?.deliveryDays ?? 2,
      source: 'Manual Entry',
    });
    setQUnitPrice('');
    setError('');
    setQuoteModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#20D6C7]">
            {t('supTag')}
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {t('supTitle')}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#929BAD]">{t('supSub')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setQSupId(suppliers[0]?.id ?? '');
              setQProdId(products[0]?.id ?? '');
              setError('');
              setQuoteModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#20D6C7]/40 bg-[#20D6C7]/10 hover:bg-[#20D6C7]/20 px-3.5 py-2 text-xs font-semibold text-[#20D6C7]"
          >
            <Tag size={14} />
            {t('updateQuote')}
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="pw-btn-primary inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#20D6C7] px-4 py-2 text-xs font-semibold text-[#080B12]"
          >
            <Plus size={15} />
            {t('addSupplier')}
          </button>
        </div>
      </div>

      <div className="pw-panel rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#929BAD]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              lang === 'uz'
                ? "Yetkazib beruvchi, mas'ul shaxs yoki manzil qidirish..."
                : 'Search supplier, contact person, or warehouse...'
            }
            className="w-full rounded-lg border border-white/10 bg-[#151E2B] pl-9 pr-3 py-2 text-xs text-[#F5F7FA] placeholder:text-[#929BAD]"
          />
        </div>

        <select
          value={minRating}
          onChange={(e) => setMinRating(Number(e.target.value))}
          className="rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-xs text-[#F5F7FA]"
        >
          <option value={0}>{t('allRatings')}</option>
          <option value={4.5}>4.5★ +</option>
          <option value={4.8}>4.8★ Top</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Building2 size={20} />}
          title={lang === 'uz' ? 'Yetkazib beruvchi topilmadi' : 'No matching suppliers'}
          description={lang === 'uz' ? "Qidiruv so'rovini o'zgartiring yoki yangi hamkor qo'shing." : 'Broaden your search or add a partner.'}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((sup) => {
            const supOffers = offers.filter((o) => o.supplierId === sup.id);
            return (
              <div key={sup.id} className="pw-panel rounded-xl p-5 flex flex-col justify-between hover:border-white/20 transition-all">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-base font-bold text-[#F5F7FA]">{sup.name}</h3>
                        {sup.verified && <CheckCircle2 size={14} className="text-[#20D6C7]" />}
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[#929BAD]">
                        <MapPin size={12} /> {sup.location}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 rounded-md bg-[#27D69B]/12 border border-[#27D69B]/25 px-2 py-0.5 font-mono text-xs font-semibold text-[#27D69B]">
                      <Star size={11} className="fill-current" />
                      {sup.reliabilityRating.toFixed(1)}
                    </div>
                  </div>

                  <div className="mt-4 space-y-1.5 text-xs text-[#929BAD]">
                    <div className="flex items-center gap-2">
                      <Phone size={12} className="text-[#8B5CF6]" />
                      <span className="text-[#F5F7FA]/90">{sup.contactPerson}</span> · {sup.phone}
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail size={12} className="text-[#20D6C7]" />
                      <span className="truncate">{sup.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Truck size={12} className="text-[#929BAD]" />
                      <span>
                        {sup.deliveryDays} {t('deliveryShort')} · MOQ {sup.minOrderQty} · {sup.paymentTerms}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 rounded-lg bg-[#080B12]/70 border border-white/[0.06] p-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#929BAD]">{t('activePriceList')}</span>
                      <Badge variant="accent">{supOffers.length} SKU</Badge>
                    </div>
                    <p className="mt-1.5 text-[11px] text-[#929BAD] line-clamp-2">
                      {sup.deliveryConditions}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3.5">
                  <button
                    type="button"
                    onClick={() => setSelectedSupplier(sup)}
                    className="text-xs font-semibold text-[#20D6C7] hover:underline"
                  >
                    {t('viewPriceList')} ({supOffers.length}) →
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(sup)}
                      className="rounded p-1.5 text-[#929BAD] hover:bg-white/[0.07] hover:text-white"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSupplier(sup.id)}
                      className="rounded p-1.5 text-[#929BAD] hover:bg-[#FF647C]/15 hover:text-[#FF647C]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(selectedSupplier)}
        onClose={() => setSelectedSupplier(null)}
        title={selectedSupplier?.name ?? ''}
        subtitle={
          selectedSupplier
            ? `${selectedSupplier.contactPerson} · ${selectedSupplier.telegram} · ${selectedSupplier.paymentTerms}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {selectedSupplier && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#151E2B] px-4 py-3 text-xs">
              <span className="text-[#929BAD]">{selectedSupplier.deliveryConditions}</span>
              <button
                type="button"
                onClick={() => {
                  setQSupId(selectedSupplier.id);
                  setSelectedSupplier(null);
                  setQuoteModal(true);
                }}
                className="rounded-md bg-[#8B5CF6] px-3 py-1.5 text-xs font-semibold text-white"
              >
                + {t('updateQuote')}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[10px] uppercase tracking-wider text-[#929BAD]">
                    <th className="pb-2.5">{t('colProduct')}</th>
                    <th className="pb-2.5 text-right">{t('colUnitPrice')}</th>
                    <th className="pb-2.5 text-right">{t('colDelivery')}</th>
                    <th className="pb-2.5 text-center">MOQ</th>
                    <th className="pb-2.5 text-right">{t('colPositioning')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {offers
                    .filter((o) => o.supplierId === selectedSupplier.id)
                    .map((o) => {
                      const prod = products.find((p) => p.id === o.productId);
                      return (
                        <tr key={o.id}>
                          <td className="py-3 font-medium text-[#F5F7FA]">{prod?.name ?? o.productId}</td>
                          <td className="py-3 text-right font-mono font-semibold text-[#20D6C7]">
                            {formatMoney(o.unitPrice, currency)}
                          </td>
                          <td className="py-3 text-right font-mono text-[#929BAD]">
                            {formatMoney(o.deliveryCost, currency)}
                          </td>
                          <td className="py-3 text-center font-mono text-[#929BAD]">{o.minOrderQty}</td>
                          <td className="py-3 text-right">
                            <Badge variant={o.inStock ? 'positive' : 'negative'}>
                              {o.inStock ? t('inStock') : t('outOfStock')}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={supplierModal}
        onClose={() => setSupplierModal(false)}
        title={editing ? `${t('edit')} — ${editing.name}` : t('addSupplier')}
      >
        <form onSubmit={handleSaveSupplier} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-[#FF647C]/15 border border-[#FF647C]/30 px-3 py-2 text-xs text-[#FF647C]">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">
                {lang === 'uz' ? 'Kompaniya nomi *' : 'Company Name *'}
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">
                {lang === 'uz' ? "Mas'ul shaxs *" : 'Contact Person *'}
              </label>
              <input
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">{lang === 'uz' ? 'Telefon' : 'Phone'}</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">Telegram</label>
              <input
                value={telegram}
                onChange={(e) => setTelegram(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">{lang === 'uz' ? 'Manzil' : 'Location'}</label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">MOQ</label>
              <input
                type="number"
                min={1}
                value={minOrderQty}
                onChange={(e) => setMinOrderQty(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">
                {lang === 'uz' ? 'Yetkazish (kun)' : 'Delivery Days'}
              </label>
              <input
                type="number"
                min={1}
                value={deliveryDays}
                onChange={(e) => setDeliveryDays(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">
                {lang === 'uz' ? 'Reyting (1-5)' : 'Rating (1-5)'}
              </label>
              <input
                type="number"
                step="0.1"
                min={1}
                max={5}
                value={reliabilityRating}
                onChange={(e) => setReliabilityRating(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#929BAD] mb-1">
              {lang === 'uz' ? 'Yetkazib berish shartlari' : 'Delivery Conditions'}
            </label>
            <input
              value={deliveryConditions}
              onChange={(e) => setDeliveryConditions(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSupplierModal(false)}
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

      <Modal open={quoteModal} onClose={() => setQuoteModal(false)} title={t('updateQuote')}>
        <form onSubmit={handleSaveQuote} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-[#FF647C]/15 border border-[#FF647C]/30 px-3 py-2 text-xs text-[#FF647C]">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs text-[#929BAD] mb-1">{t('colSupplier')}</label>
            <select
              value={qSupId}
              onChange={(e) => setQSupId(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
            >
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#929BAD] mb-1">{t('colProduct')}</label>
            <select
              value={qProdId}
              onChange={(e) => setQProdId(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 text-sm text-[#F5F7FA]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">{t('colUnitPrice')} (UZS) *</label>
              <input
                type="number"
                min={1000}
                value={qUnitPrice}
                onChange={(e) => setQUnitPrice(e.target.value)}
                placeholder="405000"
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">{t('colDelivery')} (UZS)</label>
              <input
                type="number"
                min={0}
                value={qDeliveryCost}
                onChange={(e) => setQDeliveryCost(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929BAD] mb-1">MOQ</label>
              <input
                type="number"
                min={1}
                value={qMoq}
                onChange={(e) => setQMoq(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#151E2B] px-3 py-2 font-mono text-sm text-[#F5F7FA]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setQuoteModal(false)}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs text-[#929BAD]"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#20D6C7] px-4 py-2 text-xs font-semibold text-[#080B12]"
            >
              {t('save')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
