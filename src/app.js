import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import passport from 'passport';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import { engine } from 'express-handlebars';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import initializePassport from './config/passport.config.js';
import authRouter from './routes/auth.router.js';
import apiRouter from './routes/api.router.js';
import usersRouter from './routes/users.router.js';
import viewsRouter from './routes/views.router.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/backend2_ecommerce';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  session({
    store: MongoStore.create({
      mongoUrl: MONGO_URL,
      ttl: 60 * 60
    }),
    secret: process.env.SESSION_SECRET || 'coderSessionSecret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 1000
    }
  })
);

app.use(express.static(path.join(__dirname, '../public')));

app.engine(
  'handlebars',
  engine({
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, '../views/layouts'),
    helpers: {
      eq: (a, b) => a === b,
      firstChar: value => String(value || '').trim().charAt(0).toUpperCase(),
      formatDate: value => {
        if (!value) return '-';
        const date = new Date(value);
        return date.toLocaleString('es-MX', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        });
      }
    }
  })
);

app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, '../views'));

initializePassport();
app.use(passport.initialize());
app.use(passport.session());

app.use('/', viewsRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1', apiRouter);
app.use('/api/v1/users', usersRouter);

mongoose
  .connect(MONGO_URL)
  .then(() => console.log('MongoDB conectado'))
  .catch(err => console.error('Error conectando MongoDB:', err));

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
