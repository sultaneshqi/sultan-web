import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    if (!id) {
      return NextResponse.json({ error: 'App ID مطلوب' }, { status: 400 })
    }

    // Increment download count via RPC
    const admin = getSupabaseAdmin()
    const { error } = await admin.rpc('increment_download_count', {
      app_id: id,
    })

    if (error) {
      console.error('Download count error:', error)
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 })
  }
}
