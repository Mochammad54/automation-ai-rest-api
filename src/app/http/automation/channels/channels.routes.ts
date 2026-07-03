import { Router, requestHandler, requestValidator } from '@knittotextile/knitto-http';
import controller from './channels.controller';
import request from './channels.request';

const router = Router();

router.get('/automation/channels', requestHandler(controller.list));
router.get('/automation/channels/:name', requestHandler(controller.getByName));
router.post(
	'/automation/channels',
	requestValidator({ requestType: 'body', type: request.createChannelValidation }),
	requestHandler(controller.create)
);

export default router;
