const Application = require('../models/Application');

// Treat special characters in search text as normal characters
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/applications?search=...&status=...
async function getApplications(req, res, next) {
  try {
    const { search, status } = req.query;
    const query = {};

    if (status && status !== 'All') {
      query.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [{ company: regex }, { role: regex }];
    }

    const applications = await Application.find(query).sort({
      appliedDate: -1,
      createdAt: -1,
    });

    res.status(200).json(applications);
  } catch (err) {
    next(err);
  }
}

// GET /api/applications/:id
async function getApplicationById(req, res, next) {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.status(200).json(application);
  } catch (err) {
    next(err);
  }
}

// POST /api/applications
async function createApplication(req, res, next) {
  try {
    const { company, role, status, appliedDate, link, notes } = req.body || {};

    const application = await Application.create({
      company,
      role,
      status,
      appliedDate: appliedDate || undefined,
      link,
      notes,
    });

    res.status(201).json(application);
  } catch (err) {
    next(err);
  }
}

// PUT /api/applications/:id
async function updateApplication(req, res, next) {
  try {
    const { company, role, status, appliedDate, link, notes } = req.body || {};
    const updates = {};

    if (company !== undefined) updates.company = company;
    if (role !== undefined) updates.role = role;
    if (status !== undefined) updates.status = status;
    if (appliedDate !== undefined) updates.appliedDate = appliedDate;
    if (link !== undefined) updates.link = link;
    if (notes !== undefined) updates.notes = notes;

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      updates,
      { returnDocument: 'after', runValidators: true }
    );

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.status(200).json(application);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/applications/:id
async function deleteApplication(req, res, next) {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.status(200).json({ message: 'Application deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
};