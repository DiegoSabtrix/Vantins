"use client";

import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Logo } from '@/components/ui';
import { IconArrowRight, IconCheck, IconChevronDown, IconShield } from '@/components/icons';
import { trackEvent, trackMetaEvent } from '@/analytics';
import { useMediaQuery } from '@/hooks';

const campaignHeroVideos = [
  {
    src: '/assets/hero-trucks-rest-area.mp4',
    label: 'Freight operations',
  },
  {
    src: '/assets/hero-truck-aerial.mp4',
    label: 'Transportation in motion',
  },
];

type Language = 'en' | 'es';
type Step = 1 | 2;

type FormValues = {
  usdot: string;
  firstName: string;
  lastName: string;
  phone: string;
  consent: boolean;
  smsConsent: boolean;
  companyName: string;
  mcNumber: string;
  email: string;
  state: string;
  renewalDate: string;
  truckCount: string;
  driverCount: string;
  currentCarrier: string;
  freightType: string;
  coverages: string[];
  preferredContactMethod: string;
  preferredTime: string;
  comments: string;
  website: string;
};

const DEFAULT_VALUES: FormValues = {
  usdot: '',
  firstName: '',
  lastName: '',
  phone: '',
  consent: false,
  smsConsent: false,
  companyName: '',
  mcNumber: '',
  email: '',
  state: '',
  renewalDate: '',
  truckCount: '',
  driverCount: '',
  currentCarrier: '',
  freightType: '',
  coverages: ['liability', 'cargo', 'physical_damage'],
  preferredContactMethod: '',
  preferredTime: '',
  comments: '',
  website: '',
};

const COVERAGES = [
  { id: 'liability', en: 'Auto Liability', es: 'Responsabilidad civil' },
  { id: 'cargo', en: 'Motor Truck Cargo', es: 'Carga' },
  { id: 'physical_damage', en: 'Physical Damage', es: 'Daño físico' },
  { id: 'general_liability', en: 'General Liability', es: 'Responsabilidad general' },
  { id: 'bobtail', en: 'Bobtail / Non-Trucking Liability', es: 'Bobtail / Non-Trucking Liability' },
  { id: 'trailer_interchange', en: 'Trailer Interchange', es: 'Intercambio de tráiler' },
];

const COPY = {
  en: {
    switch: 'ES',
    headerCta: 'Compare my insurance',
    eyebrow: 'COMPARE BEFORE YOU RENEW',
    title: 'Renewing in the next 60 days?',
    subtitle: 'This is the time to compare. Send us your USDOT number and Vantins will review coverage options from multiple trucking insurers for your operation.',
    bullets: ['Multiple carriers in one review', 'Support in English, Spanish, by phone or WhatsApp', 'Owner-operators and fleets in Florida and Texas'],
    formEyebrow: 'START YOUR REVIEW',
    formTitle: 'Review your options',
    formStep1: 'Step 1 of 2 · Takes less than a minute',
    formStep2: 'Step 2 of 2 · Tell us about your operation',
    usdot: 'USDOT number',
    firstName: 'First name',
    lastName: 'Last name',
    phone: 'Phone / WhatsApp',
    required: 'Required',
    optional: 'Optional',
    consent: 'I accept the Privacy Policy and authorize Vantins Insurance Agency LLC to contact me by phone or email to respond to this quote request.',
    smsConsent: 'Optional: I agree to receive text messages (SMS) and WhatsApp messages from Vantins Insurance Agency LLC at the number provided, including commercial messages sent with automated systems. Consent is not a condition of purchase. Message frequency varies; message and data rates may apply. Reply STOP to cancel or HELP for help.',
    security: 'Your information travels encrypted. We never ask for your Social Security number, driver license number, or banking information in this form.',
    continue: 'Continue',
    companyName: 'Company name',
    mcNumber: 'MC / Docket',
    email: 'Email address',
    state: 'Operating state',
    select: 'Select an option',
    renewalDate: 'Renewal date',
    truckCount: 'Trucks / power units',
    driverCount: 'Drivers',
    currentCarrier: 'Current insurance company',
    freightType: 'What do you haul?',
    coverages: 'Coverages you want to review',
    contactMethod: 'How should we contact you?',
    bestTime: 'Best time to contact you',
    comments: 'Comments',
    send: 'Submit and compare',
    back: '← Back to step 1',
    step1Required: 'Complete the required fields and accept the contact authorization to continue.',
    step2Required: 'Complete your email, state, and renewal date to submit.',
    genericError: 'We could not send your request. Please try again or call us.',
    howTitle: 'How it works',
    steps: [
      ['01', 'Send your USDOT', 'We use your number to review public FMCSA information and ask only for what is missing.'],
      ['02', 'We review multiple carriers', 'We present your operation to the trucking insurers we work with and compare coverage and pricing.'],
      ['03', 'We explain your options', 'We contact you in the language you prefer, explain what we found, and you decide what is right for you.'],
    ],
    coverageTitle: 'Coverage we can review',
    coverageNote: 'Coverage availability depends on your operation and each insurer’s evaluation.',
    readyTitle: 'Have this information nearby',
    readyItems: ['USDOT and MC number', 'Renewal date', 'Driver licenses', 'Truck and trailer list (year, make, VIN)', 'Three to five years of loss runs', 'Current policy or declarations pages'],
    readyNote: 'You do not need everything to start. We can begin with your USDOT number.',
    fitTitle: 'Who we help',
    fitItems: ['Owner-operators', 'Small and mid-size fleets', 'New authorities'],
    faqTitle: 'Frequently asked questions',
    faq: [
      ['Does requesting a comparison commit me to anything?', 'No. We explain the options and you decide whether to change or stay with your current coverage.'],
      ['Why do you ask for my USDOT?', 'It lets us review public FMCSA information and ask you for fewer details.'],
      ['How long does it take?', 'It depends on the insurer and how complete your information is.'],
      ['When should I start comparing?', 'Ideally 30 to 60 days before your renewal.'],
      ['Which states do you serve?', 'Vantins currently serves operations registered in Florida and Texas.'],
      ['Can I get help in Spanish?', 'Yes. We can help in English or Spanish by phone, WhatsApp, SMS, or email.'],
    ],
    closingTitle: 'Do not renew before you compare.',
    closingText: 'A better insurance decision starts with a clear review of your operation.',
    whatsapp: 'Message us on WhatsApp',
    footerLine: 'Coverage, pricing, and availability depend on each insurer’s evaluation and approval. Requesting a quote does not obligate you to buy. Vantins serves operations in Florida and Texas.',
    privacy: 'Privacy Policy',
    terms: 'Terms and Conditions',
    stateOptions: [['FL', 'Florida'], ['TX', 'Texas'], ['OTHER', 'Other state']],
    truckOptions: ['1', '2–3', '4–9', '10–25', '26+'],
    freightOptions: ['General freight (dry van)', 'Refrigerated (reefer)', 'Flatbed', 'Hot shot', 'Car hauler', 'Last mile / delivery', 'Sand, gravel, or dump', 'Other'],
    contactOptions: ['WhatsApp', 'Phone call', 'SMS', 'Email'],
    timeOptions: ['Morning', 'Afternoon', 'Evening', 'Any time'],
  },
  es: {
    switch: 'EN',
    headerCta: 'Comparar mi seguro',
    eyebrow: 'COMPARA ANTES DE RENOVAR',
    title: '¿Renuevas en los próximos 60 días?',
    subtitle: 'Es el momento de comparar. Envíanos tu número USDOT y en Vantins revisamos opciones de cobertura de varias aseguradoras para tu operación.',
    bullets: ['Varias aseguradoras en una sola revisión', 'Atención en español o inglés, por llamada o WhatsApp', 'Owner-operators y flotas en Florida y Texas'],
    formEyebrow: 'COMIENZA TU REVISIÓN',
    formTitle: 'Revisa tus opciones',
    formStep1: 'Paso 1 de 2 · Toma menos de un minuto',
    formStep2: 'Paso 2 de 2 · Cuéntanos de tu operación',
    usdot: 'Número USDOT',
    firstName: 'Nombre',
    lastName: 'Apellido',
    phone: 'Teléfono / WhatsApp',
    required: 'Obligatorio',
    optional: 'Opcional',
    consent: 'Acepto la Política de Privacidad y autorizo a Vantins Insurance Agency LLC a contactarme por llamada o correo para responder esta solicitud de cotización.',
    smsConsent: 'Opcional: acepto recibir mensajes de texto (SMS) y WhatsApp de Vantins Insurance Agency LLC al número indicado, incluidos mensajes comerciales y enviados con sistemas automatizados. Este consentimiento no es condición para comprar. La frecuencia varía; pueden aplicar tarifas de mensajes y datos. Responde STOP para cancelar o HELP para ayuda.',
    security: 'Tu información viaja cifrada. En este formulario nunca pedimos tu número de Seguro Social, licencia de conducir ni datos bancarios.',
    continue: 'Continuar',
    companyName: 'Nombre de la empresa',
    mcNumber: 'MC / Docket',
    email: 'Correo electrónico',
    state: 'Estado donde operas',
    select: 'Selecciona una opción',
    renewalDate: 'Fecha de renovación',
    truckCount: 'Camiones / power units',
    driverCount: 'Conductores',
    currentCarrier: 'Aseguradora actual',
    freightType: '¿Qué transportas?',
    coverages: 'Coberturas que quieres revisar',
    contactMethod: '¿Cómo prefieres que te contactemos?',
    bestTime: 'Mejor horario',
    comments: 'Comentarios',
    send: 'Enviar y comparar',
    back: '← Volver al paso 1',
    step1Required: 'Completa los campos obligatorios y acepta la autorización de contacto para continuar.',
    step2Required: 'Completa tu correo, estado y fecha de renovación para enviar.',
    genericError: 'No pudimos enviar tu solicitud. Inténtalo de nuevo o llámanos.',
    howTitle: 'Así funciona',
    steps: [
      ['01', 'Nos envías tu USDOT', 'Con tu número consultamos la información pública de tu operación en FMCSA y te pedimos solo lo que falte.'],
      ['02', 'Revisamos varias aseguradoras', 'Presentamos tu operación a las aseguradoras de transporte con las que trabajamos y comparamos coberturas y precios.'],
      ['03', 'Te explicamos las opciones', 'Te contactamos en español, te mostramos lo que encontramos y tú decides si cambias o te quedas.'],
    ],
    coverageTitle: 'Coberturas que revisamos',
    coverageNote: 'La disponibilidad depende de tu operación y de la evaluación de cada aseguradora.',
    readyTitle: 'Ten esto a la mano',
    readyItems: ['USDOT y MC', 'Fecha de renovación', 'Licencias de los conductores', 'Lista de camiones y tráilers (año, marca, VIN)', 'Loss runs de 3 a 5 años', 'Póliza o declaraciones actuales'],
    readyNote: 'No necesitas todo para empezar. Con tu USDOT arrancamos.',
    fitTitle: 'Con quién trabajamos',
    fitItems: ['Owner-operators', 'Flotas pequeñas y medianas', 'Autoridades nuevas'],
    faqTitle: 'Preguntas frecuentes',
    faq: [
      ['¿Pedir la comparación me compromete a algo?', 'No. Te explicamos las opciones y tú decides si cambias o te quedas con tu cobertura actual.'],
      ['¿Por qué me piden el USDOT?', 'Para ver la información pública de tu empresa en FMCSA y pedirte menos datos.'],
      ['¿Cuánto se demora?', 'Depende de la aseguradora y de qué tan completa esté tu información.'],
      ['¿Cuándo debo empezar a comparar?', 'Lo ideal es entre 30 y 60 días antes de la renovación.'],
      ['¿En qué estados trabajan?', 'Vantins atiende actualmente operaciones registradas en Florida y Texas.'],
      ['¿Me atienden en español?', 'Sí, en español o inglés, por llamada, WhatsApp, SMS o correo.'],
    ],
    closingTitle: 'No renueves sin comparar.',
    closingText: 'Una mejor decisión de seguro comienza con una revisión clara de tu operación.',
    whatsapp: 'Escríbenos por WhatsApp',
    footerLine: 'Las coberturas, precios y disponibilidad dependen de la evaluación y aprobación de cada aseguradora. Pedir una cotización no te obliga a comprar. Vantins atiende operaciones en Florida y Texas.',
    privacy: 'Política de Privacidad',
    terms: 'Términos y Condiciones',
    stateOptions: [['FL', 'Florida'], ['TX', 'Texas'], ['OTHER', 'Otro estado']],
    truckOptions: ['1', '2–3', '4–9', '10–25', '26+'],
    freightOptions: ['Carga general (dry van)', 'Refrigerada (reefer)', 'Flatbed', 'Hot shot', 'Car hauler', 'Last mile / delivery', 'Arena, grava o volteo', 'Otro'],
    contactOptions: ['WhatsApp', 'Llamada', 'SMS', 'Correo'],
    timeOptions: ['Mañana', 'Tarde', 'Noche', 'Cualquier hora'],
  },
} as const;

function formatPhone(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function Field({ label, required, children, hint }: { label: string; required?: boolean; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block text-sm font-semibold text-[#1a2840]">
      <span>{label}{required ? <span className="ml-1 text-[#d97706]">*</span> : null}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs font-normal text-[#64748b]">{hint}</span> : null}
    </label>
  );
}

export function CampaignPage() {
  const [language, setLanguage] = useState<Language>('en');
  const [step, setStep] = useState<Step>(1);
  const [activeHeroVideo, setActiveHeroVideo] = useState(0);
  const [values, setValues] = useState<FormValues>(DEFAULT_VALUES);
  const [leadId, setLeadId] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success'>('idle');
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const copy = COPY[language];

  useEffect(() => {
    const urlLanguage = new URLSearchParams(window.location.search).get('lang');
    if (urlLanguage === 'es') setLanguage('es');
  }, []);

  const setField = <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const toggleLanguage = () => {
    const next = language === 'en' ? 'es' : 'en';
    setLanguage(next);
    const url = new URL(window.location.href);
    url.searchParams.set('lang', next);
    window.history.replaceState({}, '', url.toString());
  };

  const makeLeadId = () => {
    if (leadId) return leadId;
    const next = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `qa-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    setLeadId(next);
    return next;
  };

  const sendStage = async (stage: 'paso_1' | 'completo') => {
    const params = new URLSearchParams(window.location.search);
    const utm = {
      source: params.get('utm_source') || '',
      medium: params.get('utm_medium') || '',
      campaign: params.get('utm_campaign') || '',
      content: params.get('utm_content') || '',
      term: params.get('utm_term') || '',
      segment: params.get('utm_segment') || '',
    };
    const id = makeLeadId();
    const consentTimestamp = new Date().toISOString();
    const response = await fetch('/api/campaign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        stage,
        lead_id: id,
        language,
        usdot: values.usdot,
        first_name: values.firstName,
        last_name: values.lastName,
        phone: values.phone,
        consent: values.consent,
        sms_consent: values.smsConsent,
        company_name: values.companyName,
        mc_number: values.mcNumber,
        email: values.email,
        state: values.state,
        renewal_date: values.renewalDate,
        truck_count: values.truckCount,
        driver_count: values.driverCount,
        current_carrier: values.currentCarrier,
        freight_type: values.freightType,
        coverages: values.coverages,
        preferred_contact_method: values.preferredContactMethod,
        preferred_time: values.preferredTime,
        comments: values.comments,
        website: values.website,
        page_url: window.location.href,
        fbclid: params.get('fbclid') || '',
        utm,
        consent_text: copy.consent,
        sms_consent_text: copy.smsConsent,
        consent_timestamp: consentTimestamp,
        user_agent: navigator.userAgent,
      }),
    });
    if (!response.ok) throw new Error(stage === 'paso_1' ? copy.step1Required : copy.genericError);
  };

  async function submitStep1(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    setError('');
    try {
      await sendStage('paso_1');
      setStep(2);
      setStatus('idle');
      window.setTimeout(() => document.getElementById('campaign-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
    } catch (submissionError) {
      setStatus('idle');
      setError(submissionError instanceof Error ? submissionError.message : copy.genericError);
    }
  }

  async function submitStep2(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    setError('');
    try {
      await sendStage('completo');
      trackEvent('generate_lead', { form_type: 'meta_renewal_60_days', language });
      trackMetaEvent('Lead', { content_name: 'Vantins renewal in 60 days', form_type: 'meta_renewal_60_days', language });
      setStatus('success');
      window.setTimeout(() => document.getElementById('campaign-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
    } catch (submissionError) {
      setStatus('idle');
      setError(submissionError instanceof Error ? submissionError.message : copy.genericError);
    }
  }

  const whatsappText = language === 'es'
    ? `Hola Vantins, soy ${values.firstName} ${values.lastName}. Mi USDOT es ${values.usdot} y quiero comparar mi seguro antes de renovar.`
    : `Hi Vantins, I am ${values.firstName} ${values.lastName}. My USDOT is ${values.usdot} and I want to compare my insurance before renewal.`;
  const whatsappHref = `https://wa.me/19315758355?text=${encodeURIComponent(whatsappText)}`;
  const showNextHeroVideo = () => {
    setActiveHeroVideo((current) => (current + 1) % campaignHeroVideos.length);
  };
  const inputClass = 'mt-2 min-h-12 w-full rounded-xl border border-[#d7dee9] bg-white px-4 py-3 text-base text-[#1a2840] shadow-sm outline-none transition focus:border-[#f59e0b] focus:ring-2 focus:ring-[#f59e0b]/25';

  return (
    <div className="min-h-screen bg-[#f7f9fc] text-[#1a2840]">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b1424]/95 shadow-lg backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
          <a href="#top" aria-label="Vantins home" className="shrink-0"><Logo invert /></a>
          <div className="flex items-center gap-2 sm:gap-4">
            <button type="button" onClick={toggleLanguage} className="inline-flex h-10 items-center gap-1 rounded-full border border-white/25 px-3 text-sm font-bold text-white transition hover:border-[#f59e0b] hover:text-[#fbbf24]" aria-label={language === 'en' ? 'Switch to Spanish' : 'Cambiar a inglés'}>
              <span className={language === 'en' ? 'text-[#fbbf24]' : 'text-white/60'}>EN</span><span className="text-white/35">/</span><span className={language === 'es' ? 'text-[#fbbf24]' : 'text-white/60'}>ES</span>
            </button>
            <a href="#campaign-form" className="hidden min-h-11 items-center rounded-full bg-[#f59e0b] px-5 text-sm font-extrabold text-[#111827] transition hover:bg-[#fbbf24] sm:inline-flex">{copy.headerCta}</a>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="relative isolate overflow-hidden bg-[#0b1424] text-white">
          <div className="absolute inset-0 -z-30 bg-[#050706]" aria-hidden="true">
            <AnimatePresence initial={false}>
              <motion.video
                key={campaignHeroVideos[activeHeroVideo].src}
                className="absolute inset-0 h-full w-full object-cover"
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ opacity: { duration: 1.1 }, scale: { duration: 8 } }}
                src={campaignHeroVideos[activeHeroVideo].src}
                autoPlay={!reduceMotion}
                muted
                playsInline
                preload="auto"
                onEnded={showNextHeroVideo}
              />
            </AnimatePresence>
          </div>
          <div className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,rgba(7,16,31,.98)_0%,rgba(7,16,31,.91)_38%,rgba(7,16,31,.68)_72%,rgba(7,16,31,.84)_100%)]" aria-hidden="true" />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(7,16,31,.96)_0%,transparent_55%)]" aria-hidden="true" />
          <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1fr_470px] lg:gap-14 lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#fbbf24]">{copy.eyebrow}</p>
              <h1 className="mt-5 max-w-2xl text-[clamp(2.55rem,6vw,5.2rem)] font-black leading-[0.98] tracking-[-0.04em] text-white">{copy.title}</h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/78 sm:text-xl">{copy.subtitle}</p>
              <ul className="mt-8 grid gap-3 text-sm font-semibold text-white/90 sm:text-base">
                {copy.bullets.map((bullet) => <li key={bullet} className="flex items-start gap-3"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#f59e0b] text-[#0b1424]"><IconCheck className="h-3.5 w-3.5" /></span><span>{bullet}</span></li>)}
              </ul>
              <a href="#how-it-works" className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-[#fbbf24] underline-offset-4 hover:underline">{copy.howTitle}<IconArrowRight className="h-4 w-4" /></a>
            </div>

            <section id="campaign-form" className="scroll-mt-24 rounded-[1.75rem] border border-white/20 bg-white p-5 text-[#1a2840] shadow-[0_28px_80px_rgba(0,0,0,.35)] sm:p-7">
              {status === 'success' ? (
                <div className="py-8 text-center sm:py-12">
                  <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#e3f4de] text-[#287a20]"><IconCheck className="h-8 w-8" /></div>
                  <h2 className="mt-6 text-2xl font-black text-[#1a2840]">{language === 'es' ? '¡Listo, recibimos tus datos!' : 'Done — we received your details!'}</h2>
                  <p className="mt-3 leading-relaxed text-[#64748b]">{language === 'es' ? 'Un asesor de Vantins revisará tu USDOT y te contactará pronto. Si quieres adelantar, escríbenos por WhatsApp.' : 'A Vantins advisor will review your USDOT and contact you soon. If you want to get ahead, message us on WhatsApp.'}</p>
                  <a href={whatsappHref} target="_blank" rel="noreferrer" className="mx-auto mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-[#25D366] px-6 font-extrabold text-white shadow-sm transition hover:bg-[#1ebe5d]">{copy.whatsapp}</a>
                </div>
              ) : (
                <>
                  <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d97706]">{copy.formEyebrow}</p>
                  <h2 className="mt-2 text-2xl font-black tracking-tight text-[#1a2840] sm:text-3xl">{copy.formTitle}</h2>
                  <p className="mt-2 text-sm text-[#64748b]">{step === 1 ? copy.formStep1 : copy.formStep2}</p>
                  <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#e7ecf3]" aria-label={`Progress: step ${step} of 2`}><div className="h-full rounded-full bg-[#f59e0b] transition-all duration-300" style={{ width: step === 1 ? '50%' : '100%' }} /></div>

                  {step === 1 ? (
                    <form className="mt-6 space-y-4" onSubmit={submitStep1}>
                      <Field label={copy.usdot} required hint="1–8 digits"><input required inputMode="numeric" pattern="[0-9]{1,8}" maxLength={8} value={values.usdot} onChange={(event) => setField('usdot', event.target.value.replace(/\D/g, '').slice(0, 8))} className={inputClass} /></Field>
                      <div className="grid gap-4 sm:grid-cols-2"><Field label={copy.firstName} required><input required autoComplete="given-name" value={values.firstName} onChange={(event) => setField('firstName', event.target.value)} className={inputClass} /></Field><Field label={copy.lastName} required><input required autoComplete="family-name" value={values.lastName} onChange={(event) => setField('lastName', event.target.value)} className={inputClass} /></Field></div>
                      <Field label={copy.phone} required hint="10-digit U.S. number"><input required type="tel" inputMode="tel" autoComplete="tel" value={values.phone} onChange={(event) => setField('phone', formatPhone(event.target.value))} className={inputClass} /></Field>
                      <div className="absolute -left-[9999px]" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={values.website} onChange={(event) => setField('website', event.target.value)} /></label></div>
                      <label className="flex items-start gap-3 rounded-xl border border-[#e4e9f0] p-3 text-sm leading-relaxed text-[#475569]"><input type="checkbox" required checked={values.consent} onChange={(event) => setField('consent', event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#f59e0b]" /><span>{copy.consent} <a className="font-bold text-[#b45309] underline" href="/privacy-policy" target="_blank" rel="noreferrer">{copy.privacy}</a></span></label>
                      <label className="flex items-start gap-3 text-xs leading-relaxed text-[#64748b]"><input type="checkbox" checked={values.smsConsent} onChange={(event) => setField('smsConsent', event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#f59e0b]" /><span>{copy.smsConsent}</span></label>
                      <div className="flex gap-3 rounded-xl bg-[#f7f9fc] p-3 text-xs leading-relaxed text-[#64748b]"><IconShield className="mt-0.5 h-5 w-5 shrink-0 text-[#d97706]" /><span>{copy.security}</span></div>
                      {error ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p> : null}
                      <button type="submit" disabled={status === 'sending'} className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-[#f59e0b] px-6 py-3 font-extrabold text-[#111827] shadow-sm transition hover:bg-[#fbbf24] disabled:cursor-not-allowed disabled:opacity-60">{status === 'sending' ? (language === 'es' ? 'Enviando…' : 'Sending…') : copy.continue}<IconArrowRight className="h-5 w-5" /></button>
                    </form>
                  ) : (
                    <form className="mt-6 space-y-4" onSubmit={submitStep2}>
                      <div className="grid gap-4 sm:grid-cols-2"><Field label={copy.companyName}><input autoComplete="organization" value={values.companyName} onChange={(event) => setField('companyName', event.target.value)} className={inputClass} /></Field><Field label={copy.mcNumber}><input value={values.mcNumber} onChange={(event) => setField('mcNumber', event.target.value)} className={inputClass} /></Field></div>
                      <Field label={copy.email} required><input required type="email" autoComplete="email" value={values.email} onChange={(event) => setField('email', event.target.value)} className={inputClass} /></Field>
                      <div className="grid gap-4 sm:grid-cols-2"><Field label={copy.state} required><select required value={values.state} onChange={(event) => setField('state', event.target.value)} className={inputClass}><option value="">{copy.select}</option>{copy.stateOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field><Field label={copy.renewalDate} required><input required type="date" value={values.renewalDate} onChange={(event) => setField('renewalDate', event.target.value)} className={inputClass} /></Field></div>
                      <div className="grid gap-4 sm:grid-cols-2"><Field label={copy.truckCount}><select value={values.truckCount} onChange={(event) => setField('truckCount', event.target.value)} className={inputClass}><option value="">{copy.select}</option>{copy.truckOptions.map((option) => <option key={option}>{option}</option>)}</select></Field><Field label={copy.driverCount}><select value={values.driverCount} onChange={(event) => setField('driverCount', event.target.value)} className={inputClass}><option value="">{copy.select}</option>{copy.truckOptions.map((option) => <option key={option}>{option}</option>)}</select></Field></div>
                      <Field label={copy.currentCarrier}><input value={values.currentCarrier} onChange={(event) => setField('currentCarrier', event.target.value)} className={inputClass} /></Field>
                      <Field label={copy.freightType}><select value={values.freightType} onChange={(event) => setField('freightType', event.target.value)} className={inputClass}><option value="">{copy.select}</option>{copy.freightOptions.map((option) => <option key={option}>{option}</option>)}</select></Field>
                      <fieldset><legend className="text-sm font-semibold text-[#1a2840]">{copy.coverages}</legend><div className="mt-2 grid gap-2 sm:grid-cols-2">{COVERAGES.map((coverage) => <label key={coverage.id} className="flex min-h-11 items-center gap-3 rounded-xl border border-[#d7dee9] px-3 py-2 text-sm text-[#475569]"><input type="checkbox" checked={values.coverages.includes(coverage.id)} onChange={(event) => setField('coverages', event.target.checked ? [...values.coverages, coverage.id] : values.coverages.filter((item) => item !== coverage.id))} className="h-4 w-4 accent-[#f59e0b]" />{coverage[language]}</label>)}</div></fieldset>
                      <div className="grid gap-4 sm:grid-cols-2"><Field label={copy.contactMethod}><select value={values.preferredContactMethod} onChange={(event) => setField('preferredContactMethod', event.target.value)} className={inputClass}><option value="">{copy.select}</option>{copy.contactOptions.map((option) => <option key={option}>{option}</option>)}</select></Field><Field label={copy.bestTime}><select value={values.preferredTime} onChange={(event) => setField('preferredTime', event.target.value)} className={inputClass}><option value="">{copy.select}</option>{copy.timeOptions.map((option) => <option key={option}>{option}</option>)}</select></Field></div>
                      <Field label={copy.comments} hint={copy.optional}><textarea rows={3} value={values.comments} onChange={(event) => setField('comments', event.target.value)} className={`${inputClass} resize-y`} /></Field>
                      {error ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p> : null}
                      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between"><button type="button" onClick={() => { setStep(1); setError(''); }} className="min-h-11 rounded-full px-4 text-sm font-bold text-[#64748b] underline-offset-4 hover:text-[#1a2840] hover:underline">{copy.back}</button><button type="submit" disabled={status === 'sending'} className="inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-full bg-[#f59e0b] px-6 py-3 font-extrabold text-[#111827] shadow-sm transition hover:bg-[#fbbf24] disabled:cursor-not-allowed disabled:opacity-60">{status === 'sending' ? (language === 'es' ? 'Enviando…' : 'Sending…') : copy.send}<IconArrowRight className="h-5 w-5" /></button></div>
                    </form>
                  )}
                </>
              )}
            </section>
          </div>
        </section>

        <section id="how-it-works" className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8"><div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d97706]">VANTINS</p><h2 className="mt-3 text-3xl font-black tracking-tight text-[#1a2840] sm:text-4xl">{copy.howTitle}</h2></div><div className="mt-10 grid gap-5 md:grid-cols-3">{copy.steps.map(([number, title, text]) => <article key={number} className="rounded-3xl border border-[#e4e9f0] bg-[#f7f9fc] p-6 shadow-sm"><span className="text-4xl font-black text-[#f59e0b]">{number}</span><h3 className="mt-6 text-xl font-black text-[#1a2840]">{title}</h3><p className="mt-3 leading-relaxed text-[#64748b]">{text}</p></article>)}</div></div>
        </section>

        <section className="bg-[#f7f9fc] py-20 sm:py-24"><div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d97706]">SMARTER COVERAGE</p><h2 className="mt-3 text-3xl font-black tracking-tight text-[#1a2840] sm:text-4xl">{copy.coverageTitle}</h2></div><p className="max-w-sm text-sm leading-relaxed text-[#64748b]">{copy.coverageNote}</p></div><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{COVERAGES.map((coverage) => <article key={coverage.id} className="rounded-2xl border border-[#e4e9f0] bg-white p-5 shadow-sm"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#0b1424] text-[#fbbf24]"><IconShield className="h-5 w-5" /></div><h3 className="mt-4 font-black text-[#1a2840]">{coverage[language]}</h3><p className="mt-2 text-sm leading-relaxed text-[#64748b]">{language === 'es' ? ['La cobertura principal que exige FMCSA para operar con tu autoridad.', 'Protege la mercancía que transportas y que muchos brokers exigen.', 'Cubre tu camión y tráiler por choque, robo, incendio u otros daños.', 'Para daños a terceros fuera de la carretera, como en un muelle.', 'Para manejar sin carga o fuera de servicio cuando vas arrendado.', 'Cubre tráilers de terceros bajo un acuerdo de intercambio.'][COVERAGES.findIndex((item) => item.id === coverage.id)] : ['The primary coverage FMCSA requires to operate under your authority.', 'Protects the freight you haul and is often required by brokers.', 'Covers your truck and trailer after collision, theft, fire, or other damage.', 'For third-party damage away from the road, such as at a loading dock.', 'For driving without a load or off-duty while leased to another company.', 'Covers third-party trailers under an interchange agreement.'][COVERAGES.findIndex((item) => item.id === coverage.id)]}</p></article>)}</div></div></section>

        <section className="bg-[#0b1424] py-20 text-white sm:py-24"><div className="mx-auto grid max-w-[1200px] gap-12 px-5 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:px-8"><div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#fbbf24]">BE READY</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{copy.readyTitle}</h2><ul className="mt-8 grid gap-4 sm:grid-cols-2">{copy.readyItems.map((item) => <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-white/78"><IconCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#fbbf24]" />{item}</li>)}</ul><p className="mt-8 rounded-2xl border border-[#f59e0b]/30 bg-[#f59e0b]/10 p-4 text-sm font-semibold text-[#fde68a]">{copy.readyNote}</p></div><div className="rounded-3xl border border-white/15 bg-white/5 p-7"><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#fbbf24]">VANTINS</p><h2 className="mt-3 text-3xl font-black">{copy.fitTitle}</h2><div className="mt-7 grid gap-3">{copy.fitItems.map((item) => <div key={item} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-4 font-bold"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#f59e0b] text-[#0b1424]"><IconCheck className="h-4 w-4" /></span>{item}</div>)}</div></div></div></section>

        <section className="bg-white py-20 sm:py-24"><div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8"><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d97706]">FAQ</p><h2 className="mt-3 text-3xl font-black tracking-tight text-[#1a2840] sm:text-4xl">{copy.faqTitle}</h2><div className="mt-8 divide-y divide-[#e4e9f0] rounded-3xl border border-[#e4e9f0] bg-[#f7f9fc] px-5 sm:px-7">{copy.faq.map(([question, answer], index) => <div key={question}><button type="button" className="flex w-full items-center justify-between gap-5 py-5 text-left font-bold text-[#1a2840]" onClick={() => setOpenFaq(openFaq === index ? null : index)} aria-expanded={openFaq === index}>{question}<IconChevronDown className={`h-5 w-5 shrink-0 text-[#d97706] transition-transform ${openFaq === index ? 'rotate-180' : ''}`} /></button>{openFaq === index ? <p className="pb-5 pr-8 text-sm leading-relaxed text-[#64748b]">{answer}</p> : null}</div>)}</div></div></section>

        <section className="bg-[#f7f9fc] px-5 py-20 sm:px-6 sm:py-24"><div className="mx-auto max-w-4xl overflow-hidden rounded-[2rem] bg-[#0b1424] px-6 py-12 text-center text-white shadow-[0_25px_70px_rgba(11,20,36,.18)] sm:px-10"><h2 className="text-3xl font-black sm:text-4xl">{copy.closingTitle}</h2><p className="mx-auto mt-4 max-w-2xl text-white/70">{copy.closingText}</p><div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><a href="#campaign-form" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#f59e0b] px-7 font-extrabold text-[#111827] transition hover:bg-[#fbbf24]">{copy.headerCta}</a><a href={whatsappHref} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#25D366] px-7 font-extrabold text-white transition hover:bg-[#1ebe5d]">{copy.whatsapp}</a></div></div></section>
      </main>

      <footer className="border-t border-white/10 bg-black text-white"><div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-6 lg:px-8"><div className="flex flex-col justify-between gap-8 md:flex-row md:items-start"><div><Logo invert /><p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">Smarter Coverage. Better Protection.</p></div><div className="grid gap-3 text-sm text-white/70 sm:grid-cols-2 sm:gap-x-10"><a href="tel:+17542900308" className="hover:text-[#fbbf24]">+1 (754) 290-0308</a><a href="mailto:info@vantins.com" className="hover:text-[#fbbf24]">info@vantins.com</a><a href={whatsappHref} target="_blank" rel="noreferrer" className="hover:text-[#fbbf24]">WhatsApp +1 (931) 575-8355</a><span>Florida · Texas</span></div></div><p className="mt-10 max-w-5xl text-xs leading-relaxed text-white/45">{copy.footerLine}</p><div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-white/60"><a href="/privacy-policy" className="hover:text-[#fbbf24]">{copy.privacy}</a><a href="/terms-and-conditions" className="hover:text-[#fbbf24]">{copy.terms}</a><span>© {new Date().getFullYear()} Vantins Insurance Agency LLC</span></div></div></footer>
    </div>
  );
}
