import { performance } from 'node:perf_hooks';
import { requireValue } from '../contracts/values.js';
/** Absent fields mean unobserved. Overlapping stage durations are never summed as wall time. */
export class ExecutionObservation {
    now;
    started;
    stages = [];
    counters = {};
    activeStages = 0;
    constructor(now = () => performance.now()) {
        this.now = now;
        this.started = now();
    }
    stage(phase, source = 'runtime-direct') {
        const start = this.now();
        let finished = false;
        this.activeStages++;
        return (status, counters = {}) => {
            requireValue(!finished, 'StageAlreadyFinished', phase);
            for (const [key, value] of Object.entries(counters))
                requireValue(Number.isSafeInteger(value) && value >= 0, 'InvalidCounter', key);
            finished = true;
            this.activeStages--;
            const result = { phase, source, status, counters: { ...counters }, durationMs: this.now() - start };
            this.stages.push(result);
            for (const [key, value] of Object.entries(counters))
                this.counters[key] = (this.counters[key] ?? 0) + value;
            return result;
        };
    }
    summary(status, workload = {}, complete = true) {
        return structuredClone({ durationMs: this.now() - this.started, stages: this.stages, counters: this.counters, workload, complete: complete && this.activeStages === 0,
            observationSource: 'runtime-direct', status });
    }
}
