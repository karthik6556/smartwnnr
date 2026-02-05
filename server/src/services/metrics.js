const User = require('../models/User');
const Content = require('../models/Content');
const Order = require('../models/Order');

const DAY_MS = 24 * 60 * 60 * 1000;

const startOfDay = (date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

const formatKey = (date) => date.toISOString().slice(0, 10);

const buildDateRange = (days) => {
  const today = startOfDay(new Date());
  return Array.from({ length: days }, (_, index) => {
    const offset = days - 1 - index;
    return new Date(today.getTime() - offset * DAY_MS);
  });
};

const buildTrendSeries = (baseValue, points) => {
  let current = Math.max(5, Math.round(baseValue * 0.9));
  return Array.from({ length: points }, () => {
    const change = Math.round((Math.random() - 0.4) * baseValue * 0.05);
    current = Math.max(0, current + change);
    return current;
  });
};

const toMap = (rows) =>
  rows.reduce((acc, row) => {
    acc[row._id] = row.value;
    return acc;
  }, {});

const getMetricsSnapshot = async () => {
  const [activeUsers, totalUsers, totalContent] = await Promise.all([
    User.countDocuments({ status: 'active' }),
    User.countDocuments(),
    Content.countDocuments()
  ]);

  const revenueAgg = await Order.aggregate([
    { $match: { status: 'paid' } },
    { $group: { _id: null, total: { $sum: '$total' } } }
  ]);
  const totalRevenue = revenueAgg[0]?.total || 0;

  const dates = buildDateRange(14);
  const start = dates[0];

  const signupsAgg = await User.aggregate([
    { $match: { createdAt: { $gte: start } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        value: { $sum: 1 }
      }
    }
  ]);

  const salesAgg = await Order.aggregate([
    { $match: { createdAt: { $gte: start }, status: 'paid' } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        value: { $sum: '$total' }
      }
    }
  ]);

  const signupsMap = toMap(signupsAgg);
  const salesMap = toMap(salesAgg);

  const labels = dates.map(formatKey);
  const signupsSeries = labels.map((key) => signupsMap[key] || 0);
  const salesSeries = labels.map((key) => Math.round((salesMap[key] || 0) * 100) / 100);
  const activeSeries = buildTrendSeries(activeUsers || 1, labels.length);

  const avgOrderValue = await Order.aggregate([
    { $match: { status: 'paid' } },
    { $group: { _id: null, value: { $avg: '$total' } } }
  ]);

  const topContent = await Content.find()
    .sort({ views: -1 })
    .limit(5)
    .select('title views status updatedAt')
    .lean();

  return {
    summary: {
      activeUsers,
      totalUsers,
      totalContent,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      avgOrderValue: Math.round((avgOrderValue[0]?.value || 0) * 100) / 100,
      conversionRate: totalUsers ? Math.min(100, Math.round((activeUsers / totalUsers) * 100)) : 0
    },
    series: {
      labels,
      signups: signupsSeries,
      sales: salesSeries,
      activeUsers: activeSeries
    },
    topContent
  };
};

module.exports = { getMetricsSnapshot };
