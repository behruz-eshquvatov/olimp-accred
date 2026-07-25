import { Platform } from 'react-native';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import LokiJSAdapter from '@nozbe/watermelondb/adapters/lokijs';
import schema from './schema';

const adapter = Platform.select<any>({
  web: new LokiJSAdapter({
    schema,
    useWebWorker: false,
    useIncrementalIndexedDB: true,
    onQuotaExceededError: (error) => console.error('Quota exceeded', error),
    onSetUpError: (error) => console.error('Loki setup error', error),
  }),
  default: new SQLiteAdapter({
    schema,
    jsi: true,
    onSetUpError: (error) => console.error('Failed to setup WatermelonDB adapter:', error),
  }),
}) as any;

export default adapter;
