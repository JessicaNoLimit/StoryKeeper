import { getHealthStatus } from '../services/health.service.js';
import { healthResponseSchema } from '../schemas/health.schema.js';

export function getHealth(_req, res) {
  const payload = healthResponseSchema.parse({
    success: true,
    data: getHealthStatus(),
  });

  return res.json(payload);
}
