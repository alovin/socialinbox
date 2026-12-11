// Main-world entry point. Runs at document_start inside the page's JS context.
import { captureSpecs } from '../sources/captures';
import { installInterceptor } from './intercept';

const spec = captureSpecs.find((s) => s.matchHost(location.hostname));
if (spec) installInterceptor(window, spec);
