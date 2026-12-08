<script lang="ts">
  interface TitleProps {
    onChange: (value: string) => void;
    onEnter: (start: number, end: number) => void;
    onExit: () => void;
    placeholder: string;
    ref?: HTMLTextAreaElement | null;
    value: string;
  }

  let {
    onChange,
    onEnter,
    onExit,
    placeholder,
    ref = $bindable(null),
    value,
  }: TitleProps = $props();
</script>

<textarea
  bind:this={ref}
  aria-label="Title"
  class="placeholder:text-muted-foreground/50 field-sizing-content w-full resize-none overflow-hidden bg-transparent pl-8 text-3xl leading-tight font-semibold tracking-tight text-balance outline-none sm:text-4xl"
  oninput={(event) => onChange(event.currentTarget.value.replaceAll("\n", " "))}
  onkeydown={(event) => {
    if (event.isComposing) {
      return;
    }
    const { selectionEnd, selectionStart } = event.currentTarget;
    if (event.key === "Enter") {
      event.preventDefault();
      onEnter(selectionStart, selectionEnd);
      return;
    }
    if (event.key === "ArrowDown" && selectionStart === value.length) {
      event.preventDefault();
      onExit();
    }
  }}
  {placeholder}
  rows={1}
  {value}
></textarea>
