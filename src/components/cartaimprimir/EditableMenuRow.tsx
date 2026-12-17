'use client';

import React, { useEffect, useRef, useState } from 'react';
import { EyeOff, RotateCcw } from 'lucide-react';
import type { PrintableProduct } from '@/app/actions/carta-imprimir';
import { formatClp, parseClpInput } from './menu-mapping';

export interface ProductDraft {
  nombre: string;
  precio: number;
  ingredientes: string | null;
}

interface EditableRowProps {
  product: PrintableProduct;
  isModified: boolean;
  editMode: boolean;
  onUpdate: (id: number, patch: Partial<ProductDraft>) => void;
  onRevert: (id: number) => void;
  onHide: (id: number) => void;
}

function EditablePrice({
  value,
  productName,
  editMode,
  variant = 'burdeos',
  onCommit,
}: {
  value: number;
  productName: string;
  editMode: boolean;
  variant?: 'burdeos' | 'carbon';
  onCommit: (nextPrice: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value > 0 ? String(value) : '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      setText(value > 0 ? String(value) : '');
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    }
  }, [editing, value]);

  const commit = () => {
    const parsed = parseClpInput(text);
    onCommit(parsed);
    setEditing(false);
  };

  const cancel = () => {
    setText(value > 0 ? String(value) : '');
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        aria-label={`Editar precio de ${productName}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            cancel();
          }
        }}
        placeholder="0"
        className="carta-editable-input carta-font-playfair text-[22px] leading-[28px] font-bold tabular-nums w-24 text-right px-1.5 py-0 text-[#252321] shrink-0"
      />
    );
  }

  const isPending = !Number.isFinite(value) || value <= 0;
  const priceColor = variant === 'carbon' ? 'text-[#252321]' : 'text-[#782F35]';

  if (isPending) {
    return (
      <button
        type="button"
        disabled={!editMode}
        onClick={() => editMode && setEditing(true)}
        title={editMode ? 'Haz clic para ingresar el precio' : undefined}
        className={`bg-[#DCC9A7] text-[#252321] border border-dashed border-[#782F35] px-2 py-0.5 rounded carta-font-lora text-[12px] font-semibold tabular-nums shrink-0 ${
          editMode ? 'carta-editable-trigger' : 'cursor-default'
        }`}
      >
        $ ______
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={!editMode}
      onClick={() => editMode && setEditing(true)}
      title={editMode ? 'Haz clic para editar el precio' : undefined}
      className={`carta-item-price carta-font-playfair text-[24px] leading-[30px] font-bold ${priceColor} tabular-nums shrink-0 text-right ${
        editMode ? 'carta-editable-trigger px-1 -mr-1' : 'cursor-default'
      }`}
    >
      {formatClp(value)}
    </button>
  );
}

function EditableText({
  value,
  placeholder,
  ariaLabel,
  editMode,
  className,
  multiline = false,
  onCommit,
}: {
  value: string;
  placeholder?: string;
  ariaLabel: string;
  editMode: boolean;
  className: string;
  multiline?: boolean;
  onCommit: (nextValue: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editing) {
      setText(value);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    }
  }, [editing, value]);

  const commit = () => {
    onCommit(text);
    setEditing(false);
  };

  const cancel = () => {
    setText(value);
    setEditing(false);
  };

  if (editing) {
    if (multiline) {
      return (
        <textarea
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
          aria-label={ariaLabel}
          value={text}
          rows={2}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              commit();
            } else if (e.key === 'Escape') {
              e.preventDefault();
              cancel();
            }
          }}
          placeholder={placeholder}
          className={`carta-editable-input w-full px-1.5 py-0.5 text-[#252321] ${className}`}
        />
      );
    }

    return (
      <input
        ref={inputRef as React.RefObject<HTMLInputElement>}
        type="text"
        aria-label={ariaLabel}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            cancel();
          }
        }}
        placeholder={placeholder}
        className={`carta-editable-input w-full min-w-[120px] px-1.5 py-0 text-[#252321] ${className}`}
      />
    );
  }

  return (
    <span
      role={editMode ? 'button' : undefined}
      tabIndex={editMode ? 0 : undefined}
      onClick={() => editMode && setEditing(true)}
      onKeyDown={(e) => {
        if (editMode && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          setEditing(true);
        }
      }}
      title={editMode ? 'Haz clic para editar' : undefined}
      className={`${className} ${editMode ? 'carta-editable-trigger' : ''}`}
    >
      {value || placeholder}
    </span>
  );
}

export function EditableMenuRow({
  product,
  isModified,
  editMode,
  onUpdate,
  onRevert,
  onHide,
}: EditableRowProps) {
  const isUnavailable = product.disponible === 0 || (product.gestionar_stock === 1 && product.stock <= 0);
  const ingredientesText = product.ingredientes ?? '';
  const isPendingPrice = !Number.isFinite(product.precio) || product.precio <= 0;

  return (
    <li
      className={`group relative rounded transition-colors ${
        isModified ? 'bg-[#DCC9A7]/30 -mx-2 px-2 py-1 border-l-2 border-[#782F35]' : ''
      }`}
    >
      <div className="flex items-baseline gap-2">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <EditableText
            value={product.nombre}
            ariaLabel={`Editar nombre de ${product.nombre}`}
            editMode={editMode}
            className="carta-item-title carta-font-lora text-[20px] leading-[26px] font-bold text-[#252321]"
            onCommit={(nextName) => {
              const trimmed = nextName.trim();
              if (trimmed) onUpdate(product.id, { nombre: trimmed });
            }}
          />
          {isUnavailable && (
            <span className="no-print text-[10px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded bg-[#782F35]/15 text-[#782F35] shrink-0">
              No disp.
            </span>
          )}
        </div>

        <span className="flex-1 carta-dotted-leader" />

        <EditablePrice
          value={product.precio}
          productName={product.nombre}
          editMode={editMode}
          onCommit={(nextPrice) => onUpdate(product.id, { precio: nextPrice })}
        />

        {/* Quick row controls (screen only) */}
        <span className="no-print inline-flex items-center gap-1 ml-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
          {isModified && (
            <button
              type="button"
              onClick={() => onRevert(product.id)}
              title="Deshacer cambios de este producto"
              className="p-1 rounded text-[#782F35] hover:bg-[#DCC9A7]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onHide(product.id)}
            title="Ocultar solo de esta impresión"
            className="p-1 rounded text-[#4D4635] hover:bg-[#DCC9A7] hover:text-[#782F35]"
          >
            <EyeOff className="w-3.5 h-3.5" />
          </button>
        </span>
      </div>

      {ingredientesText ? (
        <div className="mt-1">
          <EditableText
            value={ingredientesText}
            ariaLabel={`Editar descripción de ${product.nombre}`}
            editMode={editMode}
            multiline
            className="carta-item-desc carta-font-lora text-[14px] leading-[20px] text-[#4D4635] inline-block"
            onCommit={(nextIng) => {
              const trimmed = nextIng.trim();
              onUpdate(product.id, { ingredientes: trimmed.length > 0 ? trimmed : null });
            }}
          />
        </div>
      ) : isPendingPrice ? (
        <p className="no-print carta-font-lora text-[13px] italic text-[#4D4635] mt-1">
          Precio pendiente de confirmar (haz clic en $ ______ para completar).
        </p>
      ) : editMode ? (
        <div className="no-print mt-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
          <EditableText
            value=""
            placeholder="+ agregar ingredientes o descripción"
            ariaLabel={`Agregar descripción a ${product.nombre}`}
            editMode={editMode}
            className="carta-font-lora text-[12px] italic text-[#4D4635]/75 inline-block"
            onCommit={(nextIng) => {
              const trimmed = nextIng.trim();
              if (trimmed) onUpdate(product.id, { ingredientes: trimmed });
            }}
          />
        </div>
      ) : null}
    </li>
  );
}

export function ComboCard({
  product,
  isModified,
  editMode,
  onUpdate,
  onRevert,
  onHide,
}: EditableRowProps) {
  const description = product.ingredientes || product.descripcion || '';

  return (
    <article
      className={`carta-box-beige carta-combo-card group relative rounded p-6 flex flex-col justify-between gap-2 h-full ${
        isModified ? 'ring-2 ring-[#782F35]' : ''
      }`}
    >
      <div className="no-print absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
        {isModified && (
          <button
            type="button"
            onClick={() => onRevert(product.id)}
            title="Deshacer cambios de este combo"
            className="p-1 rounded bg-[#F3E8D0] text-[#782F35] hover:bg-white"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={() => onHide(product.id)}
          title="Ocultar solo de esta impresión"
          className="p-1 rounded bg-[#F3E8D0] text-[#4D4635] hover:text-[#782F35]"
        >
          <EyeOff className="w-3.5 h-3.5" />
        </button>
      </div>

      <header className="flex items-baseline justify-between gap-2 border-b border-[#B69A62] pb-1.5">
        <EditableText
          value={product.nombre}
          ariaLabel={`Editar nombre de ${product.nombre}`}
          editMode={editMode}
          className="carta-font-lora text-[20px] leading-[26px] font-bold text-[#782F35]"
          onCommit={(nextName) => {
            const trimmed = nextName.trim();
            if (trimmed) onUpdate(product.id, { nombre: trimmed });
          }}
        />
        <EditablePrice
          value={product.precio}
          productName={product.nombre}
          editMode={editMode}
          variant="carbon"
          onCommit={(nextPrice) => onUpdate(product.id, { precio: nextPrice })}
        />
      </header>

      {description ? (
        <EditableText
          value={description}
          ariaLabel={`Editar descripción de ${product.nombre}`}
          editMode={editMode}
          multiline
          className="carta-font-lora text-[16px] leading-[24px] text-[#252321] inline-block"
          onCommit={(nextDesc) => {
            const trimmed = nextDesc.trim();
            onUpdate(product.id, { ingredientes: trimmed.length > 0 ? trimmed : null });
          }}
        />
      ) : editMode ? (
        <div className="no-print">
          <EditableText
            value=""
            placeholder="+ agregar contenido del combo"
            ariaLabel={`Agregar contenido a ${product.nombre}`}
            editMode={editMode}
            className="carta-font-lora text-[13px] italic text-[#4D4635]/80 inline-block"
            onCommit={(nextDesc) => {
              const trimmed = nextDesc.trim();
              if (trimmed) onUpdate(product.id, { ingredientes: trimmed });
            }}
          />
        </div>
      ) : null}
    </article>
  );
}
