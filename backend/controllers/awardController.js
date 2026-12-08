const Award = require('../models/Award');
const AppError = require('../utils/AppError');
const { parsePagination, buildPaginationMeta, escapeRegex } = require('../utils/pagination');

function buildAwardFilter(query) {
  const filter = {};

  if (query.isActive === 'true') {
    filter.isActive = true;
  } else if (query.isActive === 'false') {
    filter.isActive = false;
  }

  if (query.search && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { eligibilityCriteria: regex },
    ];
  }

  return filter;
}

async function getAwards(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = buildAwardFilter(req.query);

    const [awards, totalRecords] = await Promise.all([
      Award.find(filter)
        .sort({ isActive: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Award.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: 'Awards fetched successfully',
      data: awards,
      pagination: buildPaginationMeta(page, limit, totalRecords),
    });
  } catch (error) {
    next(error);
  }
}

async function getAwardById(req, res, next) {
  try {
    const award = await Award.findById(req.params.id);
    if (!award) {
      return next(new AppError('Award category not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Award category fetched successfully',
      data: award,
    });
  } catch (error) {
    next(error);
  }
}

async function createAward(req, res, next) {
  try {
    const { title, description, eligibilityCriteria, isActive } = req.body;

    const award = await Award.create({
      title,
      description,
      eligibilityCriteria,
      isActive: isActive !== undefined ? isActive : true,
    });

    res.status(201).json({
      success: true,
      message: 'Award category created successfully',
      data: award,
    });
  } catch (error) {
    next(error);
  }
}

async function updateAward(req, res, next) {
  try {
    const award = await Award.findById(req.params.id);
    if (!award) {
      return next(new AppError('Award category not found', 404));
    }

    const allowedFields = ['title', 'description', 'eligibilityCriteria', 'isActive'];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        award[field] = req.body[field];
      }
    }

    await award.save();

    res.status(200).json({
      success: true,
      message: 'Award category updated successfully',
      data: award,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAwards,
  getAwardById,
  createAward,
  updateAward,
};

