export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      ai_access_state: {
        Row: {
          blocked: boolean
          owner_id: string
          reason: string
          status: number
          updated_at: string
        }
        Insert: {
          blocked?: boolean
          owner_id: string
          reason?: string
          status?: number
          updated_at?: string
        }
        Update: {
          blocked?: boolean
          owner_id?: string
          reason?: string
          status?: number
          updated_at?: string
        }
        Relationships: []
      }
      disc_acessos: {
        Row: {
          avaliacao_id: string
          created_at: string
          expires_at: string
          id: string
          owner_id: string
          revoked: boolean
          token: string
        }
        Insert: {
          avaliacao_id: string
          created_at?: string
          expires_at: string
          id?: string
          owner_id?: string
          revoked?: boolean
          token: string
        }
        Update: {
          avaliacao_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          owner_id?: string
          revoked?: boolean
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "disc_acessos_avaliacao_id_fkey"
            columns: ["avaliacao_id"]
            isOneToOne: true
            referencedRelation: "disc_registros"
            referencedColumns: ["id"]
          },
        ]
      }
      disc_convites: {
        Row: {
          cliente_id: string
          cliente_nome: string
          created_at: string
          id: string
          owner_id: string
          perfil_adaptado: Json | null
          perfil_natural: Json | null
          respondido_em: string | null
          respostas: Json | null
          status: string
          token: string
        }
        Insert: {
          cliente_id: string
          cliente_nome: string
          created_at?: string
          id?: string
          owner_id?: string
          perfil_adaptado?: Json | null
          perfil_natural?: Json | null
          respondido_em?: string | null
          respostas?: Json | null
          status?: string
          token: string
        }
        Update: {
          cliente_id?: string
          cliente_nome?: string
          created_at?: string
          id?: string
          owner_id?: string
          perfil_adaptado?: Json | null
          perfil_natural?: Json | null
          respondido_em?: string | null
          respostas?: Json | null
          status?: string
          token?: string
        }
        Relationships: []
      }
      disc_plano_acessos: {
        Row: {
          cliente_id: string
          created_at: string
          destinatario: string
          expires_at: string
          id: string
          nome: string
          owner_id: string
          revoked: boolean
          token: string
        }
        Insert: {
          cliente_id: string
          created_at?: string
          destinatario: string
          expires_at: string
          id?: string
          nome: string
          owner_id?: string
          revoked?: boolean
          token: string
        }
        Update: {
          cliente_id?: string
          created_at?: string
          destinatario?: string
          expires_at?: string
          id?: string
          nome?: string
          owner_id?: string
          revoked?: boolean
          token?: string
        }
        Relationships: []
      }
      disc_planos: {
        Row: {
          analise_id: string | null
          aprovado_em: string | null
          cliente_id: string
          created_at: string
          id: string
          owner_id: string
          plano: Json
          versao: number
        }
        Insert: {
          analise_id?: string | null
          aprovado_em?: string | null
          cliente_id: string
          created_at?: string
          id?: string
          owner_id?: string
          plano: Json
          versao?: number
        }
        Update: {
          analise_id?: string | null
          aprovado_em?: string | null
          cliente_id?: string
          created_at?: string
          id?: string
          owner_id?: string
          plano?: Json
          versao?: number
        }
        Relationships: []
      }
      disc_registros: {
        Row: {
          cliente_id: string | null
          conteudo: Json
          created_at: string
          id: string
          owner_id: string
          parent_id: string | null
          revisao: number
          tipo: string
          updated_at: string
        }
        Insert: {
          cliente_id?: string | null
          conteudo?: Json
          created_at?: string
          id?: string
          owner_id?: string
          parent_id?: string | null
          revisao?: number
          tipo: string
          updated_at?: string
        }
        Update: {
          cliente_id?: string | null
          conteudo?: Json
          created_at?: string
          id?: string
          owner_id?: string
          parent_id?: string | null
          revisao?: number
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "disc_registros_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "disc_registros"
            referencedColumns: ["id"]
          },
        ]
      }
      disc_revisoes: {
        Row: {
          conteudo: Json
          created_at: string
          id: string
          owner_id: string
          registro_id: string
          revisao: number
        }
        Insert: {
          conteudo: Json
          created_at?: string
          id?: string
          owner_id: string
          registro_id: string
          revisao: number
        }
        Update: {
          conteudo?: Json
          created_at?: string
          id?: string
          owner_id?: string
          registro_id?: string
          revisao?: number
        }
        Relationships: [
          {
            foreignKeyName: "disc_revisoes_registro_id_fkey"
            columns: ["registro_id"]
            isOneToOne: false
            referencedRelation: "disc_registros"
            referencedColumns: ["id"]
          },
        ]
      }
      mentoring_clients: {
        Row: {
          activated_at: string | null
          auth_user_id: string | null
          cpf_hash: string
          email: string
          id: string
          invited_at: string | null
          local_client_id: string
          owner_id: string
          snapshot: Json
          updated_at: string
        }
        Insert: {
          activated_at?: string | null
          auth_user_id?: string | null
          cpf_hash: string
          email: string
          id?: string
          invited_at?: string | null
          local_client_id: string
          owner_id: string
          snapshot?: Json
          updated_at?: string
        }
        Update: {
          activated_at?: string | null
          auth_user_id?: string | null
          cpf_hash?: string
          email?: string
          id?: string
          invited_at?: string | null
          local_client_id?: string
          owner_id?: string
          snapshot?: Json
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: string
          user_id: string
        }
        Insert: {
          id?: string
          role: string
          user_id: string
        }
        Update: {
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_cv_admin: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
