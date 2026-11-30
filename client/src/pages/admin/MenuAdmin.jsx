import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PencilSimple, Plus, Trash } from '@phosphor-icons/react';
import { ART_KEYS, MENU_ART, MenuArt } from '../../components/Art.jsx';
import { Field, FormError, LoadError, Modal, SkeletonRows } from '../../components/ui.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { api } from '../../services/api.js';
import { money } from '../../utils/format.js';
import { compact } from '../../utils/validate.js';

const blank = (categoryId) => ({ name: '', description: '', price: '', categoryId, art: 'espresso', imageUrl: '', isAvailable: true, isFeatured: false, isVeg: true });

function ItemForm({ item, categories, onSaved, onClose }) {
  const toast = useToast();
  const [f, setF] = useState(item);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const submit = async (e) => {
    e.preventDefault(); setFormError('');
    const next = compact({
      name: f.name.trim().length < 2 ? 'Enter an item name.' : '',
      price: /^\d+$/.test(String(f.price)) ? '' : 'Enter a whole number price in rupees.',
      imageUrl: !f.imageUrl || /^https?:\/\//i.test(f.imageUrl) ? '' : 'Use a full link starting with http or https.'
    });
    setErrors(next); if (Object.keys(next).length) return;
    try {
      const body = { ...f, price: Number(f.price), categoryId: Number(f.categoryId) };
      if (f.id) await api.put(`/admin/menu/items/${f.id}`, body, 'admin'); else await api.post('/admin/menu/items', body, 'admin');
      toast(f.id ? 'Item updated' : 'Item added'); onSaved();
    } catch (err) { setFormError(err.message); setErrors(err.fields || {}); }
  };
  return (
    <form className="stack-2" onSubmit={submit} noValidate>
      <FormError message={formError} />
      <div className="form-grid two">
        <Field label="Name" htmlFor="m-name" error={errors.name}><input id="m-name" className="input" value={f.name} onChange={(e) => set('name', e.target.value)} /></Field>
        <Field label="Price in rupees" htmlFor="m-price" error={errors.price}><input id="m-price" inputMode="numeric" className="input" value={f.price} onChange={(e) => set('price', e.target.value)} /></Field>
        <Field label="Category" htmlFor="m-cat" error={errors.categoryId}><select id="m-cat" className="select" value={f.categoryId} onChange={(e) => set('categoryId', e.target.value)}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <Field label="Illustration" htmlFor="m-art" hint="Used when there is no image link."><select id="m-art" className="select" value={f.art} onChange={(e) => set('art', e.target.value)}>{ART_KEYS.map((k) => <option key={k} value={k}>{MENU_ART[k].label}</option>)}</select></Field>
        <Field label="Image link" htmlFor="m-img" error={errors.imageUrl} hint="Optional. Paste a full image address." className="span-2"><input id="m-img" className="input" placeholder="https://" value={f.imageUrl} onChange={(e) => set('imageUrl', e.target.value)} /></Field>
        <Field label="Description" htmlFor="m-desc" className="span-2"><textarea id="m-desc" className="textarea" maxLength={300} value={f.description} onChange={(e) => set('description', e.target.value)} /></Field>
      </div>
      <div className="row" style={{ gap: 'var(--s-300)' }}>
        <label className="check-row"><input type="checkbox" checked={f.isAvailable} onChange={(e) => set('isAvailable', e.target.checked)} /> Available</label>
        <label className="check-row"><input type="checkbox" checked={f.isFeatured} onChange={(e) => set('isFeatured', e.target.checked)} /> Show on homepage</label>
        <label className="check-row"><input type="checkbox" checked={f.isVeg} onChange={(e) => set('isVeg', e.target.checked)} /> Vegetarian</label>
      </div>
      <div className="row"><button className="btn btn-primary">{f.id ? 'Save changes' : 'Add item'}</button><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button></div>
    </form>
  );
}

function CategoryForm({ category, onSaved, onClose }) {
  const toast = useToast();
  const [name, setName] = useState(category ? category.name : '');
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try {
      const body = { name, sortOrder: category ? category.sort_order : 99 };
      if (category) await api.put(`/admin/menu/categories/${category.id}`, body, 'admin'); else await api.post('/admin/menu/categories', body, 'admin');
      toast('Category saved'); onSaved();
    } catch (err) { setError((err.fields && err.fields.name) || err.message); }
  };
  return (
    <form className="stack-2" onSubmit={submit} noValidate>
      <Field label="Category name" htmlFor="cat-name" error={error}><input id="cat-name" className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <div className="row"><button className="btn btn-primary">Save category</button><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button></div>
    </form>
  );
}

export default function MenuAdmin() {
  usePageMeta('Menu management');
  const { data, loading, error, reload } = useFetch('/admin/menu', 'admin');
  const toast = useToast();
  const [item, setItem] = useState(null);
  const [cat, setCat] = useState(undefined);
  const [filter, setFilter] = useState('');
  const [params, setParams] = useSearchParams();
  useEffect(() => {
    if (params.get('new') && data && data.categories.length) { setItem(blank(data.categories[0].id)); setParams({}, { replace: true }); }
  }, [params, data, setParams]);

  const toggle = async (i) => { try { await api.patch(`/admin/menu/items/${i.id}/availability`, { isAvailable: !i.is_available }, 'admin'); reload(); } catch (err) { toast(err.message, 'error'); } };
  const remove = async (i) => {
    if (!window.confirm(`Delete ${i.name}? Past orders keep their record.`)) return;
    try { await api.del(`/admin/menu/items/${i.id}`, 'admin'); toast('Item deleted'); reload(); } catch (err) { toast(err.message, 'error'); }
  };
  const removeCat = async (c) => {
    if (!window.confirm(`Delete the ${c.name} category?`)) return;
    try { await api.del(`/admin/menu/categories/${c.id}`, 'admin'); toast('Category deleted'); reload(); } catch (err) { toast(err.message, 'error'); }
  };
  const edit = (i) => setItem({ id: i.id, name: i.name, description: i.description, price: i.price, categoryId: i.category_id, art: i.art, imageUrl: i.image_url, isAvailable: Boolean(i.is_available), isFeatured: Boolean(i.is_featured), isVeg: Boolean(i.is_veg) });

  if (loading) return <SkeletonRows />;
  if (error) return <LoadError message={error} onRetry={reload} />;
  const items = data.items.filter((i) => !filter || String(i.category_id) === filter);

  return (
    <div className="stack-3">
      <div className="row-between"><div className="stack-1"><h1 className="heading-4">Menu</h1><p className="body-6 muted">Add, edit and hide items, and manage categories.</p></div>
        <div className="row"><button className="btn btn-secondary" onClick={() => setCat(null)}>New category</button><button className="btn btn-primary" onClick={() => setItem(blank(data.categories[0] ? data.categories[0].id : ''))}><Plus size={18} weight="bold" /> Add item</button></div></div>

      <div className="tabs" aria-label="Categories">
        <button className="tab" aria-pressed={filter === ''} onClick={() => setFilter('')}>All ({data.items.length})</button>
        {data.categories.map((c) => <span key={c.id} className="row" style={{ gap: 'var(--s-25)', flexWrap: 'nowrap' }}>
          <button className="tab" aria-pressed={filter === String(c.id)} onClick={() => setFilter(String(c.id))}>{c.name} ({c.item_count})</button>
          {filter === String(c.id) && <><button className="icon-btn" aria-label={`Rename ${c.name}`} onClick={() => setCat(c)}><PencilSimple size={18} /></button><button className="icon-btn" aria-label={`Delete ${c.name}`} onClick={() => removeCat(c)}><Trash size={18} /></button></>}
        </span>)}
      </div>

      <div className="table-wrap"><table className="table">
        <thead><tr><th>Item</th><th>Category</th><th>Price</th><th>Available</th><th>Actions</th></tr></thead>
        <tbody>{items.map((i) => (
          <tr key={i.id}>
            <td><div className="row" style={{ flexWrap: 'nowrap' }}><div className="art" style={{ width: 'var(--s-600)', flex: 'none' }}><MenuArt kind={i.art} imageUrl={i.image_url} alt="" /></div><div><div className="body-4">{i.name}{i.is_featured ? <span className="badge info" style={{ marginLeft: 'var(--s-75)' }}>Homepage</span> : null}</div><div className="caption-5 muted">{i.is_veg ? 'Vegetarian' : 'Non vegetarian'}</div></div></div></td>
            <td>{i.category}</td><td className="nums">{money(i.price)}</td>
            <td><label className="check-row"><input type="checkbox" checked={Boolean(i.is_available)} onChange={() => toggle(i)} aria-label={`${i.name} available`} /> {i.is_available ? 'On sale' : 'Hidden'}</label></td>
            <td><div className="row" style={{ gap: 'var(--s-75)', flexWrap: 'nowrap' }}><button className="btn btn-secondary btn-sm" onClick={() => edit(i)}><PencilSimple size={16} /> Edit</button><button className="btn btn-danger btn-sm" onClick={() => remove(i)}><Trash size={16} /></button></div></td>
          </tr>))}</tbody>
      </table></div>

      {item && <Modal title={item.id ? 'Edit item' : 'Add item'} onClose={() => setItem(null)}><ItemForm item={item} categories={data.categories} onClose={() => setItem(null)} onSaved={() => { setItem(null); reload(); }} /></Modal>}
      {cat !== undefined && <Modal title={cat ? 'Rename category' : 'New category'} onClose={() => setCat(undefined)}><CategoryForm category={cat} onClose={() => setCat(undefined)} onSaved={() => { setCat(undefined); reload(); }} /></Modal>}
    </div>
  );
}
