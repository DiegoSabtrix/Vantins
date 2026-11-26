const WEBHOOK_HOST = 'services.leadconnectorhq.com';
const LANDING = 'vantins-renovacion-60-dias';
const SOURCE_PAGE = '/campaign';
const FORM_SOURCE = 'meta_renewal_60_days';

const CONSENT_TEXT = {
  en: 'I accept the Privacy Policy and authorize Vantins Insurance Agency LLC to contact me by phone or email to respond to this quote request.',
  es: 'Acepto la Política de Privacidad y autorizo a Vantins Insurance Agency LLC a contactarme por llamada o correo para responder esta solicitud de cotización.',
};

const SMS_CONSENT_TEXT = {
  en: 'Optional: I agree to receive text messages (SMS) and WhatsApp messages from Vantins Insurance Agency LLC at the number provided, including commercial messages sent with automated systems. Consent is not a condition of purchase. Message frequency varies; message and data rates may apply. Reply STOP to cancel or HELP for help.',
  es: 'Opcional: acepto recibir mensajes de texto (SMS) y WhatsApp de Vantins Insurance Agency LLC al número indicado, incluidos mensajes comerciales y enviados con sistemas automatizados. Este consentimiento no es condición para comprar. La frecuencia varía; pueden aplicar tarifas de mensajes y datos. Responde STOP para cancelar o HELP para ayuda.',
};

const json = (body: object, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const clean = (value: unknown, max = 180) =>
  typeof value === 'string' ? value.trim().slice(0, max + 1) : '';
const validEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
const validPhone = (value: string) =>
  /^\+?[\d\s().-]{10,30}$/.test(value) && value.replace(/\D/g, '').length === 10;
const validUsdot = (value: string) => /^\d{1,8}$/.test(value);

function getEndpoint() {
  const endpoint = new URL(process.env.GHL_TRUCKING_WEBHOOK_URL || '');
  if (
    endpoint.protocol !== 'https:' ||
    endpoint.hostname !== WEBHOOK_HOST ||
    !endpoint.pathname.startsWith('/hooks/')
  ) throw new Error('Invalid webhook endpoint');
  return endpoint;
}

function utmFields(value: unknown) {
  const utm = value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
  return {
    utm_source: clean(utm.source, 100),
    utm_medium: clean(utm.medium, 100),
    utm_campaign: clean(utm.campaign, 100),
    utm_content: clean(utm.content, 100),
    utm_term: clean(utm.term, 100),
    utm_segment: clean(utm.segment, 100),
  };
}

export async function POST(request: Request) {
  let endpoint: URL;
  try {
    endpoint = getEndpoint();
  } catch {
    return json({ error: 'El formulario no está disponible. Llámanos para recibir ayuda.' }, 503);
  }

  try {
    const raw = await request.text();
    if (raw.length > 14000) return json({ error: 'La solicitud es demasiado larga.' }, 413);
    const data = JSON.parse(raw) as Record<string, unknown>;
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return json({ error: 'Revisa los datos del formulario.' }, 400);
    }
    if (clean(data.website, 100)) return json({ ok: true, skipped: true });

    const language = clean(data.language, 2) === 'es' ? 'es' : 'en';
    const stage = clean(data.stage, 20);
    const leadId = clean(data.lead_id, 80);
    const firstName = clean(data.first_name, 80);
    const lastName = clean(data.last_name, 80);
    const usdot = clean(data.usdot, 8);
    const phone = clean(data.phone, 30);
    const contactConsent = data.consent === true;
    const smsConsent = data.sms_consent === true;

    if (!['paso_1', 'completo'].includes(stage) || leadId.length < 12 || leadId.length > 80) {
      return json({ error: 'No pudimos identificar esta solicitud.' }, 400);
    }
    if (
      !validUsdot(usdot) ||
      firstName.length < 2 ||
      lastName.length < 2 ||
      !validPhone(phone) ||
      !contactConsent
    ) {
      return json({ error: 'Completa los campos obligatorios y acepta la autorización de contacto.' }, 400);
    }

    const email = clean(data.email, 254);
    const state = clean(data.state, 20).toUpperCase();
    const renewalDate = clean(data.renewal_date, 20);
    const coverages = Array.isArray(data.coverages)
      ? data.coverages.filter((item): item is string => typeof item === 'string').slice(0, 6)
      : [];
    if (stage === 'completo' && (!validEmail(email) || !['FL', 'TX', 'OTHER'].includes(state) || !renewalDate)) {
      return json({ error: 'Completa el correo, el estado y la fecha de renovación.' }, 400);
    }
    if (coverages.some((item) => item.length > 80)) {
      return json({ error: 'Revisa las coberturas seleccionadas.' }, 400);
    }

    const submittedAt = new Date().toISOString();
    const payload = {
      event: 'website_lead',
      source: `vantins.com${SOURCE_PAGE}`,
      page_source: SOURCE_PAGE,
      origin_page: 'https://www.vantins.com/campaign',
      form_source: FORM_SOURCE,
      form_type: 'Meta — Renewal in 60 Days',
      landing: LANDING,
      lead_id: leadId,
      stage,
      submitted_at: submittedAt,
      page_url: clean(data.page_url, 500) || 'https://www.vantins.com/campaign',
      language,
      first_name: firstName,
      last_name: lastName,
      name: `${firstName} ${lastName}`,
      phone,
      usdot,
      company_name: clean(data.company_name, 120),
      mc_number: clean(data.mc_number, 40),
      email,
      state,
      renewal_date: renewalDate,
      truck_count: clean(data.truck_count, 30),
      driver_count: clean(data.driver_count, 30),
      current_carrier: clean(data.current_carrier, 120),
      freight_type: clean(data.freight_type, 100),
      coverage_interests: coverages,
      coverage_interests_text: coverages.join(', '),
      preferred_contact_method: clean(data.preferred_contact_method, 30),
      preferred_time: clean(data.preferred_time, 30),
      comments: clean(data.comments, 600),
      consent: 'yes',
      consent_text: clean(data.consent_text, 600) || CONSENT_TEXT[language],
      sms_consent: smsConsent ? 'yes' : 'no',
      sms_consent_text: smsConsent ? (clean(data.sms_consent_text, 800) || SMS_CONSENT_TEXT[language]) : '',
      consent_timestamp: clean(data.consent_timestamp, 60) || submittedAt,
      user_agent: clean(data.user_agent, 500) || clean(request.headers.get('user-agent'), 500),
      fbclid: clean(data.fbclid, 200),
      lead_status: 'Nuevo registro — llamar',
      marketing_sms_consent: smsConsent,
      internal_notification_line: `${firstName} ${lastName} | ${phone} | USDOT ${usdot} | ${state || 'Estado pendiente'} | ${stage}`,
      ...utmFields(data.utm),
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return json({ error: 'No pudimos enviar tu solicitud. Inténtalo de nuevo.' }, 502);
    return json({ ok: true, lead_id: leadId, stage });
  } catch {
    return json({ error: 'No pudimos enviar tu solicitud. Inténtalo de nuevo.' }, 502);
  }
}
