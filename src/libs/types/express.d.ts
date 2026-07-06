declare namespace Express {
	export interface Request {
		userId?: number
		userData?: Entity.IUser
		isGuest?: boolean;
	}
}
