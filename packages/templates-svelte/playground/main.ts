import "./app.css";
import { mount } from "svelte";

import App from "./app.svelte";

const target = document.querySelector("#app");
if (!target) {
  throw new Error("#app not found");
}

export default mount(App, { target });
