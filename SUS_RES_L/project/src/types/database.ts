export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      waste_locations: {
        Row: {
          id: string
          name: string
          type: string
          address: string
          latitude: number
          longitude: number
          description: string
          contact_phone: string
          contact_email: string
          operating_hours: string
          accepted_materials: Json
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          type: string
          address: string
          latitude: number
          longitude: number
          description?: string
          contact_phone?: string
          contact_email?: string
          operating_hours?: string
          accepted_materials?: Json
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: string
          address?: string
          latitude?: number
          longitude?: number
          description?: string
          contact_phone?: string
          contact_email?: string
          operating_hours?: string
          accepted_materials?: Json
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

export type WasteLocation = Database['public']['Tables']['waste_locations']['Row'];
