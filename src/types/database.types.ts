export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      candidates: {
        Row: {
          id: string;
          user_id: string;
          full_name: string;
          gender: Database["public"]["Enums"]["candidate_gender"];
          birth_year: number;
          sector: string | null;
          institution: string | null;
          occupation: string | null;
          tags: string[] | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          full_name: string;
          gender: Database["public"]["Enums"]["candidate_gender"];
          birth_year: number;
          sector?: string | null;
          institution?: string | null;
          occupation?: string | null;
          tags?: string[] | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          full_name?: string;
          gender?: Database["public"]["Enums"]["candidate_gender"];
          birth_year?: number;
          sector?: string | null;
          institution?: string | null;
          occupation?: string | null;
          tags?: string[] | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      proposals: {
        Row: {
          id: string;
          user_id: string;
          groom_id: string;
          bride_id: string;
          status: Database["public"]["Enums"]["proposal_status"];
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          groom_id: string;
          bride_id: string;
          status?: Database["public"]["Enums"]["proposal_status"];
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          groom_id?: string;
          bride_id?: string;
          status?: Database["public"]["Enums"]["proposal_status"];
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "proposals_groom_id_fkey";
            columns: ["groom_id"];
            isOneToOne: false;
            referencedRelation: "candidates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "proposals_bride_id_fkey";
            columns: ["bride_id"];
            isOneToOne: false;
            referencedRelation: "candidates";
            referencedColumns: ["id"];
          },
        ];
      };
      tasks: {
        Row: {
          id: string;
          user_id: string;
          proposal_id: string;
          title: string;
          is_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          proposal_id: string;
          title: string;
          is_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          proposal_id?: string;
          title?: string;
          is_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tasks_proposal_id_fkey";
            columns: ["proposal_id"];
            isOneToOne: false;
            referencedRelation: "proposals";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      candidate_gender: "male" | "female";
      proposal_status:
        | "new_idea"
        | "inquiring"
        | "offered"
        | "dating"
        | "dropped";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type CandidateRow = Database["public"]["Tables"]["candidates"]["Row"];
export type ProposalRow = Database["public"]["Tables"]["proposals"]["Row"];
export type TaskRow = Database["public"]["Tables"]["tasks"]["Row"];
export type CandidateGender = Database["public"]["Enums"]["candidate_gender"];
export type ProposalStatus = Database["public"]["Enums"]["proposal_status"];
