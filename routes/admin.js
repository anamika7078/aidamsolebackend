const express = require('express');
const router = express.Router();
const getPool = require('../lib/mysql');

const RESOURCE_TABLES = {
  'case-studies': 'cms_case_studies',
  leadership: 'cms_leadership',
  'featured-work': 'cms_featured_work',
  'intelligence-briefing': 'cms_intelligence_briefing',
  testimonials: 'cms_testimonials',
  settings: 'cms_settings',
};

function getTableFromResource(resource) {
  return RESOURCE_TABLES[resource] || null;
}

router.get('/admin/stats', async (req, res) => {
  try {
    const pool = await getPool();
    const [caseStudies] = await pool.query('SELECT COUNT(*) AS total FROM cms_case_studies');
    const [leadership] = await pool.query('SELECT COUNT(*) AS total FROM cms_leadership');
    const [featuredWork] = await pool.query('SELECT COUNT(*) AS total FROM cms_featured_work');
    const [briefing] = await pool.query('SELECT COUNT(*) AS total FROM cms_intelligence_briefing');
    const [testimonials] = await pool.query('SELECT COUNT(*) AS total FROM cms_testimonials');

    res.json({
      success: true,
      data: {
        caseStudies: Number(caseStudies[0].total || 0),
        leadership: Number(leadership[0].total || 0),
        featuredWork: Number(featuredWork[0].total || 0),
        briefing: Number(briefing[0].total || 0),
        testimonials: Number(testimonials[0].total || 0),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to load stats' });
  }
});

router.get('/admin/recent', async (req, res) => {
  try {
    const pool = await getPool();
    const [rows] = await pool.query(
      `
      SELECT id, title, status, updatedAt, category FROM (
        SELECT id, title, status, updatedAt, 'Case Study' AS category FROM cms_case_studies
        UNION ALL
        SELECT id, title, status, updatedAt, 'Leadership' AS category FROM cms_leadership
        UNION ALL
        SELECT id, title, status, updatedAt, 'Featured Work' AS category FROM cms_featured_work
        UNION ALL
        SELECT id, title, status, updatedAt, 'Intelligence Briefing' AS category FROM cms_intelligence_briefing
        UNION ALL
        SELECT id, title, status, updatedAt, 'Testimonials' AS category FROM cms_testimonials
      ) AS all_content
      ORDER BY updatedAt DESC
      LIMIT 20
      `
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to load recent content' });
  }
});

router.get('/admin/:resource', async (req, res) => {
  try {
    const table = getTableFromResource(req.params.resource);
    if (!table) {
      return res.status(404).json({ success: false, error: 'Unknown resource' });
    }

    const pool = await getPool();
    const [rows] = await pool.query(
      `SELECT id, title, subtitle, status, content, meta, createdAt, updatedAt FROM ${table} ORDER BY updatedAt DESC`
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to fetch resource' });
  }
});

router.post('/admin/:resource', async (req, res) => {
  try {
    const table = getTableFromResource(req.params.resource);
    if (!table) {
      return res.status(404).json({ success: false, error: 'Unknown resource' });
    }

    const { title, subtitle, status, content, meta } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, error: 'Title is required' });
    }

    const pool = await getPool();
    const [result] = await pool.execute(
      `INSERT INTO ${table} (title, subtitle, status, content, meta) VALUES (?, ?, ?, ?, ?)`,
      [title, subtitle || null, status || 'draft', content || null, meta ? JSON.stringify(meta) : null]
    );

    const [createdRows] = await pool.execute(
      `SELECT id, title, subtitle, status, content, meta, createdAt, updatedAt FROM ${table} WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json({ success: true, data: createdRows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to create record' });
  }
});

router.put('/admin/:resource/:id', async (req, res) => {
  try {
    const table = getTableFromResource(req.params.resource);
    if (!table) {
      return res.status(404).json({ success: false, error: 'Unknown resource' });
    }

    const { title, subtitle, status, content, meta } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, error: 'Title is required' });
    }

    const pool = await getPool();
    await pool.execute(
      `UPDATE ${table} SET title = ?, subtitle = ?, status = ?, content = ?, meta = ? WHERE id = ?`,
      [title, subtitle || null, status || 'draft', content || null, meta ? JSON.stringify(meta) : null, Number(req.params.id)]
    );

    const [updatedRows] = await pool.execute(
      `SELECT id, title, subtitle, status, content, meta, createdAt, updatedAt FROM ${table} WHERE id = ?`,
      [Number(req.params.id)]
    );

    if (!updatedRows.length) {
      return res.status(404).json({ success: false, error: 'Record not found' });
    }

    res.json({ success: true, data: updatedRows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to update record' });
  }
});

router.delete('/admin/:resource/:id', async (req, res) => {
  try {
    const table = getTableFromResource(req.params.resource);
    if (!table) {
      return res.status(404).json({ success: false, error: 'Unknown resource' });
    }

    const pool = await getPool();
    const [result] = await pool.execute(`DELETE FROM ${table} WHERE id = ?`, [Number(req.params.id)]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Record not found' });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message || 'Failed to delete record' });
  }
});

module.exports = router;

