function parsePagination(query) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

function buildPaginationMeta(page, limit, totalRecords) {
  const totalPages = Math.max(Math.ceil(totalRecords / limit), 1);

  return {
    currentPage: page,
    totalPages,
    totalRecords,
    limit,
  };
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
  parsePagination,
  buildPaginationMeta,
  escapeRegex,
};

