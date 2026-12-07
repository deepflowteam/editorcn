export interface ColorSwatchProps {
    color: string;
    label: string;
    variant: "text" | "highlight";
    active?: boolean;
    onSelect: (color: string) => void;
    ref?: HTMLButtonElement | null;
}
declare const ColorSwatch: import("svelte").Component<ColorSwatchProps, {}, "ref">;
type ColorSwatch = ReturnType<typeof ColorSwatch>;
export default ColorSwatch;
