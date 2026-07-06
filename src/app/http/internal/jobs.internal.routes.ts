import { Router, requestHandler } from '@knittotextile/knitto-http';
import controller from './jobs.internal.controller';

const router = Router();

router.patch(
	'/internal/automation/jobs/:id/status',
	requestHandler(controller.updateStatusInternal)
);

export default router;
