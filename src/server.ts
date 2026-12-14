import app from './app';
import { env } from './config/env';

app.listen(env.PORT, () => {
  console.log(
    `[${env.API_NAME} v${env.APP_VERSION}] listening on http://localhost:${env.PORT} (${env.NODE_ENV})`
  );
});
