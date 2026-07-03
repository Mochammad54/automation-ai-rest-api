import { Router, requestHandler, requestValidator } from '@knittotextile/knitto-http';
import controller from './jobs.controller';
import request from './jobs.request';

const router = Router();

router.get('/automation/jobs', requestHandler(controller.list));
router.get('/automation/jobs/:id', requestHandler(controller.getById));
router.post(
	'/automation/jobs',
	requestValidator({ requestType: 'body', type: request.createJobValidation }),
	requestHandler(controller.create)
);
router.patch(
	'/automation/jobs/:id/status',
	requestValidator({ requestType: 'body', type: request.updateJobStatusValidation }),
	requestHandler(controller.updateStatus)
);

export default router;
