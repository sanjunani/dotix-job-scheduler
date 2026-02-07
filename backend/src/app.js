require('dotenv').config();
const express = require('express');
const cors = require('cors');

const jobRoutes = require('./routes/jobs.routes');

const app = express();

app.use(cors());
app.use(express.json({ type: '*/*' }));
app.use(express.urlencoded({ extended: true }));
   


app.use('/jobs', jobRoutes);

app.get('/', (req, res) => {
  res.send('Dotix Job Scheduler API Running');
});

app.listen(5000, () => {
  console.log('Server running on port 5000');
});
