const express = require('express');
const { getMetricsSnapshot } = require('../services/metrics');

const router = express.Router();

router.get('/dashboard', async (_req, res) => {
  try {
    const snapshot = await getMetricsSnapshot();
    return res.json(snapshot);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load metrics.' });
  }
});

router.get('/summary', async (_req, res) => {
  try {
    const snapshot = await getMetricsSnapshot();
    return res.json(snapshot.summary);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load summary.' });
  }
});

router.get('/timeseries', async (_req, res) => {
  try {
    const snapshot = await getMetricsSnapshot();
    return res.json(snapshot.series);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load timeseries.' });
  }
});

module.exports = router;
