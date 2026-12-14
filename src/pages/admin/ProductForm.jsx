import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { productService } from '../../services/productService';
import { productImgService } from '../../services/productImgService';
import { categoryService } from '../../services/categoryService';
import PhotoManager, { MAX_PHOTOS, MAX_SIZE_MB } from '../../components/admin/PhotoManager';
import Loader from '../../components/Loader';
import { formatPrice } from '../../utils/formatPrice';

const KARATS = [10, 14, 18, 22, 24];

const EMPTY = {
  internalCode: '',
  title: '',
  description: '',
  categoryId: '',
  material: '',
  karat: '',
  weight: '',
  size: '',
  price: '',
  condition: 'new',
  isAvailable: true,
};

const Label = ({ htmlFor, children, optional }) => (
  <label htmlFor={htmlFor} className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
    {children}
    {optional && <span className="ml-1 normal-case tracking-normal font-normal text-gray-400">(opcional)</span>}
  </label>
);

const ProductForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [categories, setCategories] = useState([]);
  const [existing, setExisting] = useState([]); // fotos que ya tiene el producto
  const [removedIds, setRemovedIds] = useState([]); // fotos que el admin quitó
  const [pending, setPending] = useState([]); // fotos nuevas: { file, preview }
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const cats = await categoryService.getAll();
        setCategories(cats);
        if (isEdit) {
          const p = await productService.getOne(id);
          setForm({
            internalCode: p.internalCode ?? '',
            title: p.title ?? '',
            description: p.description ?? '',
            categoryId: p.categoryId ?? '',
            material: p.material ?? '',
            karat: p.karat ?? '',
            weight: p.weight ?? '',
            size: p.size ?? '',
            price: p.price != null ? String(parseFloat(p.price)) : '',
            condition: p.condition ?? 'new',
            isAvailable: p.isAvailable ?? true,
          });
          setExisting(p.productImgs || []);
        }
      } catch (error) {
        console.error('Error loading product form:', error);
        toast.error('No se pudo cargar el producto');
        navigate('/admin/products');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit, navigate]);

  // Libera las vistas previas al salir de la página
  useEffect(() => () => pending.forEach((item) => URL.revokeObjectURL(item.preview)), [pending]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
    setErrors({ ...errors, [name]: undefined });
  };

  const handleAddFiles = (files) => {
    const room = MAX_PHOTOS - existing.length - pending.length;
    const valid = [];
    files.forEach((file) => {
      if (!file.type.startsWith('image/')) toast.error(`${file.name}: solo se permiten imágenes`);
      else if (file.size > MAX_SIZE_MB * 1024 * 1024) toast.error(`${file.name}: pesa más de ${MAX_SIZE_MB} MB`);
      else valid.push(file);
    });
    if (valid.length > room) toast.error(`Solo caben ${MAX_PHOTOS} fotos por pieza`);
    setPending([
      ...pending,
      ...valid.slice(0, Math.max(room, 0)).map((file) => ({ file, preview: URL.createObjectURL(file) })),
    ]);
  };

  const handleRemovePending = (index) => {
    URL.revokeObjectURL(pending[index].preview);
    setPending(pending.filter((_, i) => i !== index));
  };

  const handleRemoveExisting = (imageId) => {
    setExisting(existing.filter((img) => img.id !== imageId));
    setRemovedIds([...removedIds, imageId]);
  };

  const validate = () => {
    const e = {};
    if (!form.internalCode.trim()) e.internalCode = 'El código interno es obligatorio';
    if (!form.title.trim()) e.title = 'El nombre es obligatorio';
    if (!form.description.trim()) e.description = 'La descripción es obligatoria';
    if (!form.categoryId) e.categoryId = 'Elige una categoría';
    if (!form.material.trim()) e.material = 'El material es obligatorio';
    if (form.price === '' || Number(form.price) < 0) e.price = 'Escribe un precio válido';
    if (form.weight !== '' && Number(form.weight) < 0) e.weight = 'El peso no puede ser negativo';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Revisa los campos marcados');
      return;
    }

    // Los opcionales vacíos se envían como null (un texto vacío rompería karat y weight)
    const payload = {
      internalCode: form.internalCode.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      categoryId: Number(form.categoryId),
      material: form.material.trim().toLowerCase(),
      karat: form.karat === '' ? null : Number(form.karat),
      weight: form.weight === '' ? null : Number(form.weight),
      size: form.size.trim() || null,
      price: Number(form.price),
      condition: form.condition,
      isAvailable: form.isAvailable,
    };

    let productId = id;
    try {
      setSaving(true);

      // 1. Datos del producto
      if (isEdit) {
        await productService.update(id, payload);
      } else {
        const created = await productService.create(payload);
        productId = created.id;
      }
    } catch (error) {
      const data = error.response?.data;
      toast.error(data?.error || data?.message || 'No se pudo guardar el producto');
      setSaving(false);
      return;
    }

    try {
      // 2. Fotos: sube las nuevas en una sola petición y asigna la lista final
      if (pending.length || removedIds.length) {
        const uploaded = pending.length ? await productImgService.create(pending.map((item) => item.file)) : [];
        const newIds = uploaded.map((img) => img.id);
        await productService.setImages(productId, [...existing.map((img) => img.id), ...newIds]);

        // Las fotos quitadas se borran también de Cloudinary (si falla, no importa)
        await Promise.allSettled(removedIds.map((imageId) => productImgService.delete(imageId)));
      }
      toast.success(isEdit ? 'Producto actualizado' : 'Producto creado');
      navigate('/admin/products');
    } catch (error) {
      console.error('Error saving photos:', error);
      toast.error('El producto se guardó, pero falló la subida de fotos. Ábrelo para agregarlas de nuevo.');
      navigate(`/admin/products/${productId}/edit`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  const inputClass = (name) => `input-field ${errors[name] ? '!border-red-500' : ''}`;
  const FieldError = ({ name }) => (errors[name] ? <p className="text-xs text-red-600 mt-1">{errors[name]}</p> : null);

  return (
    <div className="max-w-3xl">
      <Link to="/admin/products" className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark hover:text-ink">
        ← Productos
      </Link>
      <h1 className="mt-2 text-4xl font-semibold text-ink">{isEdit ? 'Editar producto' : 'Nuevo producto'}</h1>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
        <section className="card space-y-5">
          <h2 className="text-2xl font-semibold text-ink">Datos de la pieza</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <Label htmlFor="internalCode">Código interno</Label>
              <input id="internalCode" name="internalCode" value={form.internalCode} onChange={handleChange} className={inputClass('internalCode')} />
              <FieldError name="internalCode" />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="title">Nombre</Label>
              <input id="title" name="title" value={form.title} onChange={handleChange} className={inputClass('title')} />
              <FieldError name="title" />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Descripción</Label>
            <textarea id="description" name="description" rows={4} value={form.description} onChange={handleChange} className={inputClass('description')} />
            <FieldError name="description" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <Label htmlFor="categoryId">Categoría</Label>
              <select id="categoryId" name="categoryId" value={form.categoryId} onChange={handleChange} className={inputClass('categoryId')}>
                <option value="">Selecciona…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <FieldError name="categoryId" />
            </div>
            <div>
              <Label htmlFor="condition">Estado de la pieza</Label>
              <select id="condition" name="condition" value={form.condition} onChange={handleChange} className="input-field">
                <option value="new">Nueva</option>
                <option value="used">Usada</option>
              </select>
            </div>
          </div>
        </section>

        <section className="card space-y-5">
          <h2 className="text-2xl font-semibold text-ink">Características</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <Label htmlFor="material">Material</Label>
              <input id="material" name="material" list="materials" placeholder="oro, plata…" value={form.material} onChange={handleChange} className={inputClass('material')} />
              <datalist id="materials">
                <option value="oro" />
                <option value="plata" />
                <option value="acero" />
                <option value="platino" />
              </datalist>
              <FieldError name="material" />
            </div>
            <div>
              <Label htmlFor="karat" optional>Quilates</Label>
              <select id="karat" name="karat" value={form.karat} onChange={handleChange} className="input-field">
                <option value="">No aplica</option>
                {KARATS.map((k) => (
                  <option key={k} value={k}>{k}k</option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="weight" optional>Peso (gramos)</Label>
              <input id="weight" name="weight" type="number" min="0" step="0.01" inputMode="decimal" value={form.weight} onChange={handleChange} className={inputClass('weight')} />
              <FieldError name="weight" />
            </div>
            <div>
              <Label htmlFor="size" optional>Talla o largo</Label>
              <input id="size" name="size" placeholder='7, 50 cm…' value={form.size} onChange={handleChange} className="input-field" />
            </div>
          </div>
        </section>

        <section className="card space-y-5">
          <h2 className="text-2xl font-semibold text-ink">Precio y disponibilidad</h2>

          <div>
            <Label htmlFor="price">Precio (COP)</Label>
            <input id="price" name="price" type="number" min="0" step="1" inputMode="numeric" value={form.price} onChange={handleChange} className={`${inputClass('price')} sm:max-w-xs`} />
            {form.price !== '' && <p className="text-xs text-gray-500 mt-1">{formatPrice(form.price)}</p>}
            <FieldError name="price" />
          </div>

          <label className="flex items-start gap-3 text-sm text-gray-700">
            <input type="checkbox" name="isAvailable" checked={form.isAvailable} onChange={handleChange} className="mt-1" />
            <span>
              Disponible para la venta
              <span className="block text-xs text-gray-500">
                Si la desmarcas, la pieza se ve como no disponible y nadie puede agregarla al carrito.
              </span>
            </span>
          </label>
        </section>

        <section className="card space-y-4">
          <h2 className="text-2xl font-semibold text-ink">Fotos</h2>
          <PhotoManager
            existing={existing}
            pending={pending}
            onAddFiles={handleAddFiles}
            onRemoveExisting={handleRemoveExisting}
            onRemovePending={handleRemovePending}
          />
        </section>

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear producto'}
          </button>
          <Link to="/admin/products" className="btn-secondary">Cancelar</Link>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;
