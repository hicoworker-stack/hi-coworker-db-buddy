import JSZip from "jszip";

export interface DemoZipInput {
  businessName?: string;
  solutionTitle?: string;
  solutionDescription?: string;
  problemSummary?: string;
  solutionType?: string;
}

/**
 * Generates a complete standalone ZIP file containing the generated solution source code,
 * an interactive offline preview HTML file, package configuration, and README documentation.
 */
export async function generateDemoZipBuffer(data: DemoZipInput): Promise<Uint8Array> {
  const zip = new JSZip();

  const business = data.businessName || "Tu Negocio";
  const title = data.solutionTitle || "Solución Digital de IA";
  const desc =
    data.solutionDescription || "Solución interactiva inteligente desarrollada por Hi COWORKER.";
  const summary =
    data.problemSummary || "Optimización y digitalización de procesos operacionales MYPE.";
  const type = data.solutionType || "dashboard";

  // 1. README.md
  zip.file(
    "README.md",
    `# ${title} — ${business}

Esta es la solución digital y demostración interactiva desarrollada por **Hi COWORKER** para **${business}**.

## 📌 Resumen del Diagnóstico
- **Empresa / Negocio:** ${business}
- **Problema detectado:** ${summary}
- **Solución propuesta:** ${title}
- **Categoría:** ${type}

## 🚀 Cómo ejecutar localmente
1. **Vista previa inmediata:** Abre el archivo \`index.html\` haciendo doble clic en cualquier navegador web para probar la interfaz interactiva.
2. **Integración React:** Copia el componente \`App.tsx\` dentro de tu proyecto React + Vite con Tailwind CSS y Lucide Icons.

## 💬 Personalización & Acompañamiento
¿Deseas personalizar esta solución o implementarla en la infraestructura de tu empresa?
Contáctanos directamente por WhatsApp: https://wa.me/51929533430?text=Hola%2C%20me%20gustar%C3%ADa%20personalizar%20mi%20soluci%C3%B3n%20innovadora.

---
Generado por Hi COWORKER (https://hicoworker.pe)
`,
  );

  // 2. package.json
  const safeSlug = business
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  zip.file(
    "package.json",
    JSON.stringify(
      {
        name: `solucion-demo-${safeSlug || "mype"}`,
        version: "1.0.0",
        private: true,
        type: "module",
        scripts: {
          dev: "vite",
          build: "vite build",
          preview: "vite preview",
        },
        dependencies: {
          react: "^18.3.1",
          "react-dom": "^18.3.1",
          "lucide-react": "^0.460.0",
        },
        devDependencies: {
          vite: "^5.4.0",
          typescript: "^5.5.0",
        },
      },
      null,
      2,
    ),
  );

  // 3. Standalone index.html with interactive preview
  zip.file(
    "index.html",
    `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} — ${business}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Plus Jakarta Sans', sans-serif; }
  </style>
</head>
<body class="bg-neutral-950 text-neutral-100 min-h-screen flex flex-col justify-between p-4 md:p-8">
  <div class="max-w-4xl mx-auto w-full space-y-6">
    <header class="border-b border-neutral-800 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold mb-2">
          <span>⚡ CÓDIGO GENERADO POR HI COWORKER</span>
        </div>
        <h1 class="text-2xl font-extrabold text-white tracking-tight">${business}</h1>
        <p class="text-sm text-amber-400 font-semibold">${title}</p>
      </div>
      <a href="https://wa.me/51929533430?text=Hola%2C%20me%20gustar%C3%ADa%20personalizar%20mi%20soluci%C3%B3n%20innovadora." target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs transition-all shadow-md">
        💬 Personalizar solución en WhatsApp
      </a>
    </header>

    <div class="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-6 space-y-4 shadow-xl">
      <h2 class="text-base font-bold text-white border-b border-neutral-800 pb-2">Resumen de la Solución Propuesta</h2>
      <p class="text-neutral-300 text-sm leading-relaxed">${desc}</p>
      <div class="bg-neutral-950/80 border border-neutral-800 rounded-xl p-4 text-xs text-neutral-400 space-y-2">
        <p><strong class="text-amber-400">Problema detectado:</strong> ${summary}</p>
        <p><strong class="text-amber-400">Compatibilidad:</strong> Solución modular lista para conectar con APIs y servicios de IA.</p>
      </div>
    </div>
  </div>

  <footer class="text-center text-xs text-neutral-500 pt-8 border-t border-neutral-900 mt-8">
    Hi COWORKER &copy; ${new Date().getFullYear()} — Plataforma de Desarrollo Acelerado con IA
  </footer>
</body>
</html>`,
  );

  // 4. App.tsx React source component skeleton
  zip.file(
    "src/App.tsx",
    `import React from 'react';

export default function App() {
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 p-6 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="border-b border-neutral-800 pb-4">
          <span className="text-xs font-mono text-amber-400 font-bold">SOLUCIÓN HI COWORKER</span>
          <h1 className="text-2xl font-bold text-white">${business}</h1>
          <p className="text-sm text-neutral-400">${title}</p>
        </div>
        <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900 text-sm leading-relaxed">
          ${desc}
        </div>
      </div>
    </div>
  );
}
`,
  );

  return await zip.generateAsync({ type: "uint8array" });
}
