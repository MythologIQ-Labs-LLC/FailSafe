// FX965 (#482) consumer-test harness: a recording import UI, fake endpoints and a fresh credential
// store per call (#723: split unchanged from credentialConsumers.test.ts for the 250-line limit).

import { IntegrationCredentials } from '../../../integrations/credentials/IntegrationCredentials';
import type { EndpointReader, EndpointScope } from '../../../integrations/credentials/credentialGates';
import { migrateCredentials } from '../../../integrations/credentials/credentialMigration';
import type { ImportUi } from '../../../integrations/credentials/importUi';
import { FakeInspector, FakeSecretStore, RecordingLogger } from './fakes';

export const TOKEN = 'tok_SECRET_value_1234';
export const WS = 'file:///work/project';

export class RecordingUi implements ImportUi {
  readonly warnings: string[] = [];
  readonly errors: string[] = [];
  readonly infos: string[] = [];
  moved = 0;
  constructor(private readonly answer?: string) {}
  warn(message: string): PromiseLike<string | undefined> { this.warnings.push(message); return Promise.resolve(this.answer); }
  moveToSecureStorage(): void { this.moved++; }
  error(message: string): void { this.errors.push(message); }
  info(message: string): void { this.infos.push(message); }
  progress<T>(_title: string, task: () => Promise<T>): PromiseLike<T> { return task(); }
}

export class FakeEndpoints implements EndpointReader {
  readonly values = new Map<string, { value?: string; scope: EndpointScope }>();
  endpoint(settingKey: string) { return this.values.get(settingKey) ?? { scope: 'default' as EndpointScope }; }
}

export interface H { store: FakeSecretStore; config: FakeInspector; creds: IntegrationCredentials; endpoints: FakeEndpoints; ui: RecordingUi }

export async function h(answer?: string): Promise<H> {
  const store = new FakeSecretStore();
  const config = new FakeInspector();
  const creds = new IntegrationCredentials(store, config, new RecordingLogger());
  await creds.init();
  return { store, config, creds, endpoints: new FakeEndpoints(), ui: new RecordingUi(answer) };
}

export const flush = () => new Promise((r) => setImmediate(r));
export const migrate = (x: H) => migrateCredentials(x.creds, x.config, { staleChoice: async () => 'leave', confirmRemoval: async () => true }, new RecordingLogger());
