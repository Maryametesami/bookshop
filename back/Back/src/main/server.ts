import { createApp } from './app';
import { loadConfig } from './config';
import { buildContainer } from './container';

const config = loadConfig();
const app = createApp(buildContainer(config), config);

app.listen(config.port, () => {
  console.log(`Bookstore API:  ${config.publicBaseUrl}/api`);
  console.log(`Swagger UI:     ${config.publicBaseUrl}/api-docs`);
});
