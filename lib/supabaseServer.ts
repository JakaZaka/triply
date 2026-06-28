import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!

const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

export function createSupabaseServerClient() {
  if (!url) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL')
  }

  if (!serviceRoleKey || serviceRoleKey === 'your-service-role-key') {
    throw new Error('Missing real SUPABASE_SERVICE_ROLE_KEY for server API routes')
  }

  return createClient(url, serviceRoleKey)
}
