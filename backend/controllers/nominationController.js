const nominationService = require('../services/nominationService');

async function submitNomination(req, res, next) {
  try {
    const nomination = await nominationService.createNomination(req.user._id, req.body);

    res.status(201).json({
      success: true,
      message: 'Nomination submitted successfully',
      data: nomination,
    });
  } catch (error) {
    next(error);
  }
}

async function getMyNominations(req, res, next) {
  try {
    const { nominations, pagination } = await nominationService.getUserNominations(
      req.user._id,
      req.query
    );

    res.status(200).json({
      success: true,
      message: 'Your nominations fetched successfully',
      data: nominations,
      pagination,
    });
  } catch (error) {
    next(error);
  }
}

async function getMyDashboard(req, res, next) {
  try {
    const summary = await nominationService.getUserDashboardSummary(req.user._id);

    res.status(200).json({
      success: true,
      message: 'Customer dashboard fetched successfully',
      data: summary,
    });
  } catch (error) {
    next(error);
  }
}

async function getMyNominationById(req, res, next) {
  try {
    const nomination = await nominationService.getUserNominationById(
      req.user._id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: 'Nomination details fetched successfully',
      data: nomination,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  submitNomination,
  getMyNominations,
  getMyDashboard,
  getMyNominationById,
};

