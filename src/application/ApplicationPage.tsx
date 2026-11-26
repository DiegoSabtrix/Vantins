'use client';

import { useState, type FormEvent } from 'react';
import { LanguageToggle } from '@/components/layout/LanguageToggle';
import { IconArrowRight, IconCheck } from '@/components/icons';
import { LanguageProvider, useLang } from '@/i18n';
import { trackEvent, trackMetaEvent } from '@/analytics';
import { SALES_PHONE, SALES_PHONE_TEL, WHATSAPP_HREF } from '@/utils/constants';

type Values = {
  name: string;
  phone: string;
  email: string;
  state: string;
  coverageInterest: string;
  contactConsent: boolean;
  marketingSmsConsent: boolean;
};

const initial: Values = {
  name: '',
  phone: '',
  email: '',
  state: '',
  coverageInterest: '',
  contactConsent: false,
  marketingSmsConsent: false,
};

const copy = {
  es: {
    eyebrow: 'SEGURO COMERCIAL PARA CAMIONES',
    title: 'Encuentra la cobertura adecuada para tu operación.',
    subtitle: 'Compara opciones de seguro y precios con atención personalizada. Déjanos tus datos y un asesor te llamará para revisar tu caso.',
    primary: 'Quiero revisar mis opciones',
    call: 'Llamar ahora',
    note: 'Atención en español e inglés · Owner-operators y flotas',
    trust: [
      ['01', 'Orientación uno a uno', 'Te explicamos las opciones sin complicar el proceso.'],
      ['02', 'Opciones para tu operación', 'Revisamos liability, cargo, daño físico y más.'],
      ['03', 'Sin compromiso', 'Solicitar información no activa una póliza.'],
    ],
    formEyebrow: 'COMENCEMOS',
    formTitle: 'Cuéntanos qué necesitas',
    formIntro: 'Completa estos datos en menos de un minuto. Un asesor de Vantins te llamará para conocer tu operación y ayudarte a comparar opciones.',
    name: 'Nombre completo',
    phone: 'Teléfono',
    email: 'Correo electrónico',
    state: 'Estado donde operas',
    statePlaceholder: 'Selecciona tu estado',
    coverage: '¿Qué tipo de cobertura buscas?',
    coveragePlaceholder: 'Selecciona una opción',
    coverageOptions: ['Auto Liability', 'Motor Truck Cargo', 'Physical Damage', 'Fleet Insurance', 'New Venture', 'No estoy seguro — necesito orientación'],
    contactConsent: 'Autorizo a Vantins a contactarme por teléfono, correo electrónico o mensaje de texto para responder a esta solicitud.',
    marketingSms: 'Sí, acepto recibir mensajes promocionales ocasionales de Vantins por SMS. La frecuencia puede variar; pueden aplicar tarifas de mensajes y datos. Responde STOP para cancelar o HELP para obtener ayuda. Este consentimiento es opcional.',
    submit: 'Solicitar mis opciones',
    sending: 'Enviando solicitud…',
    disclaimer: 'Enviar este formulario no activa una póliza ni garantiza una cobertura o precio. Las opciones dependen de la información de tu operación y de la evaluación de la aseguradora.',
    successTitle: 'Recibimos tu solicitud.',
    success: 'Un asesor de Vantins revisará tus datos y se comunicará contigo. Si necesitas ayuda inmediata, puedes llamarnos o escribirnos por WhatsApp.',
    error: 'No pudimos enviar tu solicitud. Inténtalo de nuevo o llámanos.',
    help: '¿Necesitas ayuda ahora?',
    whatsapp: 'Escribir por WhatsApp',
    footer: 'Información clara para ayudarte a tomar una mejor decisión sobre tu seguro comercial.',
  },
  en: {
    eyebrow: 'COMMERCIAL TRUCK INSURANCE',
    title: 'Find coverage that fits your operation.',
    subtitle: 'Compare insurance options and pricing with personalized guidance. Leave your details and an advisor will call to review your situation.',
    primary: 'Review my options',
    call: 'Call now',
    note: 'Support in English and Spanish · Owner-operators and fleets',
    trust: [
      ['01', 'One-on-one guidance', 'We explain your options without making the process complicated.'],
      ['02', 'Options for your operation', 'Review liability, cargo, physical damage, and more.'],
      ['03', 'No obligation', 'Requesting information does not activate a policy.'],
    ],
    formEyebrow: 'LET’S GET STARTED',
    formTitle: 'Tell us what you need',
    formIntro: 'Complete these details in under a minute. A Vantins advisor will call to learn about your operation and help you compare options.',
    name: 'Full name',
    phone: 'Phone number',
    email: 'Email address',
    state: 'State of operation',
    statePlaceholder: 'Select your state',
    coverage: 'What type of coverage are you looking for?',
    coveragePlaceholder: 'Select an option',
    coverageOptions: ['Auto Liability', 'Motor Truck Cargo', 'Physical Damage', 'Fleet Insurance', 'New Venture', 'Not sure — help me choose'],
    contactConsent: 'I authorize Vantins to contact me by phone, email, or text message to respond to this request.',
    marketingSms: 'Yes, I agree to receive occasional promotional text messages from Vantins. Message frequency varies; message and data rates may apply. Reply STOP to opt out or HELP for help. This consent is optional.',
    submit: 'Request my options',
    sending: 'Sending request…',
    disclaimer: 'Submitting this form does not activate a policy or guarantee coverage or pricing. Options depend on your operation details and the insurer’s evaluation.',
    successTitle: 'We received your request.',
    success: 'A Vantins advisor will review your details and contact you. If you need immediate help, call us or message us on WhatsApp.',
    error: 'We could not send your request. Please try again or call us.',
    help: 'Need help now?',
    whatsapp: 'Message us on WhatsApp',
    footer: 'Clear information to help you make a better commercial insurance decision.',
  },
} as const;

const inputClass = 'mt-2 min-h-12 w-full rounded-xl border border-[#d7dce3] bg-white px-4 py-3 text-base text-[#12243d] outline-none transition placeholder:text-[#8a95a3] focus:border-[#e29a18] focus:ring-2 focus:ring-[#e29a18]/20';

export function ApplicationPage() {
  return <LanguageProvider defaultLang="es"><ApplicationContent /></LanguageProvider>;
}

function ApplicationContent() {
  const { lang } = useLang();
  const t = copy[lang];
  const [values, setValues] = useState<Values>(initial);
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');

  const update = (field: keyof Values, value: string | boolean) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== 'idle') return;
    setStatus('sending');
    setError('');
    try {
      const params = new URLSearchParams(window.location.search);
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          website,
          formId: 'meta_truck_application',
          utm: {
            source: params.get('utm_source'),
            medium: params.get('utm_medium'),
            campaign: params.get('utm_campaign'),
            content: params.get('utm_content'),
            term: params.get('utm_term'),
            segment: params.get('utm_segment'),
          },
        }),
      });
      const result = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(result.error || t.error);
      trackEvent('generate_lead', { form_type: 'meta_truck_application', language: lang, coverage_type: values.coverageInterest });
      trackMetaEvent('Lead', { content_name: 'Vantins Meta truck application', form_type: 'meta_truck_application', language: lang });
      setStatus('sent');
    } catch (submissionError) {
      setError(submissionError instanceof Error && submissionError.message ? submissionError.message : t.error);
      setStatus('idle');
    }
  }

  return <div className="min-h-screen bg-[#f5f7fa] text-[#10213a]">
    <header className="border-b border-white/10 bg-[#050b13] text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <a href="#top" className="text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-white/80">Commercial truck insurance</a>
        <LanguageToggle />
      </div>
    </header>

    <main id="top">
      <section className="relative isolate overflow-hidden bg-[#071a30] text-white">
        <img src="/assets/services-truck-clean.webp" alt="Commercial truck on the road" className="absolute inset-0 -z-20 h-full w-full object-cover object-[62%_55%] opacity-45" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(4,17,35,.98)_0%,rgba(4,17,35,.88)_47%,rgba(4,17,35,.48)_100%)]" />
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#f6b329]">{t.eyebrow}</p>
            <h1 className="mt-5 text-[clamp(2.45rem,7vw,4.7rem)] font-extrabold leading-[1.02] tracking-tight text-balance">{t.title}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/78">{t.subtitle}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#application-form" data-analytics-cta="application_start" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#f6a51b] px-7 py-4 text-base font-extrabold text-[#12243d] shadow-lg transition hover:bg-[#ffc04c]">{t.primary}<IconArrowRight className="h-5 w-5" /></a>
              <a href={`tel:${SALES_PHONE_TEL}`} data-analytics-cta="application_call" className="inline-flex min-h-14 items-center justify-center rounded-full border border-white/30 bg-white/5 px-7 py-4 text-base font-bold text-white transition hover:bg-white/10">{t.call}</a>
            </div>
            <p className="mt-4 text-sm font-semibold text-white/62">{t.note}</p>
          </div>
          <div className="hidden rounded-[2rem] border border-white/15 bg-[#071a30]/65 p-7 shadow-2xl backdrop-blur-sm lg:block">
            <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-[#f6b329]">{lang === 'es' ? 'Una conversación sencilla' : 'A simple conversation'}</p>
            <div className="mt-6 space-y-5">
              {t.trust.map(([number, title, description]) => <div key={number} className="flex gap-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f6a51b] text-sm font-extrabold text-[#12243d]">{number}</span><div><h2 className="font-bold text-white">{title}</h2><p className="mt-1 text-sm leading-relaxed text-white/65">{description}</p></div></div>)}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-12 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[.75fr_1.25fr] lg:items-start lg:gap-16">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#b36c00]">{t.formEyebrow}</p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{t.formTitle}</h2>
            <p className="mt-4 text-base leading-relaxed text-[#10213a]/68">{t.formIntro}</p>
            <div className="mt-8 space-y-3 lg:hidden">{t.trust.map(([number, title, description]) => <div key={number} className="flex gap-3 rounded-2xl bg-[#f5f7fa] p-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#10213a] text-xs font-extrabold text-[#f6b329]">{number}</span><div><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm leading-relaxed text-[#10213a]/62">{description}</p></div></div>)}</div>
            <div className="mt-8 hidden rounded-2xl bg-[#071a30] p-5 text-white lg:block"><p className="text-sm font-bold text-[#f6b329]">{t.help}</p><p className="mt-2 text-sm leading-relaxed text-white/65">{t.success}</p><div className="mt-4 flex flex-wrap gap-3"><a href={`tel:${SALES_PHONE_TEL}`} data-analytics-cta="application_call" className="font-bold underline underline-offset-4">{SALES_PHONE}</a><a href={WHATSAPP_HREF} data-analytics-cta="application_whatsapp" target="_blank" rel="noreferrer" className="font-bold text-[#69e596] underline underline-offset-4">{t.whatsapp}</a></div></div>
          </div>

          <div id="application-form" className="scroll-mt-6 rounded-[1.75rem] border border-[#dfe3e8] bg-[#fbfcfd] p-5 shadow-[0_20px_60px_rgba(16,33,58,.10)] sm:p-8">
            {status === 'sent' ? <div role="status" className="py-8"><div className="grid h-14 w-14 place-items-center rounded-full bg-[#e8f7ed] text-[#258548]"><IconCheck className="h-7 w-7" /></div><h3 className="mt-6 text-2xl font-extrabold">{t.successTitle}</h3><p className="mt-3 leading-relaxed text-[#10213a]/68">{t.success}</p><div className="mt-7 flex flex-col gap-3 sm:flex-row"><a href={`tel:${SALES_PHONE_TEL}`} data-analytics-cta="application_call" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#10213a] px-6 py-3 font-bold text-white">{SALES_PHONE}</a><a href={WHATSAPP_HREF} data-analytics-cta="application_whatsapp" target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#25D366] px-6 py-3 font-bold text-white">{t.whatsapp}</a></div></div> : <form onSubmit={submit}>
              <div className="absolute -left-[9999px]" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} /></label></div>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-sm font-bold sm:col-span-2">{t.name}<input required name="name" autoComplete="name" value={values.name} onChange={(event) => update('name', event.target.value)} className={inputClass} /></label>
                <label className="block text-sm font-bold">{t.phone}<input required name="phone" type="tel" autoComplete="tel" value={values.phone} onChange={(event) => update('phone', event.target.value)} className={inputClass} /></label>
                <label className="block text-sm font-bold">{t.email}<input required name="email" type="email" autoComplete="email" value={values.email} onChange={(event) => update('email', event.target.value)} className={inputClass} /></label>
                <label className="block text-sm font-bold">{t.state}<select required name="state" value={values.state} onChange={(event) => update('state', event.target.value)} className={inputClass}><option value="">{t.statePlaceholder}</option><option value="FL">Florida (FL)</option><option value="TX">Texas (TX)</option></select></label>
                <label className="block text-sm font-bold">{t.coverage}<select required name="coverageInterest" value={values.coverageInterest} onChange={(event) => update('coverageInterest', event.target.value)} className={inputClass}><option value="">{t.coveragePlaceholder}</option>{t.coverageOptions.map((option) => <option key={option}>{option}</option>)}</select></label>
              </div>
              <label className="mt-6 flex items-start gap-3 text-sm leading-relaxed text-[#10213a]/72"><input required type="checkbox" checked={values.contactConsent} onChange={(event) => update('contactConsent', event.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#e29a18]" /><span>{t.contactConsent}</span></label>
              <label className="mt-4 flex items-start gap-3 text-sm leading-relaxed text-[#10213a]/68"><input type="checkbox" checked={values.marketingSmsConsent} onChange={(event) => update('marketingSmsConsent', event.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#e29a18]" /><span>{t.marketingSms}</span></label>
              {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
              <button type="submit" disabled={status === 'sending'} className="mt-7 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#f6a51b] px-6 py-4 text-base font-extrabold text-[#12243d] shadow-md transition hover:bg-[#ffc04c] disabled:cursor-wait disabled:opacity-60">{status === 'sending' ? t.sending : t.submit}<IconArrowRight className="h-5 w-5" /></button>
              <p className="mt-4 text-xs leading-relaxed text-[#10213a]/52">{t.disclaimer} <a href="/privacy-policy" className="font-semibold underline underline-offset-2">{lang === 'es' ? 'Política de privacidad' : 'Privacy Policy'}</a> · <a href="/terms-and-conditions" className="font-semibold underline underline-offset-2">{lang === 'es' ? 'Términos y condiciones' : 'Terms and Conditions'}</a></p>
            </form>}
          </div>
        </div>
      </section>
    </main>

    <footer className="bg-[#050b13] px-5 py-8 text-white sm:px-8"><div className="mx-auto flex max-w-6xl flex-col gap-4 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between"><p>{t.footer}</p><div className="flex flex-wrap gap-4"><a href="/privacy-policy" className="underline underline-offset-4 hover:text-white">{lang === 'es' ? 'Política de privacidad' : 'Privacy Policy'}</a><a href="/terms-and-conditions" className="underline underline-offset-4 hover:text-white">{lang === 'es' ? 'Términos y condiciones' : 'Terms and Conditions'}</a></div></div></footer>
  </div>;
}
