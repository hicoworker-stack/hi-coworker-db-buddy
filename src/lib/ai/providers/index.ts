/**
 * Provider Registry / Factory
 *
 * This is the ONLY place where provider classes are imported.
 * The Gateway, Engine, and all pages remain completely unaware of
 * which concrete provider classes exist.
 *
 * HOW TO ADD A NEW PROVIDER
 * ─────────────────────────
 * 1. Create `src/lib/ai/providers/<name>.ts` implementing `AIProvider`
 * 2. Import it below and add a `case` to `createProvider`
 * 3. Add its name to `ProviderName` in `types.ts`
 * 4. Set VITE_AI_PROVIDER=<name> in your environment
 *
 * NOTHING else needs to change — not the Gateway, not the Engine,
 * not the Wizard, not the Results page.
 */

import type { AIProvider, ProviderName } from "../types";
import { MockProvider } from "./mock";
import { GeminiProvider } from "./gemini";

// ─── Future provider imports (uncomment when adapter is implemented) ───
// import { ClaudeProvider }   from './claude';
// import { DeepSeekProvider } from './deepseek';
// import { GrokProvider }     from './grok';
// import { OpenAIProvider }   from './openai';

/**
 * Returns the concrete `AIProvider` instance for the given provider name.
 * Falls back to `MockProvider` for unimplemented providers so the app
 * always has a working state.
 */
export function createProvider(name: ProviderName): AIProvider {
  switch (name) {
    case "mock":
      return new MockProvider();

    case "gemini":
      return new GeminiProvider();

    // ─── Uncomment as adapters are implemented ───
    // case 'claude':
    //   return new ClaudeProvider();
    // case 'deepseek':
    //   return new DeepSeekProvider();
    // case 'grok':
    //   return new GrokProvider();
    // case 'openai':
    //   return new OpenAIProvider();

    default:
      console.warn(
        `[AIProviders] Provider '${name}' is not yet implemented. ` +
          `Falling back to MockProvider.`,
      );
      return new MockProvider();
  }
}

// Re-export providers for introspection / testing
export { MockProvider } from "./mock";
export { GeminiProvider } from "./gemini";
