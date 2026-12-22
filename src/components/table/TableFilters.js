import { Filter, X } from 'lucide-react';
import Select from '../ui/Select';
import Chip from '../ui/Chip';
import Button from '../ui/Button';

/**
 * filters: [{
 *   key: string,
 *   label: string,
 *   options: [{ label, value }],
 * }]
 *
 * activeFilters: { [key]: value }   // value === '' or undefined means "not set"
 * onChange(key, value)              // parent owns the filter state
 * onClearAll()
 */
export default function TableFilters({
  filters = [],
  activeFilters = {},
  onChange,
  onClearAll,
  className = '',
}) {
  const activeEntries = Object.entries(activeFilters).filter(([, v]) => v !== '' && v != null);

  const labelFor = (key, value) => {
    const filter = filters.find((f) => f.key === key);
    const option = filter?.options.find((o) => String(o.value) === String(value));
    return { filterLabel: filter?.label ?? key, valueLabel: option?.label ?? value };
  };

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 pr-1 text-sm text-gray-500">
          <Filter className="h-4 w-4" />
          Filters
        </div>

        {filters.map((filter) => (
          <Select
            key={filter.key}
            value={activeFilters[filter.key] ?? ''}
            onChange={(val) => onChange?.(filter.key, val)}
            placeholder={filter.label}
            options={[{ label: `All ${filter.label}`, value: '' }, ...filter.options]}
            className="min-w-[140px]"
          />
        ))}

        {activeEntries.length > 0 && (
          <Button variant="ghost" size="sm" onClick={onClearAll}>
            Clear all
          </Button>
        )}
      </div>

      {activeEntries.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeEntries.map(([key, value]) => {
            const { filterLabel, valueLabel } = labelFor(key, value);
            return (
              <Chip key={key} onRemove={() => onChange?.(key, '')}>
                <span className="text-gray-400">{filterLabel}:</span> {valueLabel}
              </Chip>
            );
          })}
        </div>
      )}
    </div>
  );
}