const express = require('express');
const cors = require('cors');

const userRoutes = require('./routes/users');
const companyRoutes = require('./routes/companies');
const categoryRoutes = require('./routes/categories');
const jobRoutes = require('./routes/jobs');
const authenticationRoutes =
    require('./routes/authentications');
const applicationRoutes =
    require('./routes/applications');
const bookmarkRoutes =
    require('./routes/bookmarks');
const profileRoutes =
    require('./routes/profile');

const errorHandler =
    require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'OpenJob RESTful API V1 is running'
    });
});

app.use(userRoutes);
app.use(companyRoutes);
app.use(categoryRoutes);
app.use(jobRoutes);
app.use(authenticationRoutes);
app.use(applicationRoutes);
app.use(bookmarkRoutes);
app.use(profileRoutes);

app.use(errorHandler);

module.exports = app;