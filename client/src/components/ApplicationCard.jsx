const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

export default function ApplicationCard({
  application,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  const statusClass = application.status.toLowerCase();
  const formattedDate = application.appliedDate
    ? new Date(application.appliedDate).toLocaleDateString()
    : 'N/A';

  function handleDeleteClick() {
    const confirmed = window.confirm(
      `Delete ${application.company} — ${application.role}?`
    );
    if (confirmed) {
      onDelete(application._id);
    }
  }

  return (
    <article className={`app-card app-card--${statusClass}`}>
      <div className="app-card__header">
        <div>
          <h3 className="app-card__company">{application.company}</h3>
          <p className="app-card__role">{application.role}</p>
        </div>
        <span className={`badge badge--${statusClass}`}>
          {application.status}
        </span>
      </div>

      <p className="app-card__meta">Applied: {formattedDate}</p>

      {application.link && (
        <p className="app-card__link">
          <a href={application.link} target="_blank" rel="noreferrer">
            View Job Posting ↗
          </a>
        </p>
      )}

      {application.notes && (
        <p className="app-card__notes">{application.notes}</p>
      )}

      <div className="app-card__footer">
        <select
          aria-label={`Change status for ${application.company}`}
          value={application.status}
          onChange={(e) => onStatusChange(application._id, e.target.value)}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <div className="app-card__buttons">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onEdit(application)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={handleDeleteClick}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
