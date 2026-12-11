// Capture specs for every source. Imported by the main-world interceptor,
// so keep this free of parser code.
import type { CaptureSpec } from '../core/capture';
import { threadsCapture } from './threads/capture';
import { xCapture } from './x/capture';

export const captureSpecs: CaptureSpec[] = [xCapture, threadsCapture];
