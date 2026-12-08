const adminService = require('../services/adminService');

async function getDashboard(_req, res, next) {
  try {
    const data = await adminService.getDashboardStats();

    res.status(200).json({
      success: true,
      message: 'Admin dashboard statistics fetched successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
}

async function getNominations(req, res, next) {
  try {
    const { nominations, pagination } = await adminService.getAllNominations(req.query);

    res.status(200).json({
      success: true,
      message: 'Nominations fetched successfully',
      data: nominations,
      pagination,
    });
  } catch (error) {
    next(error);
  }
}

async function getNominationById(req, res, next) {
  try {
    const nomination = await adminService.getNominationDetails(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Nomination details fetched successfully',
      data: nomination,
    });
  } catch (error) {
    next(error);
  }
}

async function updateNominationStatus(req, res, next) {
  try {
    const nomination = await adminService.updateNominationStatus(
      req.params.id,
      req.user._id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: `Nomination ${nomination.status.toLowerCase()} successfully`,
      data: nomination,
    });
  } catch (error) {
    next(error);
  }
}

async function getUsers(req, res, next) {
  try {
    const { users, pagination } = await adminService.getAllUsers(req.query);

    res.status(200).json({
      success: true,
      message: 'Users fetched successfully',
      data: users,
      pagination,
    });
  } catch (error) {
    next(error);
  }
}

async function getUserById(req, res, next) {
  try {
    const user = await adminService.getUserDetails(req.params.id);

    res.status(200).json({
      success: true,
      message: 'User details fetched successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

async function getUserNominations(req, res, next) {
  try {
    const { user, nominations, pagination } = await adminService.getUserNominationsForAdmin(
      req.params.id,
      req.query
    );

    res.status(200).json({
      success: true,
      message: 'User nominations fetched successfully',
      data: {
        user,
        nominations,
      },
      pagination,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDashboard,
  getNominations,
  getNominationById,
  updateNominationStatus,
  getUsers,
  getUserById,
  getUserNominations,
};

