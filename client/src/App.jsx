import { useEffect, useState } from 'react';
import ApplicationCard from './components/ApplicationCard';
import ApplicationForm from './components/ApplicationForm';
import StatusCards from './components/StatusCards';
import {
  createApplication,
  deleteApplication,
  fetchApplications,
  updateApplication,
} from './services/api';

const FILTER_STATUSES = ['All', 'Applied', 'Interview', 'Offer', 'Rejected'];

export default function App() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [editingApp, setEditingApp] = useState(null);

  async function loadApplications() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchApplications();
      setApplications(data);
    } catch (err) {
      setError(err.message || 'Could not load applications');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApplications();
  }, []);

  async function handleFormSubmit(payload) {
    setIsSaving(true);
    setError('');
    try {
      if (editingApp) {
        const updated = await updateApplication(editingApp._id, payload);
        setApplications((prev) =>
          prev.map((app) => (app._id === updated._id ? updated : app))
        );
        setEditingApp(null);
      } else {
        const created = await createApplication(payload);
        setApplications((prev) => [created, ...prev]);
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleStatusChange(id, newStatus) {
    setError('');
    try {
      const updated = await updateApplication(id, { status: newStatus });
      setApplications((prev) =>
        prev.map((app) => (app._id === updated._id ? updated : app))
      );
    } catch (err) {
      setError(err.message || 'Could not update status');
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await deleteApplication(id);
      setApplications((prev) => prev.filter((app) => app._id !== id));
      if (editingApp && editingApp._id === id) {
        setEditingApp(null);
      }
    } catch (err) {
      setError(err.message || 'Could not delete application');
    }
  }

  const filteredApplications = applications.filter((app) => {
    const matchesStatus =
      statusFilter === 'All' || app.status === statusFilter;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      app.company.toLowerCase().includes(term) ||
      app.role.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="container">
      <header className="header">
        <div className="header__top">
          <h1>JobTrackr</h1>
          <span className="header__badge">MERN · Career Pipeline</span>
        </div>
        <p>Keep track of your job and internship applications in one place.</p>
      </header>

      <StatusCards
        applications={applications}
        activeStatus={statusFilter}
        onSelectStatus={setStatusFilter}
      />

      <ApplicationForm
        editingApp={editingApp}
        onSubmit={handleFormSubmit}
        onCancelEdit={() => setEditingApp(null)}
        isSaving={isSaving}
      />

      <section className="toolbar" aria-label="Search and filter">
        <input
          type="search"
          className="search-input"
          placeholder="Search by company or role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          {FILTER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status === 'All' ? 'All Statuses' : status}
            </option>
          ))}
        </select>
      </section>

      {error && (
        <div className="state-box state-box--error" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={loadApplications}
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="state-box">Loading applications...</div>
      ) : filteredApplications.length === 0 ? (
        <div className="state-box">
          {applications.length === 0
            ? 'No applications yet. Add your first one above!'
            : 'No applications match your search or filter.'}
        </div>
      ) : (
        <section className="card-grid" aria-label="Applications list">
          {filteredApplications.map((app) => (
            <ApplicationCard
              key={app._id}
              application={app}
              onEdit={(item) => {
                setEditingApp(item);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
            />
          ))}
        </section>
      )}
    </div>
  );
}
