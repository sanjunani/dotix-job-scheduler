const db = require('../db');
const axios = require('axios');

/**
 * CREATE JOB
 */
exports.createJob = async (req, res) => {
  try {
    const { taskName, payload, priority } = req.body;

    if (!taskName || !priority) {
      return res.status(400).json({
        message: 'taskName and priority are required'
      });
    }

    const [result] = await db.query(
      `INSERT INTO jobs (taskName, payload, priority, status)
       VALUES (?, ?, ?, ?)`,
      [
        taskName,
        JSON.stringify(payload || {}),
        priority,
        'pending'
      ]
    );

    res.status(201).json({
      message: 'Job created successfully',
      jobId: result.insertId
    });

  } catch (error) {
    console.error('Create Job Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * GET ALL JOBS (with filters)
 */
exports.getJobs = async (req, res) => {
  try {
    const { status, priority } = req.query;

    let query = 'SELECT * FROM jobs WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (priority) {
      query += ' AND priority = ?';
      params.push(priority);
    }

    const [jobs] = await db.query(query, params);
    res.json(jobs);

  } catch (error) {
    console.error('Get Jobs Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * GET JOB BY ID
 */
exports.getJobById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      'SELECT * FROM jobs WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json(rows[0]);

  } catch (error) {
    console.error('Get Job By ID Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * RUN JOB
 */
exports.runJob = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      'SELECT * FROM jobs WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const job = rows[0];

    if (job.status !== 'pending') {
      return res.status(400).json({
        message: `Job already ${job.status}`
      });
    }

    // set status → running
    await db.query(
      'UPDATE jobs SET status = ? WHERE id = ?',
      ['running', id]
    );

    console.log('UPDATED TO RUNNING:', id);

    res.json({ message: 'Job started', jobId: id });

    // simulate background work
    setTimeout(async () => {
      try {
        const completedAt = new Date();

        await db.query(
          'UPDATE jobs SET status = ?, completedAt = ? WHERE id = ?',
          ['completed', completedAt, id]
        );

        console.log('UPDATED TO COMPLETED:', id);

        const webhookPayload = {
          jobId: job.id,
          taskName: job.taskName,
          priority: job.priority,
          payload: JSON.parse(job.payload || '{}'),
          completedAt
        };

        await axios.post(process.env.WEBHOOK_URL, webhookPayload);
        console.log('Webhook sent successfully');

      } catch (err) {
        console.error('Job completion error:', err.message);
      }
    }, 3000);

  } catch (error) {
    console.error('Run Job Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
