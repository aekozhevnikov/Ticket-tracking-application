interface FiltersProps {
  statusFilter: string;
  priorityFilter: string;
  onStatusChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
}

export function Filters({
  statusFilter,
  priorityFilter,
  onStatusChange,
  onPriorityChange,
}: FiltersProps) {
  return (
    <div className="filters">
      <label className="filters__label">
        Статус:
        <select
          className="filters__select"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
        >
          <option value="all">Все</option>
          <option value="new">Новая</option>
          <option value="in_progress">В работе</option>
          <option value="done">Завершена</option>
        </select>
      </label>
      <label className="filters__label">
        Приоритет:
        <select
          className="filters__select"
          value={priorityFilter}
          onChange={(e) => onPriorityChange(e.target.value)}
        >
          <option value="all">Все</option>
          <option value="low">Низкий</option>
          <option value="normal">Обычный</option>
          <option value="high">Высокий</option>
        </select>
      </label>
    </div>
  );
}
