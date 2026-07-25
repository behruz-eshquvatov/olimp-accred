import LokiJSAdapter from '@nozbe/watermelondb/adapters/lokijs';
import schema from './schema';

export default new LokiJSAdapter({
  schema,
  useWebWorker: false,
  useIncrementalIndexedDB: true,
  onQuotaExceededError: (error) => console.error('Quota exceeded', error),
  onSetUpError: (error) => console.error('Loki setup error', error),
});
