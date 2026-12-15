import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { Pool } from 'pg'

export const dynamic = 'force-dynamic'

let pool: Pool | null = null
let schemaReady = false

function db(): Pool | null {
  if (!process.env.DATABASE_URL) return null
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    })
    pool.on('error', (error) => console.error('[contact db]', error.message))
  }
  return pool
}

async function ensureSchema(client: Pool) {
  if (schemaReady) return
  await client.query(`
    create table if not exists leads (
      id serial primary key,
      name text not null,
      phone text not null,
      message text,
      page text,
      ip text,
      created_at timestamptz not null default now()
    )
  `)
  schemaReady = true
}

async function sendTelegram(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID
  const apiRoot = (process.env.TELEGRAM_API_ROOT || 'https://api.telegram.org').replace(/\/+$/, '')
  if (!token || !chatId) return

  try {
    const res = await fetch(apiRoot + '/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    })
    if (!res.ok) console.error('telegram failed:', res.status)
  } catch (error) {
    console.error('telegram failed:', (error as Error).message)
  }
}

async function sendEmail(lead: { name: string; phone: string; message: string }) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) return

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    requireTLS: true,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  })

  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: process.env.LEAD_EMAIL || process.env.SMTP_USER,
    subject: 'Новая заявка с agrodir.ru',
    text: [
      'Новая заявка с сайта agrodir.ru',
      '',
      'Имя: ' + lead.name,
      'Телефон: ' + lead.phone,
      'Сообщение: ' + (lead.message || '—'),
    ].join('\n'),
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const name = String(body.name || '').trim().slice(0, 120)
    const phone = String(body.phone || '').trim().slice(0, 40)
    const message = String(body.message || '').trim().slice(0, 1000)
    const consent = body.consent === true || body.consent === 'true'

    if (name.length < 2) {
      return NextResponse.json({ error: 'Укажите имя' }, { status: 400 })
    }
    if (phone.replace(/\D/g, '').length < 10) {
      return NextResponse.json({ error: 'Укажите телефон' }, { status: 400 })
    }
    if (!consent) {
      return NextResponse.json(
        { error: 'Нужно согласие на обработку персональных данных' },
        { status: 400 },
      )
    }

    const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || null
    const database = db()

    if (database) {
      await ensureSchema(database)
      await database.query(
        'insert into leads (name, phone, message, page, ip) values ($1, $2, $3, $4, $5)',
        [name, phone, message || null, body.page ? String(body.page).slice(0, 200) : null, ip],
      )
    }

    const text =
      'Новая заявка с agrodir.ru\n' +
      'Имя: ' + name + '\n' +
      'Телефон: ' + phone + '\n' +
      'Сообщение: ' + (message || '—')

    await sendTelegram(text).catch(() => {})

    try {
      await sendEmail({ name, phone, message })
    } catch (error) {
      console.error('email failed:', (error as Error).message)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('contact error:', (error as Error).message)
    return NextResponse.json({ error: 'Ошибка отправки' }, { status: 500 })
  }
}
