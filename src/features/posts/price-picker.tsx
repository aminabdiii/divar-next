'use client';

import { ChevronDown, X } from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';

import { cn } from '@/lib/utils/cn';
import {
  PRICE_RANGE_PRESETS,
  caretAfterDigits,
  countDigits,
  formatPriceInputValue,
  formatPriceSummary,
  formatPriceWords,
  parsePriceText,
} from '@/features/posts/price';

type PriceField = 'min' | 'max';

type PricePickerProps = {
  minPrice: string;
  maxPrice: string;
  onApply: (minPrice: string, maxPrice: string) => void;
};

export function PricePicker({ minPrice, maxPrice, onApply }: PricePickerProps) {
  const baseId = useId();
  const minId = `${baseId}-min`;
  const maxId = `${baseId}-max`;
  const minErrorId = `${baseId}-min-error`;
  const maxErrorId = `${baseId}-max-error`;
  const rangeErrorId = `${baseId}-range-error`;

  const [draftMin, setDraftMin] = useState(minPrice);
  const [draftMax, setDraftMax] = useState(maxPrice);
  const [appliedSnapshot, setAppliedSnapshot] = useState({ minPrice, maxPrice });
  const [fieldErrors, setFieldErrors] = useState<Record<PriceField, string | null>>({
    min: null,
    max: null,
  });
  const [editTick, setEditTick] = useState(0);
  const minRef = useRef<HTMLInputElement>(null);
  const maxRef = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<{ field: PriceField; digits: number } | null>(null);

  // URL / applied filter changes (apply, reset, browser back-forward) reset the draft.
  if (appliedSnapshot.minPrice !== minPrice || appliedSnapshot.maxPrice !== maxPrice) {
    setAppliedSnapshot({ minPrice, maxPrice });
    setDraftMin(minPrice);
    setDraftMax(maxPrice);
    setFieldErrors({ min: null, max: null });
  }

  useLayoutEffect(() => {
    const pending = pendingCaret.current;
    if (!pending) return;
    pendingCaret.current = null;
    const input = pending.field === 'min' ? minRef.current : maxRef.current;
    if (!input) return;
    const canonical = pending.field === 'min' ? draftMin : draftMax;
    const formatted = formatPriceInputValue(canonical);
    const caret = caretAfterDigits(formatted, pending.digits);
    input.setSelectionRange(caret, caret);
  }, [draftMin, draftMax, editTick]);

  const rangeError =
    draftMin !== '' && draftMax !== '' && Number(draftMin) > Number(draftMax)
      ? 'حداقل قیمت نباید بیشتر از حداکثر باشد.'
      : null;
  const hasFieldError = Boolean(fieldErrors.min || fieldErrors.max);
  const isValid = !hasFieldError && !rangeError;
  const hasChanges = draftMin !== minPrice || draftMax !== maxPrice;
  const canApply = isValid && hasChanges;
  const appliedSummary = formatPriceSummary(minPrice, maxPrice);
  const hasApplied = minPrice !== '' || maxPrice !== '';
  const hasAnyValue = hasApplied || draftMin !== '' || draftMax !== '';

  const setDraft = (field: PriceField, value: string) => {
    if (field === 'min') setDraftMin(value);
    else setDraftMax(value);
  };

  const handleTextChange = (field: PriceField, event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const digitsBefore = countDigits(raw.slice(0, caret));
    const result = parsePriceText(raw);

    if (!result.ok) {
      setFieldErrors((current) => ({
        ...current,
        [field]:
          result.error === 'tooLarge'
            ? 'مبلغ واردشده بیشتر از حد مجاز است.'
            : 'فقط رقم وارد کنید؛ جداکننده‌ها هنگام چسباندن مجاز هستند.',
      }));
      // Restore the controlled formatted value and caret without accepting the edit.
      setEditTick((tick) => tick + 1);
      pendingCaret.current = { field, digits: countDigits(raw.slice(0, caret)) };
      return;
    }

    setFieldErrors((current) => ({ ...current, [field]: null }));
    pendingCaret.current = { field, digits: digitsBefore };
    setDraft(field, result.value);
    setEditTick((tick) => tick + 1);
  };

  const clearField = (field: PriceField) => {
    setDraft(field, '');
    setFieldErrors((current) => ({ ...current, [field]: null }));
    const input = field === 'min' ? minRef.current : maxRef.current;
    input?.focus();
  };

  const applyRange = (low: string, high: string) => {
    onApply(low, high);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canApply) return;
    applyRange(draftMin, draftMax);
  };

  const handlePreset = (low: string, high: string) => {
    setDraftMin(low);
    setDraftMax(high);
    setFieldErrors({ min: null, max: null });
    applyRange(low, high);
  };

  const handleClearAll = () => {
    setDraftMin('');
    setDraftMax('');
    setFieldErrors({ min: null, max: null });
    if (hasApplied) applyRange('', '');
  };

  const renderField = (field: PriceField) => {
    const isMin = field === 'min';
    const value = isMin ? draftMin : draftMax;
    const inputId = isMin ? minId : maxId;
    const errorId = isMin ? minErrorId : maxErrorId;
    const fieldError = fieldErrors[field];
    const label = isMin ? 'حداقل' : 'حداکثر';
    const formatted = formatPriceInputValue(value);

    return (
      <div className="price-field">
        <div className="filter-price__row">
          <label htmlFor={inputId}>{label}</label>
          <div className="filter-price__control">
            <input
              ref={isMin ? minRef : maxRef}
              id={inputId}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              dir="rtl"
              className={cn(
                'price-input',
                value !== '' && 'price-input--filled',
                (fieldError || rangeError) && 'price-input--invalid',
              )}
              value={formatted}
              placeholder="بدون محدودیت"
              aria-invalid={Boolean(fieldError || rangeError)}
              aria-describedby={fieldError ? errorId : rangeError ? rangeErrorId : undefined}
              onChange={(event) => handleTextChange(field, event)}
            />
            <span className="price-input__unit" aria-hidden="true">
              تومان
            </span>
            {value !== '' ? (
              <button
                type="button"
                className="price-input__clear"
                onClick={() => clearField(field)}
                aria-label={`پاک کردن ${label} قیمت`}
              >
                <X size={13} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
        {fieldError ? (
          <p id={errorId} className="filter-price__error" role="alert">
            {fieldError}
          </p>
        ) : value !== '' ? (
          <p className="price-field__hint">{formatPriceWords(Number(value))}</p>
        ) : null}
      </div>
    );
  };

  return (
    <details className="filter-accordion price-picker">
      <summary>
        <span>قیمت</span>
        <span className="filter-accordion__summary-wrap">
          {appliedSummary ? (
            <span className="filter-accordion__summary" title={appliedSummary}>
              {appliedSummary}
            </span>
          ) : null}
          <ChevronDown size={14} aria-hidden="true" />
        </span>
      </summary>
      <div className="filter-accordion__body filter-price">
        <form onSubmit={handleSubmit} noValidate>
          {renderField('min')}
          {renderField('max')}
          {rangeError ? (
            <p id={rangeErrorId} className="filter-price__error" role="alert">
              {rangeError}
            </p>
          ) : null}

          <div className="price-picker__presets" aria-label="پیشنهادهای سریع قیمت">
            {PRICE_RANGE_PRESETS.map((preset) => {
              const active = minPrice === preset.minPrice && maxPrice === preset.maxPrice;
              return (
                <button
                  key={preset.id}
                  type="button"
                  className={cn('price-preset', active && 'price-preset--active')}
                  aria-pressed={active}
                  onClick={() => handlePreset(preset.minPrice, preset.maxPrice)}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="price-picker__actions">
            <button type="submit" className="btn btn--primary btn--sm price-picker__apply" disabled={!canApply}>
              اعمال قیمت
            </button>
            {hasAnyValue ? (
              <button type="button" className="price-picker__clear" onClick={handleClearAll}>
                {hasApplied ? 'حذف فیلتر قیمت' : 'پاک کردن ورودی‌ها'}
              </button>
            ) : null}
          </div>
        </form>
      </div>
    </details>
  );
}
