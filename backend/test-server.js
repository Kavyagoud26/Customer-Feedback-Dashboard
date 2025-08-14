const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

console.log('Starting server...');

app.use(cors());
app.use(express.json());

app.get('/test', (req, res) => {
  res.json({ message: 'Server is working!' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

console.log('Server setup complete');