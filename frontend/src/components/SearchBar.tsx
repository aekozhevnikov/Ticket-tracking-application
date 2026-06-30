interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="search-bar">
      <input
        type="text"
        className="search-bar__input"
        placeholder="Поиск по заголовку и описанию..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
