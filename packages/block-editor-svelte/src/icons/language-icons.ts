import type { IconComponent } from "./icon-types";
import Bash from "./language-icons/bash.svelte";
import C from "./language-icons/c.svelte";
import Cpp from "./language-icons/cpp.svelte";
import Css from "./language-icons/css.svelte";
import Go from "./language-icons/go.svelte";
import Html from "./language-icons/html.svelte";
import Java from "./language-icons/java.svelte";
import Javascript from "./language-icons/javascript.svelte";
import Json from "./language-icons/json.svelte";
import Kotlin from "./language-icons/kotlin.svelte";
import Markdown from "./language-icons/markdown.svelte";
import Php from "./language-icons/php.svelte";
import Plaintext from "./language-icons/plaintext.svelte";
import Python from "./language-icons/python.svelte";
import Ruby from "./language-icons/ruby.svelte";
import Rust from "./language-icons/rust.svelte";
import Sql from "./language-icons/sql.svelte";
import Swift from "./language-icons/swift.svelte";
import Typescript from "./language-icons/typescript.svelte";
import Xml from "./language-icons/xml.svelte";
import Yaml from "./language-icons/yaml.svelte";

/** Icons for code block languages, keyed by language name. */
export const DEFAULT_LANGUAGE_ICONS: Record<string, IconComponent> = {
  bash: Bash,
  c: C,
  cpp: Cpp,
  css: Css,
  go: Go,
  html: Html,
  java: Java,
  javascript: Javascript,
  json: Json,
  kotlin: Kotlin,
  markdown: Markdown,
  php: Php,
  plaintext: Plaintext,
  python: Python,
  ruby: Ruby,
  rust: Rust,
  sql: Sql,
  swift: Swift,
  typescript: Typescript,
  xml: Xml,
  yaml: Yaml,
};
