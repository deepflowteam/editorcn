<script lang="ts">
  import TabsContent from "../tabs-content.svelte";
  import TabsList from "../tabs-list.svelte";
  import TabsTrigger from "../tabs-trigger.svelte";
  import Tabs from "../tabs.svelte";

  let { onclick }: { onclick?: () => void } = $props();
</script>

<Tabs defaultValue="upload">
  <TabsList>
    <TabsTrigger value="upload">Upload</TabsTrigger>
    <TabsTrigger value="url" {onclick}>Embed link</TabsTrigger>
  </TabsList>
  <TabsContent value="upload">Upload panel</TabsContent>
  <TabsContent value="url">Link panel</TabsContent>
</Tabs>
