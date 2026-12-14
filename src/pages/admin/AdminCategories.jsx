import { useEffect, useState } from 'react';
import { Pencil, Trash2, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryService } from '../../services/categoryService';
import { productService } from '../../services/productService';
import Loader from '../../components/Loader';

// Mensaje de error del backend: { name: '...' } o { error: '...' } o { message: '...' }
const errorMessage = (error, fallback) => {
  if (error.response?.status === 409) return 'Ya existe una categoría con ese nombre';
  const data = error.response?.data;
  return data?.name || data?.error || data?.message || fallback;
};

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [counts, setCounts] = useState({}); // categoryId -> cantidad de productos
  const [loading, setLoading] = useState(true);

  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  const load = async () => {
    try {
      const [cats, products] = await Promise.all([categoryService.getAll(), productService.getAll()]);
      const map = {};
      products.forEach((p) => {
        if (p.categoryId) map[p.categoryId] = (map[p.categoryId] || 0) + 1;
      });
      setCategories(cats);
      setCounts(map);
    } catch (error) {
      console.error('Error loading categories:', error);
      toast.error('Error al cargar las categorías');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) {
      toast.error('Escribe el nombre de la categoría');
      return;
    }
    try {
      setCreating(true);
      await categoryService.create({ name });
      setNewName('');
      toast.success('Categoría creada');
      await load();
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudo crear la categoría'));
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (category) => {
    setEditingId(category.id);
    setEditName(category.name);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName('');
  };

  const handleSave = async (category) => {
    const name = editName.trim();
    if (!name) {
      toast.error('El nombre no puede estar vacío');
      return;
    }
    if (name === category.name) {
      cancelEdit();
      return;
    }
    try {
      await categoryService.update(category.id, { name });
      toast.success('Categoría actualizada');
      cancelEdit();
      await load();
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudo actualizar la categoría'));
    }
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`¿Eliminar la categoría "${category.name}"?`)) return;
    try {
      await categoryService.delete(category.id);
      toast.success('Categoría eliminada');
      await load();
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudo eliminar la categoría'));
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-2xl">
      <h1 className="text-4xl font-semibold text-ink">Categorías</h1>
      <p className="mt-1 text-sm text-gray-600">{categories.length} categorías.</p>

      <form onSubmit={handleCreate} className="mt-6 flex gap-3">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nueva categoría, ej: Anillos"
          aria-label="Nombre de la nueva categoría"
          className="input-field"
        />
        <button type="submit" disabled={creating} className="btn-primary whitespace-nowrap disabled:opacity-50">
          {creating ? 'Agregando…' : 'Agregar'}
        </button>
      </form>

      {categories.length === 0 ? (
        <p className="mt-8 text-center text-gray-500">Aún no hay categorías.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {categories.map((category) => {
            const count = counts[category.id] || 0;
            const editing = editingId === category.id;

            return (
              <li key={category.id} className="card !p-3 flex items-center gap-3">
                {editing ? (
                  <input
                    autoFocus
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSave(category);
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    aria-label={`Nuevo nombre para ${category.name}`}
                    className="input-field"
                  />
                ) : (
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink truncate">{category.name}</p>
                    <p className="text-xs text-gray-500">
                      {count} {count === 1 ? 'producto' : 'productos'}
                    </p>
                  </div>
                )}

                <div className="flex shrink-0 items-center gap-1">
                  {editing ? (
                    <>
                      <button type="button" onClick={() => handleSave(category)} className="rounded-md p-2 text-green-700 hover:bg-green-50" aria-label="Guardar" title="Guardar">
                        <Check className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={cancelEdit} className="rounded-md p-2 text-gray-500 hover:bg-sand" aria-label="Cancelar" title="Cancelar">
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" onClick={() => startEdit(category)} className="rounded-md p-2 text-gray-500 hover:bg-sand hover:text-ink" aria-label={`Editar ${category.name}`} title="Cambiar nombre">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(category)}
                        disabled={count > 0}
                        className="rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-500 disabled:cursor-not-allowed"
                        aria-label={`Eliminar ${category.name}`}
                        title={count > 0 ? 'Tiene productos: muévelos a otra categoría antes de eliminarla' : 'Eliminar'}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default AdminCategories;
