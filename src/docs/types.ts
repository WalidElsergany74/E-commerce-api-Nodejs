export type OpenApiRecord = Record<string, unknown>;
export type OpenApiPaths = Record<string, OpenApiRecord>;

export interface OpenApiServer {
  url: string;
  description: string;
}

export interface OpenApiDocument {
  openapi: '3.0.3';
  info: OpenApiRecord;
  externalDocs?: { description: string; url: string };
  servers: OpenApiServer[];
  tags: Array<{ name: string; description: string }>;
  components: OpenApiRecord;
  paths: OpenApiPaths;
}
