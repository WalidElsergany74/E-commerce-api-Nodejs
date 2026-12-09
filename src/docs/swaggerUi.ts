import { type Request, type Response } from 'express';
import { buildOpenApiDocument } from './openapi';

const SWAGGER_UI_VERSION = '5.18.2';
const SWAGGER_CDN = `https://unpkg.com/swagger-ui-dist@${SWAGGER_UI_VERSION}`;

const SWAGGER_HTML = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>E-Commerce REST API — Swagger Docs</title>
    <link
      rel="icon"
      type="image/png"
      href="${SWAGGER_CDN}/favicon-32x32.png"
      sizes="32x32"
    />
    <link rel="stylesheet" href="${SWAGGER_CDN}/swagger-ui.css" />
    <style>
      html {
        box-sizing: border-box;
        overflow-y: scroll;
      }
      *,
      *:before,
      *:after {
        box-sizing: inherit;
      }
      body {
        margin: 0;
        background: #f8fafc;
      }
      .swagger-ui .topbar {
        background-color: #0f172a;
        padding: 12px 0;
      }
      .swagger-ui .topbar .download-url-wrapper {
        display: none;
      }
      .swagger-ui .info .title {
        color: #0f172a;
      }
    </style>
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="${SWAGGER_CDN}/swagger-ui-bundle.js" crossorigin></script>
    <script src="${SWAGGER_CDN}/swagger-ui-standalone-preset.js" crossorigin></script>
    <script>
      window.onload = function () {
        window.ui = SwaggerUIBundle({
          url: '/api-docs.json',
          dom_id: '#swagger-ui',
          deepLinking: true,
          filter: true,
          persistAuthorization: true,
          displayRequestDuration: true,
          tryItOutEnabled: true,
          docExpansion: 'list',
          defaultModelsExpandDepth: -1,
          presets: [
            SwaggerUIBundle.presets.apis,
            SwaggerUIStandalonePreset
          ],
          layout: 'StandaloneLayout'
        });
      };
    </script>
  </body>
</html>`;

// @desc   Serve OpenAPI 3.0.3 specification as JSON
// @route  GET /api-docs.json
// @access public
export const getOpenApiSpec = (req: Request, res: Response): void => {
  const host = req.get('host');
  const origin = host ? `${req.protocol}://${host}` : undefined;
  res.status(200).json(buildOpenApiDocument(origin));
};

// @desc   Serve Swagger UI using CDN assets (serverless-safe on Vercel)
// @route  GET /api-docs
// @access public
export const renderSwaggerUi = (_req: Request, res: Response): void => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(SWAGGER_HTML);
};
