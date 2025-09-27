require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./config/db');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/user');
const storeRoutes = require('./routes/store');
const errorHandler = require('./middlewares/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/store', storeRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 4000;

async function start() {
    try {
        await sequelize.authenticate();
        console.log('DB connected');
        // Sync models - in production use migrations
        await sequelize.sync({ alter: true });
        app.listen(PORT, () => console.log(`Server started on ${PORT}`));
    } catch (err) {
        console.error('Failed to start app:', err);
        process.exit(1);
    }
}

start();
