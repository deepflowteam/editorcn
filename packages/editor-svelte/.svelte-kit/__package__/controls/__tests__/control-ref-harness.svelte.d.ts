declare const ControlRefHarness: import("svelte").Component<Record<string, never>, {
    getRef: () => HTMLButtonElement | null;
}, "">;
type ControlRefHarness = ReturnType<typeof ControlRefHarness>;
export default ControlRefHarness;
