/**
 * Middleware ini berfungsi untuk menghandle request ke backend yang terjadi bersamaan
 * yang menyebabkan terbuatnya 2 transaksi yang sama.
 *
 * Fungsi ini hanya menghandle request dengan method PUT, PATCH, DELETE dan POST
 */

import { ExpressType } from '@knittotextile/knitto-http';
import crypto from 'crypto';

const ALLOWED_LIST_PATH = [];

const idempotencyRequest = async (
	req: ExpressType.Request,
	_res: ExpressType.Response,
	next: ExpressType.NextFunction
) => {
	if (
		['PUT', 'POST', 'PATCH', 'DELETE'].includes(req.method)
		&& !ALLOWED_LIST_PATH.includes(req.path)
	) {
		const clientIp = req.headers['x-forwarded-for'] || req.ip;
		const requestData = `${clientIp}.${req.method.toLowerCase()}.${req.path.toLowerCase()}`;

		// Generate SHA-256 hash dari request data
		const requestId = crypto
			.createHash('sha256')
			.update(requestData)
			.digest('hex');

		req.headers['x-request-id'] = requestId;
	}

	next();
};

export default idempotencyRequest;
