import { Router, requestHandler, requestValidator } from '@knittotextile/knitto-http';
import controller from './targets.controller';
import request from './targets.request';

const router = Router();

router.get('/automation/targets', requestHandler(controller.list));
router.get('/automation/targets/:id', requestHandler(controller.getById));
router.post(
	'/automation/targets',
	requestValidator({ requestType: 'body', type: request.createTargetValidation }),
	requestHandler(controller.create)
);
router.put(
	'/automation/targets/:id',
	requestValidator({ requestType: 'body', type: request.updateTargetValidation }),
	requestHandler(controller.update)
);
router.delete('/automation/targets/:id', requestHandler(controller.remove));

export default router;
