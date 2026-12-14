import { useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';

export const MAX_PHOTOS = 8;
export const MAX_SIZE_MB = 5;

// Muestra las fotos actuales y las nuevas por subir. No guarda nada: solo avisa al formulario.
const PhotoManager = ({ existing, pending, onRemoveExisting, onRemovePending, onAddFiles }) => {
  const inputRef = useRef(null);
  const total = existing.length + pending.length;

  const handleChange = (e) => {
    onAddFiles(Array.from(e.target.files));
    e.target.value = ''; // permite elegir el mismo archivo otra vez
  };

  const Thumb = ({ src, onRemove, label, isMain }) => (
    <div className="relative h-24 w-24 shrink-0">
      <img src={src} alt="" className="h-full w-full rounded-md object-cover border border-sand" />
      {isMain && (
        <span className="absolute bottom-1 left-1 rounded bg-ink px-1.5 py-0.5 text-[10px] font-semibold uppercase text-brand">
          Principal
        </span>
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label={label}
        className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-white shadow hover:bg-red-600"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  return (
    <div>
      <div className="flex flex-wrap gap-4">
        {existing.map((img, index) => (
          <Thumb key={`e-${img.id}`} src={img.url} isMain={index === 0} label="Quitar foto" onRemove={() => onRemoveExisting(img.id)} />
        ))}
        {pending.map((item, index) => (
          <Thumb
            key={`p-${item.preview}`}
            src={item.preview}
            isMain={existing.length === 0 && index === 0}
            label="Quitar foto nueva"
            onRemove={() => onRemovePending(index)}
          />
        ))}

        {total < MAX_PHOTOS && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-24 w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-sand text-xs text-gray-500 hover:border-ink hover:text-ink"
          >
            <ImagePlus className="h-5 w-5" />
            Agregar
          </button>
        )}
      </div>

      <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleChange} />
      <p className="mt-3 text-xs text-gray-500">
        Hasta {MAX_PHOTOS} fotos de máximo {MAX_SIZE_MB} MB. La primera es la que se ve en el catálogo.
      </p>
    </div>
  );
};

export default PhotoManager;
