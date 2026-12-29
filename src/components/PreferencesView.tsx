import { useState } from 'react';
import { Check } from 'lucide-react';
import { CATEGORIES, OCCASIONS, PRICE_RANGES, STYLE_TAGS } from '../data/products';
import type { Category, Occasion, PriceRangeId, StyleTag, UserPreferences } from '../types';
import { EMPTY_PREFERENCES } from '../utils/v2v3Logic';

interface PreferencesViewProps {
  preferences: UserPreferences;
  onSave: (next: UserPreferences) => void;
  onDone: () => void;
}

function toggleValue<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function PreferencesView({ preferences, onSave, onDone }: PreferencesViewProps) {
  const [draft, setDraft] = useState<UserPreferences>(preferences);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleToggleCategory = (cat: Category) => {
    setSavedNotice(false);
    setDraft((prev) => ({ ...prev, categories: toggleValue(prev.categories, cat) }));
  };

  const handleToggleStyle = (style: StyleTag) => {
    setSavedNotice(false);
    setDraft((prev) => ({ ...prev, styles: toggleValue(prev.styles, style) }));
  };

  const handleToggleOccasion = (occ: Occasion) => {
    setSavedNotice(false);
    setDraft((prev) => ({ ...prev, occasions: toggleValue(prev.occasions, occ) }));
  };

  const handlePriceRange = (priceRange: PriceRangeId) => {
    setSavedNotice(false);
    setDraft((prev) => ({ ...prev, priceRange }));
  };

  const handleSave = () => {
    onSave(draft);
    setSavedNotice(true);
  };

  const handleClear = () => {
    setDraft({ ...EMPTY_PREFERENCES });
    onSave({ ...EMPTY_PREFERENCES });
    setSavedNotice(false);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pt-6 pb-12 sm:px-6 sm:pt-8 lg:px-8">
      <div className="mb-6 border-b border-[#E5DFD3] pb-4">
        <h1 className="font-display text-[32px] leading-tight font-semibold text-[#1E1C1A] sm:text-[38px]">
          Shopping Preferences
        </h1>
        <p className="mt-1 max-w-xl text-[14px] text-[#5F5952]">
          Optional: pick your favourite categories, styles, occasions, and price range to tune your rule-based recommendations on Home. Stored locally in your browser.
        </p>
      </div>

      <div className="space-y-8">
        <section aria-label="Preferred categories">
          <h2 className="font-display mb-3 text-[22px] font-semibold text-[#1E1C1A]">
            Favourite Categories
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {CATEGORIES.map((category) => {
              const selected = draft.categories.includes(category);
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleToggleCategory(category)}
                  className={`flex h-11 cursor-pointer items-center justify-center border px-4 text-[13px] font-medium transition-colors duration-150 ${
                    selected
                      ? 'border-[#1E1C1A] bg-[#1E1C1A] text-[#FAF8F4]'
                      : 'border-[#DDD5C7] bg-[#FFFFFF] text-[#1E1C1A] hover:border-[#8C6D3F]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </section>

        <section aria-label="Preferred styles">
          <h2 className="font-display mb-3 text-[22px] font-semibold text-[#1E1C1A]">
            Preferred Styles
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {STYLE_TAGS.map((style) => {
              const selected = draft.styles.includes(style);
              return (
                <button
                  key={style}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleToggleStyle(style)}
                  className={`flex h-10 cursor-pointer items-center justify-center border px-4 text-[13px] font-medium transition-colors duration-150 ${
                    selected
                      ? 'border-[#1E1C1A] bg-[#1E1C1A] text-[#FAF8F4]'
                      : 'border-[#DDD5C7] bg-[#FFFFFF] text-[#1E1C1A] hover:border-[#8C6D3F]'
                  }`}
                >
                  {style}
                </button>
              );
            })}
          </div>
        </section>

        <section aria-label="Preferred occasions">
          <h2 className="font-display mb-3 text-[22px] font-semibold text-[#1E1C1A]">
            Preferred Occasions
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {OCCASIONS.map((occasion) => {
              const selected = draft.occasions.includes(occasion);
              return (
                <button
                  key={occasion}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleToggleOccasion(occasion)}
                  className={`flex h-10 cursor-pointer items-center justify-center border px-4 text-[13px] font-medium transition-colors duration-150 ${
                    selected
                      ? 'border-[#1E1C1A] bg-[#1E1C1A] text-[#FAF8F4]'
                      : 'border-[#DDD5C7] bg-[#FFFFFF] text-[#1E1C1A] hover:border-[#8C6D3F]'
                  }`}
                >
                  {occasion}
                </button>
              );
            })}
          </div>
        </section>

        <section aria-label="Preferred price range">
          <h2 className="font-display mb-3 text-[22px] font-semibold text-[#1E1C1A]">
            Preferred Price Range
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {PRICE_RANGES.map((range) => {
              const selected = draft.priceRange === range.id;
              return (
                <button
                  key={range.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handlePriceRange(range.id)}
                  className={`flex h-11 cursor-pointer items-center justify-center border px-3 text-[13px] font-medium transition-colors duration-150 ${
                    selected
                      ? 'border-[#1E1C1A] bg-[#1E1C1A] text-[#FAF8F4]'
                      : 'border-[#DDD5C7] bg-[#FFFFFF] text-[#1E1C1A] hover:border-[#8C6D3F]'
                  }`}
                >
                  {range.label}
                </button>
              );
            })}
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3 border-t border-[#E5DFD3] pt-6">
          <button
            type="button"
            onClick={handleSave}
            className="flex h-11 cursor-pointer items-center justify-center gap-2 bg-[#1E1C1A] px-7 text-[13px] font-medium text-[#FAF8F4] transition-colors duration-150 hover:bg-[#332F2B]"
          >
            {savedNotice ? (
              <>
                <Check className="h-4 w-4" strokeWidth={2} />
                <span>Preferences Saved</span>
              </>
            ) : (
              <span>Save Preferences</span>
            )}
          </button>

          <button
            type="button"
            onClick={onDone}
            className="flex h-11 cursor-pointer items-center justify-center border border-[#1E1C1A] bg-transparent px-6 text-[13px] font-medium text-[#1E1C1A] hover:bg-[#F3EFE7]"
          >
            View Recommendations
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="cursor-pointer px-3 text-[13px] font-medium text-[#5F5952] underline-offset-4 hover:text-[#1E1C1A] hover:underline"
          >
            Clear all
          </button>
        </div>
      </div>
    </div>
  );
}
