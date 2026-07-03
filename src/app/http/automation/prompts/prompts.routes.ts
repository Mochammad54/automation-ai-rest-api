import { Router, requestHandler, requestValidator } from '@knittotextile/knitto-http';
import controller from './prompts.controller';
import request from './prompts.request';

const router = Router();

router.get('/automation/prompts', requestHandler(controller.list));
router.get('/automation/prompts/:id', requestHandler(controller.getById));
router.post(
	'/automation/prompts',
	requestValidator({ requestType: 'body', type: request.createPromptValidation }),
	requestHandler(controller.create)
);
router.put(
	'/automation/prompts/:id',
	requestValidator({ requestType: 'body', type: request.updatePromptValidation }),
	requestHandler(controller.update)
);
router.delete('/automation/prompts/:id', requestHandler(controller.remove));
router.post('/automation/prompts/:id/run', requestHandler(controller.run));

export default router;
