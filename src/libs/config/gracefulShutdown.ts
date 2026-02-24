import GracefulShutdown from '@/libs/GracefulShutdown';
// import mysqlConnection from './mysqlConnection';

const gracefulShutdown = new GracefulShutdown();

// gracefulShutdown.register('MySQL Database', async () => {
// 	await mysqlConnection.poolConnection.end();
// });

export default gracefulShutdown;
