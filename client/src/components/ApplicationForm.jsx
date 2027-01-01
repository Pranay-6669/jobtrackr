import { useEffect, useState } from 'react';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

const INITIAL_FORM = {
  company: '',
  role: '',
  status: 'Applied',
  appliedDate: new Date().toISOString().split('T')[0],
  link: '',
  notes: '',
};

export default function ApplicationForm({
  editingApp,
  onSubmit,
  onCancelEdit,
  isSaving,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (editingApp) {
      setForm({
        company: editingApp.company || '',
        role: editingApp.role || '',
        status: editingApp.status || 'Applied',
        appliedDate: editingApp.appliedDate
          ? editingApp.appliedDate.split('T')[0]
          : '',
        link: editingApp.link || '',
        notes: editingApp.notes || '',
      });
      setFormError('');
    } else {
      setForm(INITIAL_FORM);
      setFormError('');
    }
  }, [editingApp]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!form.company.trim() || !form.role.trim()) {
      setFormError('Company and Role are required.');
      return;
    }

    try {
      await onSubmit({
        company: form.company.trim(),
        role: form.role.trim(),
        status: form.status,
        appliedDate: form.appliedDate || undefined,
        link: form.link.trim(),
        notes: form.notes.trim(),
      });
      if (!editingApp) {
        setForm(INITIAL_FORM);
      }
    } catch (err) {
      setFormError(err.message);
    }
  }

  return (
    <form className="app-form" onSubmit={handleSubmit}>
      <h2>{editingApp ? 'Edit Application' : 'Add New Application'}</h2>

      {formError && <p className="form-error">{formError}</p>}

      <div className="form-grid">
        <label>
          Company *
          <input
            type="text"
            name="company"
            value={form.company}
            onChange={handleChange}
            placeholder="e.g. Google"
            required
          />
        </label>

        <label>
          Role *
          <input
            type="text"
            name="role"
            value={form.role}
            onChange={handleChange}
            placeholder="e.g. Software Engineer Intern"
            required
          />
        </label>

        <label>
          Status
          <select name="status" value={form.status} onChange={handleChange}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <label>
          Applied Date
          <input
            type="date"
            name="appliedDate"
            value={form.appliedDate}
            onChange={handleChange}
          />
        </label>

        <label className="form-full">
          Job Link (optional)
          <input
            type="url"
            name="link"
            value={form.link}
            onChange={handleChange}
            placeholder="https://company.com/careers/..."
          />
        </label>

        <label className="form-full">
          Notes (optional)
          <textarea
            name="notes"
            rows="2"
            value={form.notes}
            onChange={handleChange}
            placeholder="Referral, interview prep, etc."
          />
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={isSaving}>
          {isSaving
            ? 'Saving...'
            : editingApp
            ? 'Save Changes'
            : 'Add Application'}
        </button>

        {editingApp && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancelEdit}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
