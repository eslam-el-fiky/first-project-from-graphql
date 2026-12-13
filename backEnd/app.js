const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const multer = require('multer');
const graphqlHttp = require('express-graphql');

const graphqlSchema = require('./graphql/schema');
const graphqlResolver = require('./graphql/resolvers');
const auth = require('./middleware/auth');

const app = express();
const imagesDirectory = process.env.VERCEL
  ? '/tmp/graphql-images'
  : path.join(__dirname, 'images');
const port = process.env.PORT || 8080;
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error('MONGODB_URI must be set in the backend environment.');
}
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in the backend environment.');
}

fs.mkdirSync(imagesDirectory, { recursive: true });

const fileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imagesDirectory);
  },
  filename: (req, file, cb) => {
    cb(
      null,
      `${Date.now()}-${crypto.randomUUID()}${path
        .extname(file.originalname)
        .toLowerCase()}`
    );
  }
});

const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === 'image/png' ||
    file.mimetype === 'image/jpg' ||
    file.mimetype === 'image/jpeg'
  ) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader(
    'Access-Control-Allow-Methods',
    'OPTIONS, GET, POST, PUT, PATCH, DELETE'
  );
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

app.use(bodyParser.json());
app.use(multer({ storage: fileStorage, fileFilter }).single('image'));
app.use('/images', express.static(imagesDirectory));
app.use(auth);

app.put('/post-image', (req, res, next) => {
  if (!req.isAuth) {
    const error = new Error('Not authenticated!');
    error.statusCode = 401;
    return next(error);
  }
  if (!req.file) {
    return res
      .status(422)
      .json({ message: 'A PNG or JPEG image is required.' });
  }
  return res
    .status(201)
    .json({
      message: 'File stored.',
      filePath: `/images/${req.file.filename}`
    });
});

app.use(
  '/graphql',
  graphqlHttp({
    schema: graphqlSchema,
    rootValue: graphqlResolver,
    graphiql: process.env.NODE_ENV !== 'production',
    formatError(err) {
      if (!err.originalError) {
        return err;
      }
      const data = err.originalError.data;
      const message = err.message || 'An error occurred.';
      const code = err.originalError.code || 500;
      return { message: message, status: code, data: data };
    }
  })
);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use((error, req, res, next) => {
  console.error(error);
  const status = error.statusCode || 500;
  res.status(status).json({ message: error.message, data: error.data });
});

async function startServer() {
  await mongoose.connect(mongoUri);
  const server = app.listen(port, () => {
    console.log(`GraphQL API listening on port ${port}.`);
  });
  const configuredOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map(origin => origin.trim())
    : '*';
  const io = require('./socket').init(server, {
    cors: { origin: configuredOrigins, methods: ['GET', 'POST'] }
  });
  io.on('connection', () => {
    console.log('Client connected.');
  });
}

if (require.main === module) {
  startServer().catch(error => {
    console.error('Could not connect to MongoDB.', error);
    process.exitCode = 1;
  });
}

module.exports = app;


