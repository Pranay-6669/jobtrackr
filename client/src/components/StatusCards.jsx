const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

export default function StatusCards({ applications, activeStatus, onSelectStatus }) {
  const getCount = (status) =>
    applications.filter((app) => app.status === status).length;

  return (
    <section className="status-cards" aria-label="Application counts by status">
      {STATUSES.map((status) => {
        const isActive = activeStatus === status;
        const statusClass = status.toLowerCase();

        return (
          <button
            key={status}
            type="button"
            className={`status-card status-card--${statusClass} ${
              isActive ? 'status-card--active' : ''
            }`}
            onClick={() => onSelectStatus(isActive ? 'All' : status)}
          >
            <span className="status-card__label">{status}</span>
            <span className="status-card__count">{getCount(status)}</span>
          </button>
        );
      })}
    </section>
  );
}
