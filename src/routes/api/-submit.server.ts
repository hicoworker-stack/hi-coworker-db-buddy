import type { PostgrestSingleResponse } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { empresa, sector, problema, objetivo, userId } = body as {
      empresa: string;
      sector: string;
      problema: string;
      objetivo: string;
      userId?: string;
    };

    if (!empresa || !sector || !problema || !objetivo) {
      return new Response(JSON.stringify({ error: "Campos incompletos" }), { status: 400 });
    }

    // Importar dinámicamente el cliente de servicio para evitar errores en tiempo de carga
    let supabaseAdmin: unknown;
    try {
      const mod = await import("@/integrations/supabase/client.server");
      supabaseAdmin = (mod as unknown as Record<string, unknown>).supabaseAdmin;
    } catch (e) {
      return new Response(
        JSON.stringify({ error: "SUPABASE_SERVICE_ROLE_KEY no configurada en el servidor" }),
        { status: 500 },
      );
    }

    const payload = {
      titulo: empresa,
      categoria: sector,
      descripcion_original: problema,
      resumen_ia: objetivo,
      empresa_id: userId ?? null,
      creado_en: new Date().toISOString(),
    } as Record<string, unknown>;

    const { data, error } = (await (
      supabaseAdmin as {
        from: (table: string) => {
          insert: (row: Record<string, unknown>) => {
            select: (column: string) => {
              limit: (count: number) => Promise<PostgrestSingleResponse<{ id: string | number }[]>>;
            };
          };
        };
      }
    )
      .from("problemas")
      .insert(payload)
      .select("id")
      .limit(1)) as PostgrestSingleResponse<{ id: string | number }[]>;
    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }

    const insertedId = Array.isArray(data) && data[0]?.id ? data[0].id : null;
    return new Response(JSON.stringify({ id: insertedId }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error)?.message ?? String(err) }), {
      status: 500,
    });
  }
}
