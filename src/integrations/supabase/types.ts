export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      base_conocimiento: {
        Row: {
          categoria: string;
          creado_en: string;
          embedding: string | null;
          id: string;
          problema_patron: string;
          sector: string | null;
          solucion_patron: string;
          veces_reutilizado: number;
        };
        Insert: {
          categoria: string;
          creado_en?: string;
          embedding?: string | null;
          id?: string;
          problema_patron: string;
          sector?: string | null;
          solucion_patron: string;
          veces_reutilizado?: number;
        };
        Update: {
          categoria?: string;
          creado_en?: string;
          embedding?: string | null;
          id?: string;
          problema_patron?: string;
          sector?: string | null;
          solucion_patron?: string;
          veces_reutilizado?: number;
        };
        Relationships: [];
      };
      builders: {
        Row: {
          aprobado_en: string | null;
          creado_en: string;
          estado: Database["public"]["Enums"]["estado_builder"];
          habilidades: string[] | null;
          id: string;
          invitado_por: string | null;
          motivacion: string | null;
          portafolio_url: string | null;
          puntaje_reto: number | null;
          resultado_reto: string | null;
        };
        Insert: {
          aprobado_en?: string | null;
          creado_en?: string;
          estado?: Database["public"]["Enums"]["estado_builder"];
          habilidades?: string[] | null;
          id: string;
          invitado_por?: string | null;
          motivacion?: string | null;
          portafolio_url?: string | null;
          puntaje_reto?: number | null;
          resultado_reto?: string | null;
        };
        Update: {
          aprobado_en?: string | null;
          creado_en?: string;
          estado?: Database["public"]["Enums"]["estado_builder"];
          habilidades?: string[] | null;
          id?: string;
          invitado_por?: string | null;
          motivacion?: string | null;
          portafolio_url?: string | null;
          puntaje_reto?: number | null;
          resultado_reto?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "builders_id_fkey";
            columns: ["id"];
            isOneToOne: true;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "builders_invitado_por_fkey";
            columns: ["invitado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      chatbot_mensajes: {
        Row: {
          chatbot_id: string;
          contenido: string;
          creado_en: string;
          emisor: string;
          id: string;
        };
        Insert: {
          chatbot_id: string;
          contenido: string;
          creado_en?: string;
          emisor: string;
          id?: string;
        };
        Update: {
          chatbot_id?: string;
          contenido?: string;
          creado_en?: string;
          emisor?: string;
          id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chatbot_mensajes_chatbot_id_fkey";
            columns: ["chatbot_id"];
            isOneToOne: false;
            referencedRelation: "chatbots";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chatbot_mensajes_chatbot_id_fkey";
            columns: ["chatbot_id"];
            isOneToOne: false;
            referencedRelation: "chatbots_publicos";
            referencedColumns: ["id"];
          },
        ];
      };
      chatbots: {
        Row: {
          activo: boolean;
          creado_en: string;
          empresa_id: string;
          id: string;
          nombre: string;
          problema_id: string | null;
          prompt_sistema: string;
          tono: string | null;
        };
        Insert: {
          activo?: boolean;
          creado_en?: string;
          empresa_id: string;
          id?: string;
          nombre: string;
          problema_id?: string | null;
          prompt_sistema: string;
          tono?: string | null;
        };
        Update: {
          activo?: boolean;
          creado_en?: string;
          empresa_id?: string;
          id?: string;
          nombre?: string;
          problema_id?: string | null;
          prompt_sistema?: string;
          tono?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "chatbots_empresa_id_fkey";
            columns: ["empresa_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chatbots_problema_id_fkey";
            columns: ["problema_id"];
            isOneToOne: false;
            referencedRelation: "problemas";
            referencedColumns: ["id"];
          },
        ];
      };
      eventos_analitica: {
        Row: {
          creado_en: string;
          id: string;
          metadata: Json | null;
          tipo_evento: string;
          usuario_id: string | null;
        };
        Insert: {
          creado_en?: string;
          id?: string;
          metadata?: Json | null;
          tipo_evento: string;
          usuario_id?: string | null;
        };
        Update: {
          creado_en?: string;
          id?: string;
          metadata?: Json | null;
          tipo_evento?: string;
          usuario_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "eventos_analitica_usuario_id_fkey";
            columns: ["usuario_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      mensajes_diagnostico: {
        Row: {
          contenido: string;
          creado_en: string;
          emisor: string;
          id: string;
          problema_id: string;
        };
        Insert: {
          contenido: string;
          creado_en?: string;
          emisor: string;
          id?: string;
          problema_id: string;
        };
        Update: {
          contenido?: string;
          creado_en?: string;
          emisor?: string;
          id?: string;
          problema_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "mensajes_diagnostico_problema_id_fkey";
            columns: ["problema_id"];
            isOneToOne: false;
            referencedRelation: "problemas";
            referencedColumns: ["id"];
          },
        ];
      };
      notificaciones: {
        Row: {
          creado_en: string;
          destinatario_id: string;
          id: string;
          leida: boolean;
          mensaje: string;
          titulo: string;
        };
        Insert: {
          creado_en?: string;
          destinatario_id: string;
          id?: string;
          leida?: boolean;
          mensaje: string;
          titulo: string;
        };
        Update: {
          creado_en?: string;
          destinatario_id?: string;
          id?: string;
          leida?: boolean;
          mensaje?: string;
          titulo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notificaciones_destinatario_id_fkey";
            columns: ["destinatario_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      perfiles: {
        Row: {
          actualizado_en: string;
          avatar_url: string | null;
          creado_en: string;
          id: string;
          nombre_completo: string;
          nombre_empresa: string | null;
          pais: string | null;
          rol: Database["public"]["Enums"]["rol_usuario"];
          sector: string | null;
          tamano_empresa: string | null;
          telefono: string | null;
        };
        Insert: {
          actualizado_en?: string;
          avatar_url?: string | null;
          creado_en?: string;
          id: string;
          nombre_completo: string;
          nombre_empresa?: string | null;
          pais?: string | null;
          rol?: Database["public"]["Enums"]["rol_usuario"];
          sector?: string | null;
          tamano_empresa?: string | null;
          telefono?: string | null;
        };
        Update: {
          actualizado_en?: string;
          avatar_url?: string | null;
          creado_en?: string;
          id?: string;
          nombre_completo?: string;
          nombre_empresa?: string | null;
          pais?: string | null;
          rol?: Database["public"]["Enums"]["rol_usuario"];
          sector?: string | null;
          tamano_empresa?: string | null;
          telefono?: string | null;
        };
        Relationships: [];
      };
      problemas: {
        Row: {
          categoria: string | null;
          completado_en: string | null;
          creado_en: string;
          descripcion_original: string;
          empresa_id: string;
          estado: Database["public"]["Enums"]["estado_diagnostico"];
          hoja_de_ruta_ia: string | null;
          id: string;
          resumen_ia: string | null;
          titulo: string | null;
        };
        Insert: {
          categoria?: string | null;
          completado_en?: string | null;
          creado_en?: string;
          descripcion_original: string;
          empresa_id: string;
          estado?: Database["public"]["Enums"]["estado_diagnostico"];
          hoja_de_ruta_ia?: string | null;
          id?: string;
          resumen_ia?: string | null;
          titulo?: string | null;
        };
        Update: {
          categoria?: string | null;
          completado_en?: string | null;
          creado_en?: string;
          descripcion_original?: string;
          empresa_id?: string;
          estado?: Database["public"]["Enums"]["estado_diagnostico"];
          hoja_de_ruta_ia?: string | null;
          id?: string;
          resumen_ia?: string | null;
          titulo?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "problemas_empresa_id_fkey";
            columns: ["empresa_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      proyectos: {
        Row: {
          actualizado_en: string;
          builder_id: string | null;
          creado_en: string;
          estado: Database["public"]["Enums"]["estado_solicitud"];
          fecha_limite: string | null;
          id: string;
          notas_admin: string | null;
          solicitud_id: string;
        };
        Insert: {
          actualizado_en?: string;
          builder_id?: string | null;
          creado_en?: string;
          estado?: Database["public"]["Enums"]["estado_solicitud"];
          fecha_limite?: string | null;
          id?: string;
          notas_admin?: string | null;
          solicitud_id: string;
        };
        Update: {
          actualizado_en?: string;
          builder_id?: string | null;
          creado_en?: string;
          estado?: Database["public"]["Enums"]["estado_solicitud"];
          fecha_limite?: string | null;
          id?: string;
          notas_admin?: string | null;
          solicitud_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "proyectos_builder_id_fkey";
            columns: ["builder_id"];
            isOneToOne: false;
            referencedRelation: "builders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "proyectos_solicitud_id_fkey";
            columns: ["solicitud_id"];
            isOneToOne: false;
            referencedRelation: "solicitudes_personalizadas";
            referencedColumns: ["id"];
          },
        ];
      };
      solicitudes_personalizadas: {
        Row: {
          creado_en: string;
          descripcion: string;
          empresa_id: string;
          estado: Database["public"]["Enums"]["estado_solicitud"];
          id: string;
          presupuesto_estimado: number | null;
          problema_id: string | null;
          solucion_id: string | null;
        };
        Insert: {
          creado_en?: string;
          descripcion: string;
          empresa_id: string;
          estado?: Database["public"]["Enums"]["estado_solicitud"];
          id?: string;
          presupuesto_estimado?: number | null;
          problema_id?: string | null;
          solucion_id?: string | null;
        };
        Update: {
          creado_en?: string;
          descripcion?: string;
          empresa_id?: string;
          estado?: Database["public"]["Enums"]["estado_solicitud"];
          id?: string;
          presupuesto_estimado?: number | null;
          problema_id?: string | null;
          solucion_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "solicitudes_personalizadas_empresa_id_fkey";
            columns: ["empresa_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "solicitudes_personalizadas_problema_id_fkey";
            columns: ["problema_id"];
            isOneToOne: false;
            referencedRelation: "problemas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "solicitudes_personalizadas_solucion_id_fkey";
            columns: ["solucion_id"];
            isOneToOne: false;
            referencedRelation: "soluciones_recomendadas";
            referencedColumns: ["id"];
          },
        ];
      };
      soluciones_recomendadas: {
        Row: {
          creado_en: string;
          descripcion: string;
          id: string;
          prioridad: number;
          problema_id: string;
          seleccionada: boolean;
          tipo: Database["public"]["Enums"]["tipo_solucion"];
          titulo: string;
        };
        Insert: {
          creado_en?: string;
          descripcion: string;
          id?: string;
          prioridad?: number;
          problema_id: string;
          seleccionada?: boolean;
          tipo: Database["public"]["Enums"]["tipo_solucion"];
          titulo: string;
        };
        Update: {
          creado_en?: string;
          descripcion?: string;
          id?: string;
          prioridad?: number;
          problema_id?: string;
          seleccionada?: boolean;
          tipo?: Database["public"]["Enums"]["tipo_solucion"];
          titulo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "soluciones_recomendadas_problema_id_fkey";
            columns: ["problema_id"];
            isOneToOne: false;
            referencedRelation: "problemas";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      chatbots_publicos: {
        Row: {
          activo: boolean | null;
          id: string | null;
          nombre: string | null;
          tono: string | null;
        };
        Insert: {
          activo?: boolean | null;
          id?: string | null;
          nombre?: string | null;
          tono?: string | null;
        };
        Update: {
          activo?: boolean | null;
          id?: string | null;
          nombre?: string | null;
          tono?: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      es_admin: { Args: never; Returns: boolean };
      tiene_rol: {
        Args: {
          _rol: Database["public"]["Enums"]["rol_usuario"];
          _user_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      estado_builder: "invitado" | "pendiente_revision" | "aprobado" | "rechazado" | "suspendido";
      estado_diagnostico: "en_progreso" | "completado" | "abandonado" | "publicado";
      estado_solicitud:
        "recibido" | "en_revision" | "asignado" | "en_progreso" | "entregado" | "cancelado";
      rol_usuario: "empresa" | "builder" | "admin";
      tipo_solucion: "chatbot" | "automatizacion" | "dashboard" | "landing_page" | "crm" | "otra";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      estado_builder: ["invitado", "pendiente_revision", "aprobado", "rechazado", "suspendido"],
      estado_diagnostico: ["en_progreso", "completado", "abandonado", "publicado"],
      estado_solicitud: [
        "recibido",
        "en_revision",
        "asignado",
        "en_progreso",
        "entregado",
        "cancelado",
      ],
      rol_usuario: ["empresa", "builder", "admin"],
      tipo_solucion: ["chatbot", "automatizacion", "dashboard", "landing_page", "crm", "otra"],
    },
  },
} as const;
