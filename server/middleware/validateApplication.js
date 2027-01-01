const { VALID_STATUSES } = require('../models/Application');

function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function validateApplication(isCreate) {
  return (req, res, next) => {
    const { company, role, status, link } = req.body || {};

    if (isCreate) {
      if (!company || !String(company).trim()) {
        return res.status(400).json({ message: 'Company name is required' });
      }
      if (!role || !String(role).trim()) {
        return res.status(400).json({ message: 'Role is required' });
      }
    } else {
      if (company !== undefined && !String(company).trim()) {
        return res.status(400).json({ message: 'Company name cannot be empty' });
      }
      if (role !== undefined && !String(role).trim()) {
        return res.status(400).json({ message: 'Role cannot be empty' });
      }
    }

    if (status !== undefined && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        message: 'Status must be Applied, Interview, Offer, or Rejected',
      });
    }

    if (link !== undefined && String(link).trim() !== '') {
      if (!isValidHttpUrl(String(link).trim())) {
        return res.status(400).json({
          message: 'Link must be a valid URL starting with http:// or https://',
        });
      }
    }

    next();
  };
}

module.exports = validateApplication;