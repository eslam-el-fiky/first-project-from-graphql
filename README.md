# GraphQL Social Network

A full-stack social network learning project with an Express/GraphQL API and a
React frontend. The backend uses MongoDB, JWT authentication, and Socket.IO;
the frontend uses Vite and React.

## Requirements

- Node.js 20.6 or newer
- MongoDB, local or hosted

## Backend setup

```sh
cd backEnd
npm install
```

Copy `backEnd/.env.example` to `backEnd/.env`, then set a real MongoDB URI and
a long, private `JWT_SECRET`. Start the API with:

```sh
npm start
```

The API uses port `8080` by default; set `PORT` to override it.

## Frontend setup

In another terminal:

```sh
cd frontEnd
npm install
npm run dev
```

Use the local URL printed by Vite. For a production frontend build, run
`npm run build` from `frontEnd/`.

## Layout

- `backEnd/`: API, GraphQL schema/resolvers, authentication, and models
- `frontEnd/`: React application and Vite configuration

Environment files, dependency folders, generated builds, and logs are ignored
by Git. Never commit real credentials.
