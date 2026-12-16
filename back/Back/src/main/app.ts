import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import path from 'node:path';
import swaggerUi from 'swagger-ui-express';
import { errorHandler } from '../presentation/http/middlewares/error-handler';
import { notFoundHandler } from '../presentation/http/middlewares/not-found';
import { buildOpenApiSpec } from '../presentation/http/openapi';
import { createApiRouter } from '../presentation/http/routes';
import type { Config } from './config';
import type { Container } from './container';

const COVERS_DIR = path.resolve(__dirname, '../../public/covers');

export const createApp = (container: Container, config: Config) => {
  const app = express();
  const spec = buildOpenApiSpec(config.publicBaseUrl);

  app.disable('x-powered-by');
  app.use(cors());
  app.use(morgan('dev'));
  app.use(express.json());

  app.use('/covers', express.static(COVERS_DIR, { maxAge: '7d', immutable: false }));

  app.get('/api-docs.json', (_req, res) => {
    res.json(spec);
  });
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec, { customSiteTitle: 'Bookstore API' }));

  app.use('/api', createApiRouter(container.controllers));
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
