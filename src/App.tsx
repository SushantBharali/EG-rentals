import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, Check, ChevronRight, Clock3, Mail, MapPin, Menu, MessageCircle, Minus, ShieldCheck, Sparkles, X } from 'lucide-react';
import { ScrollBikeBackground } from '@/components/ScrollBikeBackground';
import { isLiveDataConfigured, supabase } from '@/lib/supabase';
import OwnerPanel from './components/OwnerPanel';

type Category = 'bike' | 'scooty';
type Section = 'home' | 'bikes' | 'scooties' | 'about' | 'contact';
type AvailabilityStatus = 'idle' | 'checking' | 'available' | 'unavailable' | 'error';

type Vehicle = {
  id: string;
  name: string;
  category: Category;
  daily_rate: number;
  description: string;
  image_url: string | null;
  active: boolean;
  specs: string[];
  accent: string;
};

type Period = {
  vehicle_id: string;
  pickup_date: string;
  return_date: string;
};

type Booking = Period & { status: string };
type BlockedDate = Omit<Period, 'pickup_date' | 'return_date'> & { start_date: string; end_date: string };

const OWNER_WHATSAPP = import.meta.env.VITE_OWNER_WHATSAPP ?? '916002303490';
const OWNER_PHONE_DISPLAY = import.meta.env.VITE_OWNER_PHONE_DISPLAY ?? '+91 83999 94183';
const SERVICE_AREA = import.meta.env.VITE_SERVICE_AREA ?? 'Hockey Stadium Road, Bhetapara, Guwahati';
const today = new Date();
const todayString = today.toISOString().slice(0, 10);

const demoVehicles: Vehicle[] = [
  {
    id: 'xpulse-200',
    name: 'Xpulse 200',
    category: 'bike',
    daily_rate: 999,
    description: 'A light adventure motorcycle for city streets, weekend trails, and open-road plans.',
    image_url: 'https://www.motofichas.com/images/phocagallery/hero/xpulse-200-pro/10-hero-xpulse-200-pro-2026-estudio-blanco-01.jpg',
    active: true,
    specs: ['200 cc engine', '5-speed manual', '2 seats'],
    accent: 'orange',
  },
  {
    id: 'himalayan-411',
    name: 'Himalayan 411',
    category: 'bike',
    daily_rate: 1299,
    description: 'A capable touring motorcycle made for long rides, rough roads, and bigger adventures.',
    image_url: 'https://images.91wheels.com/assets/b_images/main/models/profile/profile1702880446.png?w=1100&q=40',
    active: true,
    specs: ['411 cc engine', '5-speed manual', '2 seats'],
    accent: 'moss',
  },
  {
    id: 'himalayan-450',
    name: 'Himalayan 450',
    category: 'bike',
    daily_rate: 1599,
    description: 'A modern adventure tourer with strong performance for highways and challenging routes.',
    image_url: 'https://images.91wheels.com/assets/b_images/gallery/royalenfield/himalayan-450/royalenfield-himalayan-450-0-1766235092.png?w=1100&q=40',
    active: true,
    specs: ['452 cc engine', '6-speed manual', '2 seats'],
    accent: 'stone',
  },
  {
    id: 'meteor-350',
    name: 'Meteor 350',
    category: 'bike',
    daily_rate: 1299,
    description: 'A relaxed cruiser designed for smooth highway miles and comfortable everyday touring.',
    image_url: 'https://images.91wheels.com/assets/b_images/gallery/royalenfield/meteor-350/royalenfield-meteor-350-0-1768629932.png?w=1100&q=40',
    active: true,
    specs: ['349 cc engine', '5-speed manual', '2 seats'],
    accent: 'orange',
  },
  {
    id: 'scram-411',
    name: 'Scram 411',
    category: 'bike',
    daily_rate: 1299,
    description: 'A nimble scrambler for urban commutes, back roads, and easygoing weekend escapes.',
    image_url: 'https://images.91wheels.com/assets/b_images/gallery/royalenfield/scram-411/royalenfield-scram-411-3-1778240418.jpg?w=1100&q=40',
    active: true,
    specs: ['411 cc engine', '5-speed manual', '2 seats'],
    accent: 'moss',
  },
  {
    id: 'ronin-225',
    name: 'Ronin 225',
    category: 'bike',
    daily_rate: 999,
    description: 'A distinctive urban motorcycle with a relaxed stance and easy, responsive handling.',
    image_url: 'https://images.91wheels.com/assets/b_images/gallery/tvs/ronin-225/tvs-ronin-225-0-1790164361.png?w=1100&q=40',
    active: true,
    specs: ['225 cc engine', '5-speed manual', '2 seats'],
    accent: 'stone',
  },
  {
    id: 'hunter-350',
    name: 'Hunter 350',
    category: 'bike',
    daily_rate: 1199,
    description: 'A compact roadster with agile handling for city rides and short weekend routes.',
    image_url: 'https://images.91wheels.com/assets/b_images/gallery/royalenfield/hunter-350/royalenfield-hunter-350-0-1768629127.png?w=1100&q=40',
    active: true,
    specs: ['349 cc engine', '5-speed manual', '2 seats'],
    accent: 'orange',
  },
  {
    id: 'classic-350',
    name: 'Classic 350',
    category: 'bike',
    daily_rate: 1199,
    description: 'A timeless motorcycle with a comfortable ride for unhurried city and highway journeys.',
    image_url: 'https://images.91wheels.com/assets/b_images/gallery/royalenfield/classic-350/royalenfield-classic-350-0-1768628135.png?w=1100&q=40',
    active: true,
    specs: ['349 cc engine', '5-speed manual', '2 seats'],
    accent: 'moss',
  },
  {
    id: 'ntorq-125-xt',
    name: 'NTORQ 125XT',
    category: 'scooty',
    daily_rate: 699,
    description: 'A sporty automatic scooter with a lively feel for quick city trips and daily errands.',
    image_url: 'https://cdn.bikedekho.com/processedimages/tvs/ntorq-125/source/ntorq-1256a3e458edb293.jpg?imwidth=600&impolicy=resize',
    active: true,
    specs: ['124.8 cc engine', 'Automatic', '2 seats'],
    accent: 'orange',
  },
  {
    id: 'ntorq-125',
    name: 'NTORQ 125',
    category: 'scooty',
    daily_rate: 599,
    description: 'A practical automatic scooter with sporty styling for busy streets and everyday travel.',
    image_url: 'https://cdn.bikedekho.com/processedimages/tvs/ntorq-125/source/ntorq-1256a3e458edb293.jpg?imwidth=600&impolicy=resize',
    active: true,
    specs: ['124.8 cc engine', 'Automatic', '2 seats'],
    accent: 'stone',
  },
  {
    id: 'dio-125',
    name: 'Dio 125',
    category: 'scooty',
    daily_rate: 599,
    description: 'A stylish, easy-to-use automatic scooter for comfortable everyday city travel.',
    image_url: 'https://cdn.bikedekho.com/processedimages/honda/dio-125/source/dio-1256a27a6a397993.jpg?imwidth=600&impolicy=resize',
    active: true,
    specs: ['123.92 cc engine', 'Automatic', '2 seats'],
    accent: 'moss',
  },
  {
    id: 'dio-110',
    name: 'DIO110',
    category: 'scooty',
    daily_rate: 549,
    description: 'A lightweight automatic scooter with simple controls for errands and daily city rides.',
    image_url: 'https://cdn.bikedekho.com/processedimages/honda/2025-dio/source/2025-dio69c3ced694db2.jpg?imwidth=600&impolicy=resize',
    active: true,
    specs: ['109.51 cc engine', 'Automatic', '2 seats'],
    accent: 'orange',
  },
  {
    id: 'fascino-125',
    name: 'Fascino 125',
    category: 'scooty',
    daily_rate: 549,
    description: 'A smooth automatic scooter with classic styling for relaxed and reliable city journeys.',
    image_url: 'https://cdn.bikedekho.com/processedimages/yamaha/fascino/source/fascino6a8433973be64.jpg?imwidth=600&impolicy=resize',
    active: true,
    specs: ['125 cc engine', 'Automatic', '2 seats'],
    accent: 'stone',
  },
];

const demoBookings: Booking[] = [
  { vehicle_id: 'xpulse-200', pickup_date: '2027-01-12', return_date: '2027-01-15', status: 'confirmed' },
];

const demoBlockedDates: BlockedDate[] = [
  { vehicle_id: 'himalayan-450', start_date: '2027-01-20', end_date: '2027-01-22' },
];

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
}

function formatDate(date: string): string {
  if (!date) return 'Select a date';
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${date}T00:00:00`));
}

function rentalDays(pickup: string, returned: string): number {
  if (!pickup || !returned) return 0;
  return Math.round((new Date(`${returned}T00:00:00`).getTime() - new Date(`${pickup}T00:00:00`).getTime()) / 86400000);
}

function overlaps(period: Period, start: string, end: string): boolean {
  return period.pickup_date < end && period.return_date > start;
}

function enhanceVehicle(vehicle: Omit<Vehicle, 'specs' | 'accent'>): Vehicle {
  const source = demoVehicles.find((item) => item.name === vehicle.name);
  return {
    ...vehicle,
    image_url: source?.image_url ?? vehicle.image_url,
    specs: source?.specs ?? ['Two-wheeler rental', 'Well maintained', 'Helmet included'],
    accent: source?.accent ?? 'moss',
  };
}

function CustomerApp() {
  const [activeSection, setActiveSection] = useState<Section>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>(demoVehicles);
  const [bookings, setBookings] = useState<Booking[]>(demoBookings);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>(demoBlockedDates);
  const [dataMode, setDataMode] = useState<'live' | 'demo'>(isLiveDataConfigured ? 'live' : 'demo');
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(false);
  const [availabilityError, setAvailabilityError] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [note, setNote] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>('idle');
  const [categoryFilter, setCategoryFilter] = useState<'all' | Category>('all');

  useEffect(() => {
    async function loadCatalog(): Promise<void> {
      if (!supabase) {
        setCatalogLoading(false);
        return;
      }

      const [vehicleResponse, bookingResponse, blockedResponse] = await Promise.all([
        supabase.from('vehicles').select('id, name, category, daily_rate, description, image_url, active').eq('active', true).order('daily_rate'),
        supabase.from('bookings').select('vehicle_id, pickup_date, return_date, status').eq('status', 'confirmed'),
        supabase.from('blocked_dates').select('vehicle_id, start_date, end_date'),
      ]);

      if (vehicleResponse.error || bookingResponse.error || blockedResponse.error || !vehicleResponse.data) {
        setCatalogError(true);
        setAvailabilityError(true);
        setDataMode('demo');
        setCatalogLoading(false);
        return;
      }

      setVehicles(vehicleResponse.data.map((vehicle) => enhanceVehicle(vehicle as Omit<Vehicle, 'specs' | 'accent'>)));
      setBookings((bookingResponse.data ?? []) as Booking[]);
      setBlockedDates((blockedResponse.data ?? []) as BlockedDate[]);
      setCatalogLoading(false);
    }

    void loadCatalog();
  }, []);

  const filteredVehicles = useMemo(() => {
    if (categoryFilter === 'all') return vehicles;
    return vehicles.filter((vehicle) => vehicle.category === categoryFilter);
  }, [categoryFilter, vehicles]);

  const selectedDays = rentalDays(pickupDate, returnDate);
  const selectedEstimate = selectedVehicle ? selectedDays * selectedVehicle.daily_rate : 0;
  const datesAreValid = Boolean(pickupDate && returnDate && pickupDate >= todayString && returnDate > pickupDate);

  function navigate(section: Section): void {
    setActiveSection(section);
    setMobileMenuOpen(false);
    setSelectedVehicle(null);
    if (section === 'bikes') setCategoryFilter('all');
    if (section === 'scooties') setCategoryFilter('scooty');
    const targetSection = section === 'scooties' ? 'bikes' : section;
    window.setTimeout(() => document.getElementById(targetSection)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 10);
  }

  function openVehicle(vehicle: Vehicle): void {
    setSelectedVehicle(vehicle);
    setAvailabilityStatus('idle');
    setAvailabilityError(false);
    window.setTimeout(() => document.getElementById('vehicle-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 10);
  }

  function getAvailability(vehicle: Vehicle, start: string, end: string): boolean {
    const bookingConflict = bookings.some((booking) => booking.vehicle_id === vehicle.id && booking.status === 'confirmed' && overlaps(booking, start, end));
    const blockedConflict = blockedDates.some((blocked) => blocked.vehicle_id === vehicle.id && overlaps({ ...blocked, pickup_date: blocked.start_date, return_date: blocked.end_date }, start, end));
    return !bookingConflict && !blockedConflict;
  }

  async function refreshAvailability(vehicle: Vehicle, start: string, end: string): Promise<boolean | null> {
    if (!supabase || dataMode === 'demo') return getAvailability(vehicle, start, end);

    const [bookingResponse, blockedResponse] = await Promise.all([
      supabase.from('bookings').select('vehicle_id, pickup_date, return_date, status').eq('vehicle_id', vehicle.id).eq('status', 'confirmed'),
      supabase.from('blocked_dates').select('vehicle_id, start_date, end_date').eq('vehicle_id', vehicle.id),
    ]);

    if (bookingResponse.error || blockedResponse.error) return null;
    const hasBookingConflict = (bookingResponse.data ?? []).some((booking) => overlaps(booking as Booking, start, end));
    const hasBlockedConflict = (blockedResponse.data ?? []).some((blocked) => overlaps({ ...blocked, pickup_date: blocked.start_date, return_date: blocked.end_date }, start, end));
    return !hasBookingConflict && !hasBlockedConflict;
  }

  useEffect(() => {
    if (!selectedVehicle || !datesAreValid) {
      setAvailabilityStatus('idle');
      setAvailabilityError(false);
      return;
    }

    let cancelled = false;
    setAvailabilityStatus('checking');
    setAvailabilityError(false);

    void refreshAvailability(selectedVehicle, pickupDate, returnDate).then((result) => {
      if (cancelled) return;
      if (result === null) {
        setAvailabilityError(true);
        setAvailabilityStatus('error');
        return;
      }
      setAvailabilityStatus(result ? 'available' : 'unavailable');
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVehicle, pickupDate, returnDate, datesAreValid, dataMode, bookings, blockedDates]);

  async function openWhatsApp(): Promise<void> {
    if (!selectedVehicle || !datesAreValid) {
      setAvailabilityStatus('error');
      return;
    }

    setAvailabilityStatus('checking');
    const finalCheck = await refreshAvailability(selectedVehicle, pickupDate, returnDate);
    if (finalCheck === null) {
      setAvailabilityError(true);
      setAvailabilityStatus('error');
      return;
    }
    if (!finalCheck) {
      setAvailabilityStatus('unavailable');
      return;
    }

    const message = [
      `Hello EGRENTALS, I would like to book ${selectedVehicle.name}.`,
      `Pickup: ${formatDate(pickupDate)}. Return: ${formatDate(returnDate)}.`,
      `Duration: ${selectedDays} ${selectedDays === 1 ? 'day' : 'days'}. Daily rate: ${formatCurrency(selectedVehicle.daily_rate)}.`,
      `Estimated amount: ${formatCurrency(selectedEstimate)}.`,
      customerName.trim() ? `Name: ${customerName.trim()}.` : '',
      note.trim() ? `Note: ${note.trim()}.` : '',
      'Please confirm my booking and rental terms.',
    ].filter(Boolean).join(' ');

    const whatsappUrl = `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(message)}`;
    const popup = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    if (!popup) {
      window.location.href = whatsappUrl;
    }
    setAvailabilityStatus('available');
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-trail text-sand">
      <ScrollBikeBackground />
      <header className="sticky top-0 z-40 border-b border-moss/80 bg-trail/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-3.5 lg:px-10">
          <button onClick={() => navigate('home')} className="group flex min-w-0 items-center gap-3 sm:gap-3.5" aria-label="Go to EG Bike Rental home">
            <img
              src="/logo.png"
              alt="EG Bike Rental Logo"
              className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-sand/25 shadow-[0_0_20px_rgba(242,106,33,0.18)] transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16"
            />
            <span className="min-w-0 text-left leading-none">
              <span className="block truncate font-display text-xl tracking-tight text-sand sm:text-3xl">EG BIKE RENTAL</span>
              <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.22em] text-orange sm:text-[10px] sm:tracking-[0.26em]">Bikes &amp; Scooties</span>
            </span>
          </button>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
            {(['home', 'bikes', 'scooties', 'about', 'contact'] as Section[]).map((section) => (
              <button key={section} onClick={() => navigate(section)} className={`nav-link ${activeSection === section ? 'nav-link-active' : ''}`}>
                {section === 'home' ? 'Home' : section === 'scooties' ? 'Scooties' : section[0].toUpperCase() + section.slice(1)}
              </button>
            ))}
          </nav>
          <button className="grid h-11 w-11 place-items-center border border-lichen text-sand md:hidden" onClick={() => setMobileMenuOpen((open) => !open)} aria-label="Toggle navigation">
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        <div className="trail-stripe" />
        {mobileMenuOpen && (
          <nav className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-moss bg-basalt px-5 py-4 md:hidden" aria-label="Mobile navigation">
            {(['home', 'bikes', 'scooties', 'about', 'contact'] as Section[]).map((section) => (
              <button key={section} onClick={() => navigate(section)} className={`block w-full border-b border-moss py-4 text-left text-sm font-bold uppercase tracking-[0.2em] last:border-0 ${activeSection === section ? 'text-orange' : 'text-sand'}`}>
                {section === 'home' ? 'Home' : section === 'scooties' ? 'Scooties' : section[0].toUpperCase() + section.slice(1)}
              </button>
            ))}
          </nav>
        )}
      </header>

      <main className="relative z-10">
        <section id="home" className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-5 sm:pb-20 sm:pt-16 lg:px-10 lg:pb-28 lg:pt-24">
          <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div className="hero-copy">
              <p className="eyebrow"><span className="mr-2 inline-block h-2 w-2 bg-orange" /> Two-wheelers, ready when you are</p>
              <h1 className="mt-5 max-w-3xl font-display text-5xl uppercase leading-[0.9] tracking-tight text-sand sm:mt-6 sm:text-8xl sm:leading-[0.88] lg:text-[7rem]">Take the long road home<span className="text-orange">.</span></h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-linen sm:mt-7 sm:text-lg">Choose a bike or scooty, pick your dates, and book directly with the owner on WhatsApp. No accounts. No waiting around.</p>
              <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:gap-4">
                <button className="button-primary w-full justify-center sm:w-auto" onClick={() => navigate('bikes')}>Explore vehicles <ArrowRight size={17} /></button>
                <button className="button-secondary w-full justify-center sm:w-auto" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>How it works <ChevronRight size={17} /></button>
              </div>
              <div className="mt-9 flex items-center gap-3 text-sm text-linen sm:mt-11 sm:gap-4"><ShieldCheck size={18} className="shrink-0 text-orange" /><span>Transparent pricing · owner-confirmed rentals</span></div>
            </div>
            <div className="relative min-h-[360px] overflow-hidden bg-basalt cut-corner sm:min-h-[420px] lg:min-h-[570px]">
              <img src={demoVehicles[0].image_url ?? ''} alt="Motorcycle ready for a road trip" className="absolute inset-0 h-full w-full object-cover opacity-70 mix-blend-luminosity" />
              <div className="absolute inset-0 bg-gradient-to-tr from-trail via-transparent to-orange/20" />
              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10"><p className="eyebrow text-orange">Featured ride / 01</p><p className="mt-2 font-display text-3xl uppercase text-sand sm:mt-3 sm:text-4xl">Xpulse 200</p><p className="mt-1 text-sm text-linen sm:text-base">A calm start to a wide-open weekend.</p></div>
              <img
                src="/logo.png"
                alt="EG Bike Rental Crest"
                className="absolute right-4 top-4 h-16 w-16 rounded-full object-cover ring-2 ring-sand/30 shadow-[0_8px_24px_rgba(0,0,0,0.65)] sm:right-6 sm:top-6 sm:h-24 sm:w-24"
              />
            </div>
          </div>

        </section>

        <section id="how-it-works" className="border-y border-moss bg-moss/35">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:px-10 lg:py-20"><div className="flex items-end justify-between"><div><p className="eyebrow text-orange">Keep it simple</p><h2 className="section-title mt-3">Three steps to the road</h2></div><Sparkles className="hidden text-orange sm:block" size={34} /></div><div className="mt-10 grid gap-8 md:grid-cols-3">{[{ number: '01', title: 'Choose', text: 'Pick a bike or scooty that fits the day ahead.' }, { number: '02', title: 'Check', text: 'Select dates and see a clear rental estimate.' }, { number: '03', title: 'Enquire', text: 'Send the details to the owner on WhatsApp.' }].map((step) => <div key={step.number} className="border-t border-lichen pt-5"><p className="font-display text-4xl text-orange">{step.number}</p><h3 className="mt-8 font-display text-3xl uppercase text-sand">{step.title}</h3><p className="mt-3 max-w-xs leading-relaxed text-linen">{step.text}</p></div>)}</div></div>
        </section>

        <section id="bikes" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 lg:px-10 lg:py-28">
          <div className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">Find your pace</p><h2 className="section-title mt-3">Our rides</h2><p className="mt-4 max-w-lg text-linen">From weekday city runs to longer weekend loops. Every listing is easy to compare, and every date estimate is shown before you book.</p></div><div className="flex flex-wrap gap-2" role="group" aria-label="Filter vehicles"><FilterButton active={categoryFilter === 'all'} onClick={() => setCategoryFilter('all')}>All</FilterButton><FilterButton active={categoryFilter === 'bike'} onClick={() => setCategoryFilter('bike')}>Bikes</FilterButton><FilterButton active={categoryFilter === 'scooty'} onClick={() => setCategoryFilter('scooty')}>Scooties</FilterButton></div></div>
          {catalogError && <div className="mt-7 flex items-center gap-3 border border-orange/50 bg-orange/10 p-4 text-sm text-linen"><span className="h-2 w-2 bg-orange" /> Live catalog is unavailable. Showing editable demo vehicles instead.</div>}
          {catalogLoading ? <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-[430px] animate-pulse bg-basalt" />)}</div> : filteredVehicles.length === 0 ? <div className="mt-10 border border-moss p-12 text-center text-linen">No vehicles found in this category.</div> : <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{filteredVehicles.map((vehicle) => <VehicleCard key={vehicle.id} vehicle={vehicle} onOpen={openVehicle} />)}</div>}
        </section>

        {selectedVehicle && <section id="vehicle-detail" className="border-y border-moss bg-basalt scroll-mt-24"><div className="mx-auto max-w-7xl px-4 py-12 sm:px-5 sm:py-16 lg:px-10 lg:py-24"><div className="mb-8 flex items-center justify-between gap-4"><div><p className="eyebrow text-orange">Vehicle details</p><p className="mt-2 text-sm text-linen">Review the ride, then choose your rental period.</p></div><button onClick={() => setSelectedVehicle(null)} className="icon-button shrink-0" aria-label="Close vehicle details"><X size={19} /></button></div><div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16"><div><div className="relative h-[260px] overflow-hidden bg-lichen cut-corner sm:h-[520px]"><VehicleImage vehicle={selectedVehicle} /></div><div className="mt-3 grid grid-cols-3 gap-2 sm:mt-4 sm:gap-3">{['Side profile', 'Controls', 'Ready to ride'].map((label, index) => <div key={label} className="relative h-20 overflow-hidden bg-lichen sm:h-32"><img src={selectedVehicle.image_url ?? ''} alt={`${selectedVehicle.name} ${label}`} className="h-full w-full object-cover opacity-60" style={{ objectPosition: `${index * 35}% center` }} /><span className="absolute bottom-1.5 left-1.5 text-[10px] font-bold uppercase tracking-wider text-sand sm:bottom-2 sm:left-2 sm:text-xs sm:tracking-widest">{label}</span></div>)}</div></div><div><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow">{selectedVehicle.category === 'bike' ? 'Motorcycle' : 'Scooty'}</p><h2 className="mt-2 font-display text-4xl uppercase leading-none text-sand sm:mt-3 sm:text-6xl">{selectedVehicle.name}</h2></div><div className="text-right"><p className="text-2xl font-bold text-sand sm:text-3xl">{formatCurrency(selectedVehicle.daily_rate)}</p><p className="text-sm text-linen">per day</p></div></div><p className="mt-6 text-base leading-relaxed text-linen sm:mt-7 sm:text-lg">{selectedVehicle.description}</p><div className="mt-8 grid gap-3 border-y border-moss py-2">{selectedVehicle.specs.map((spec) => <div key={spec} className="flex items-center gap-3 border-b border-moss/70 py-3 text-sm text-sand last:border-0"><Check size={16} className="shrink-0 text-orange" />{spec}</div>)}</div><div className="mt-8"><p className="eyebrow text-orange">Choose your dates</p><div className="mt-4 grid gap-4 sm:grid-cols-2"><DateField label="Pickup" value={pickupDate} min={todayString} onChange={(value) => { setPickupDate(value); setAvailabilityStatus('idle'); }} /><DateField label="Return" value={returnDate} min={pickupDate || todayString} onChange={(value) => { setReturnDate(value); setAvailabilityStatus('idle'); }} /></div><p className="mt-3 text-xs leading-relaxed text-linen">Pickup date is included. Return date is not. A rental from Monday to Wednesday is 2 days.</p></div><div className="mt-7 border border-moss bg-trail p-4 sm:p-5">{availabilityStatus === 'idle' && <p className="flex items-center gap-3 text-sm text-linen"><CalendarDays size={18} className="shrink-0 text-orange" /> Choose valid dates to check availability and estimate your total.</p>}{availabilityStatus === 'checking' && <p className="flex items-center gap-3 text-sm text-linen"><Clock3 size={18} className="shrink-0 animate-pulse text-orange" /> Checking the latest availability…</p>}{availabilityStatus === 'available' && <p className="flex items-center gap-3 text-sm text-green-300"><Check size={18} className="shrink-0" /> Available to book · {selectedDays} {selectedDays === 1 ? 'day' : 'days'} · {formatCurrency(selectedEstimate)} estimated</p>}{availabilityStatus === 'unavailable' && <p className="flex items-center gap-3 text-sm text-orange"><Minus size={18} className="shrink-0" /> This ride is not available for those dates. Try another period.</p>}{availabilityStatus === 'error' && <p className="flex items-center gap-3 text-sm text-orange"><X size={18} className="shrink-0" /> {availabilityError ? 'Unable to verify availability. Please contact us directly.' : 'Please choose a pickup date and a later return date.'}</p>}</div>{availabilityStatus === 'available' && <div className="mt-5 space-y-4"><div className="grid gap-4 sm:grid-cols-2"><label className="field-label min-w-0">Your name (optional)<input className="field-input mt-2" value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="e.g. Arjun Mehta" maxLength={80} /></label><label className="field-label min-w-0">Optional note<input className="field-input mt-2" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Pickup time or a question" maxLength={160} /></label></div><button className="button-primary w-full justify-center" onClick={() => void openWhatsApp()}>Book now <MessageCircle size={17} /></button><p className="text-center text-xs leading-relaxed text-linen">Opens WhatsApp with your booking details pre-filled. If WhatsApp does not open, call <a href={`tel:${OWNER_PHONE_DISPLAY.replace(/\s/g, '')}`} className="text-orange underline underline-offset-4">{OWNER_PHONE_DISPLAY}</a>.</p></div>}</div></div></div></section>}

        <section id="about" className="border-y border-moss bg-moss/35"><div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[0.85fr_1.15fr] lg:px-10 lg:py-28"><div><p className="eyebrow text-orange">A better way to get moving</p><h2 className="section-title mt-3">Ride your own route</h2></div><div className="grid gap-8 sm:grid-cols-2"><div><h3 className="font-display text-2xl uppercase text-sand">Pick your ride</h3><p className="mt-3 leading-relaxed text-linen">Browse clear, simple listings and choose the vehicle that matches your plan.</p></div><div><h3 className="font-display text-2xl uppercase text-sand">Know the number</h3><p className="mt-3 leading-relaxed text-linen">See the daily rate, number of rental days, and estimated total before you message.</p></div><div><h3 className="font-display text-2xl uppercase text-sand">Meet the owner</h3><p className="mt-3 leading-relaxed text-linen">WhatsApp keeps the final conversation direct, human, and easy to confirm.</p></div><div><h3 className="font-display text-2xl uppercase text-sand">Bring the basics</h3><p className="mt-3 leading-relaxed text-linen">Bring your valid driving licence and ID. Deposit and exact terms are confirmed with the owner.</p></div></div></div></section>

        <section id="contact" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-5 sm:py-20 lg:px-10 lg:py-28"><div className="grid gap-10 lg:grid-cols-[1fr_0.8fr]"><div><p className="eyebrow">Need a hand?</p><h2 className="section-title mt-3">Talk to the owner</h2><p className="mt-5 max-w-xl text-base leading-relaxed text-linen sm:text-lg">Have a question about a ride, pickup time, or rental terms? Send a message before you choose dates.</p><div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:gap-4"><a className="button-primary w-full justify-center sm:w-auto" href={`https://wa.me/${OWNER_WHATSAPP}`} target="_blank" rel="noreferrer">Open WhatsApp <MessageCircle size={17} /></a><a className="button-secondary w-full justify-center sm:w-auto" href={`tel:${OWNER_PHONE_DISPLAY.replace(/\s/g, '')}`}>Call {OWNER_PHONE_DISPLAY} <ArrowRight size={17} /></a></div></div><div className="border border-moss bg-basalt p-6 sm:p-7"><div className="flex gap-4"><MapPin className="mt-1 shrink-0 text-orange" size={20} /><div><p className="font-display text-2xl uppercase text-sand">Pickup point</p><p className="mt-2 leading-relaxed text-linen">{SERVICE_AREA}</p></div></div><div className="mt-7 flex gap-4 border-t border-moss pt-6"><Mail className="mt-1 shrink-0 text-orange" size={20} /><div><p className="font-display text-2xl uppercase text-sand">Availability</p><p className="mt-2 leading-relaxed text-linen">Live dates are checked before every enquiry. Owner confirmation is always required.</p></div></div></div></div></section>
      </main>

      <footer className="relative z-10 border-t border-moss bg-basalt"><div className="trail-stripe" /><div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] text-sm text-linen sm:flex-row sm:items-center sm:justify-between sm:px-5 lg:px-10"><div className="flex items-center gap-4"><img src="/logo.png" alt="EG Bike Rental Logo" className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-sand/25" /><div><p className="font-display text-2xl uppercase text-sand">EG BIKE RENTAL</p><p className="mt-1">Ride light. Go further.</p></div></div><div className="flex flex-col gap-2 text-left sm:items-end"><p>{SERVICE_AREA}</p><p className="text-xs text-linen/70">{dataMode === 'demo' ? 'Demo availability mode · replace sample data before launch' : 'Live availability data connected'}</p></div></div></footer>
    </div>
  );
}

function VehicleCard({ vehicle, onOpen }: { vehicle: Vehicle; onOpen: (vehicle: Vehicle) => void }) {
  return <article className="group overflow-hidden bg-basalt cut-corner transition duration-300 hover:-translate-y-1 hover:bg-moss"><div className="relative h-60 overflow-hidden bg-lichen"><VehicleImage vehicle={vehicle} /><div className="absolute left-4 top-4 bg-trail/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-sand">{vehicle.category === 'bike' ? 'Bike' : 'Scooty'}</div></div><div className="p-5"><h3 className="font-display text-3xl uppercase text-sand">{vehicle.name}</h3><p className="mt-2 min-h-12 text-sm leading-relaxed text-linen">{vehicle.description}</p><div className="mt-5 flex items-end justify-between gap-4"><div><span className="text-xl font-bold text-sand">{formatCurrency(vehicle.daily_rate)}</span><span className="ml-1 text-sm text-linen">/ day</span></div><button onClick={() => onOpen(vehicle)} className="button-small">View details <ChevronRight size={15} /></button></div></div></article>;
}

function VehicleImage({ vehicle }: { vehicle: Vehicle }) {
  const [imageFailed, setImageFailed] = useState(false);
  if (!vehicle.image_url || imageFailed) return <div className="grid h-full place-items-center bg-lichen text-center text-sm text-linen"><div><div className="mx-auto mb-3 h-10 w-10 border border-sand/40" /><p>Photo coming soon</p></div></div>;
  return <img src={vehicle.image_url} alt={`${vehicle.name} rental vehicle`} onError={() => setImageFailed(true)} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />;
}

function FilterButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return <button onClick={onClick} className={`filter-button ${active ? 'filter-button-active' : ''}`}>{children}</button>;
}

function DateField({ label, value, min, onChange }: { label: string; value: string; min: string; onChange: (value: string) => void }) {
  return <label className="field-label min-w-0">{label}<span className="relative mt-2 block"><CalendarDays size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-orange" /><input className="field-input pl-11" type="date" min={min} value={value} onChange={(event) => onChange(event.target.value)} /></span></label>;
}

function App() {
  const path = window.location.pathname.replace(/\/+$/, '');

  if (path === '/owner') {
    return <OwnerPanel />;
  }

  return <CustomerApp />;
}

export default App;
