import { component$, useSignal, useVisibleTask$ } from "@builder.io/qwik";

export default component$(() => {
  const bridge = useSignal("checking...");

  useVisibleTask$(() => {
    bridge.value = (window as any).zero ? "available" : "not enabled";
  });

  return (
    <main>
      <p class="eyebrow">zero-native + Qwik</p>
      <h1>Qwik Example</h1>
      <p class="lede">A Qwik frontend running inside the system WebView.</p>
      <div class="card">
        <span>Native bridge</span>
        <strong>{bridge.value}</strong>
      </div>
    </main>
  );
});
