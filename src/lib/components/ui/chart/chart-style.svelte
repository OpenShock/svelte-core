<script lang="ts">
  import { THEMES, type ChartConfig } from './chart-utils.js';

  let { id, config }: { id: string; config: ChartConfig } = $props();

  const colorConfig = $derived(
    config ? Object.entries(config).filter(([, config]) => config.theme || config.color) : null
  );

  // The result is raw CSS and ids, keys and colors may come from data, so
  // anything that could end a declaration or rule is left out.
  const SAFE_NAME = /^[\p{L}\p{N}_-]+$/u;
  const UNSAFE_VALUE = /[;{}<>]|\/\*/;

  const themeContents = $derived.by(() => {
    if (!colorConfig || !colorConfig.length || !SAFE_NAME.test(id)) return;

    const themeContents = [];
    for (const [_theme, prefix] of Object.entries(THEMES)) {
      let content = `${prefix} [data-chart=${id}] {\n`;
      const color = colorConfig.map(([key, itemConfig]) => {
        const theme = _theme as keyof typeof itemConfig.theme;
        const color = itemConfig.theme?.[theme] || itemConfig.color;
        const safe = color && SAFE_NAME.test(key) && !UNSAFE_VALUE.test(color);
        return safe ? `\t--color-${key}: ${color};` : null;
      });

      content += color.join('\n') + '\n}';

      themeContents.push(content);
    }

    return themeContents.join('\n');
  });
</script>

{#if themeContents}
  {#key id}
    <svelte:element this={'style'}>
      {themeContents}
    </svelte:element>
  {/key}
{/if}
