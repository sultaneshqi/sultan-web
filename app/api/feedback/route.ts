import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { app_id, name, email, message, rating, is_public } = body

    // Validate required fields
    if (!app_id || !name?.trim() || !message?.trim()) {
      return NextResponse.json({ error: 'الحقول المطلوبة ناقصة' }, { status: 400 })
    }

    // Validate name length
    if (name.trim().length > 100) {
      return NextResponse.json({ error: 'الاسم طويل جداً' }, { status: 400 })
    }

    // Validate message length
    if (message.trim().length > 1000) {
      return NextResponse.json({ error: 'الرسالة طويلة جداً' }, { status: 400 })
    }

    // Validate rating
    const ratingNum = parseInt(rating)
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return NextResponse.json({ error: 'التقييم غير صحيح' }, { status: 400 })
    }

    // Validate email if provided
    if (email && email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json({ error: 'البريد الإلكتروني غير صحيح' }, { status: 400 })
    }

    // Check app exists
    const admin = getSupabaseAdmin()
    const { data: app } = await admin
      .from('apps')
      .select('id')
      .eq('id', app_id)
      .eq('is_published', true)
      .single()

    if (!app) {
      return NextResponse.json({ error: 'التطبيق غير موجود' }, { status: 404 })
    }

    // Insert feedback
    const { data, error } = await admin
      .from('feedback')
      .insert({
        app_id,
        name: name.trim(),
        email: email?.trim() || null,
        message: message.trim(),
        rating: ratingNum,
        is_public: Boolean(is_public),
        is_approved: false, // Requires admin approval for public
      })
      .select()
      .single()

    if (error) {
      console.error('Feedback insert error:', error)
      return NextResponse.json({ error: 'حدث خطأ في الحفظ' }, { status: 500 })
    }

    return NextResponse.json({ success: true, data }, { status: 201 })
  } catch (err) {
    console.error('Feedback API error:', err)
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 })
  }
}
