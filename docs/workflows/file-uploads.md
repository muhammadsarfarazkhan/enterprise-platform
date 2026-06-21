# File Upload Workflow

Job evidence is uploaded through:

`POST /api/v1/jobs/:id/upload`

The backend stores:

- public URL
- storage key
- content type
- attachment type

The `StorageService` currently implements local disk storage and exposes a clear seam for S3/R2/GCS.
