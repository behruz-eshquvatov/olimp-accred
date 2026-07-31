// This file is intentionally a stub.
// Metro bundler resolves platform-specific files FIRST:
//   - Android/iOS: adapter.native.ts (SQLiteAdapter)
//   - Web:         adapter.web.ts (LokiJSAdapter)
// This generic file should never be loaded at runtime.
import { DatabaseAdapter } from '@nozbe/watermelondb/adapters/type';

const adapter: DatabaseAdapter = null as any;
export default adapter;
