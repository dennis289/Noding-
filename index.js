import express from 'express';
import 'dotenv/config';

import authRoutes from './routes/auth.js';
import studentRoutes from './routes/students.js';
import clientRoutes from './routes/client.js';
import provisionRoutes from './routes/provision.js';


const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.use('/api/auth', authRoutes);

app.use('/api/students', studentRoutes);

app.use('/api/clients', clientRoutes);

app.use('/api/admin', provisionRoutes);

app.listen(3000, () => {
    console.log(`Example app listening on port ${port}`)
})
