/**
 * Phone numbers: the dialling codes the forms offer, the one to start on, and
 * the international form (+447700900123) that a phone, the CRM and the booking
 * calendar all read. Used in the browser and on the server.
 */

type Dial = {
  flag: string;
  code: string;
  country: string;
  /** Where a computer's clock says it is, in that country: the last part of the time zone's name. */
  zones: string;
};

/** The dialling codes the old apply form offered, in its order, UK first. */
export const DIAL_CODES: Dial[] = [
  { flag: "🇬🇧", code: "+44", country: "United Kingdom", zones: "London Belfast Jersey Guernsey Isle_of_Man" },
  { flag: "🇺🇸", code: "+1", country: "United States", zones: "New_York Chicago Denver Los_Angeles Phoenix Detroit Boise Anchorage Honolulu Indianapolis Louisville" },
  { flag: "🇨🇦", code: "+1", country: "Canada", zones: "Toronto Vancouver Montreal Edmonton Winnipeg Halifax Regina St_Johns Moncton" },
  { flag: "🇦🇪", code: "+971", country: "United Arab Emirates", zones: "Dubai" },
  { flag: "🇦🇺", code: "+61", country: "Australia", zones: "Sydney Melbourne Brisbane Perth Adelaide Hobart Darwin Canberra" },
  { flag: "🇮🇪", code: "+353", country: "Ireland", zones: "Dublin" },
  { flag: "🇫🇷", code: "+33", country: "France", zones: "Paris" },
  { flag: "🇩🇪", code: "+49", country: "Germany", zones: "Berlin Busingen" },
  { flag: "🇪🇸", code: "+34", country: "Spain", zones: "Madrid Canary Ceuta" },
  { flag: "🇮🇹", code: "+39", country: "Italy", zones: "Rome" },
  { flag: "🇳🇱", code: "+31", country: "Netherlands", zones: "Amsterdam" },
  { flag: "🇧🇪", code: "+32", country: "Belgium", zones: "Brussels" },
  { flag: "🇨🇭", code: "+41", country: "Switzerland", zones: "Zurich" },
  { flag: "🇦🇹", code: "+43", country: "Austria", zones: "Vienna" },
  { flag: "🇵🇹", code: "+351", country: "Portugal", zones: "Lisbon Madeira Azores" },
  { flag: "🇸🇪", code: "+46", country: "Sweden", zones: "Stockholm" },
  { flag: "🇳🇴", code: "+47", country: "Norway", zones: "Oslo" },
  { flag: "🇩🇰", code: "+45", country: "Denmark", zones: "Copenhagen" },
  { flag: "🇫🇮", code: "+358", country: "Finland", zones: "Helsinki" },
  { flag: "🇵🇱", code: "+48", country: "Poland", zones: "Warsaw" },
  { flag: "🇬🇷", code: "+30", country: "Greece", zones: "Athens" },
  { flag: "🇲🇨", code: "+377", country: "Monaco", zones: "Monaco" },
  { flag: "🇸🇦", code: "+966", country: "Saudi Arabia", zones: "Riyadh" },
  { flag: "🇶🇦", code: "+974", country: "Qatar", zones: "Qatar" },
  { flag: "🇰🇼", code: "+965", country: "Kuwait", zones: "Kuwait" },
  { flag: "🇧🇭", code: "+973", country: "Bahrain", zones: "Bahrain" },
  { flag: "🇴🇲", code: "+968", country: "Oman", zones: "Muscat" },
  { flag: "🇮🇱", code: "+972", country: "Israel", zones: "Jerusalem Tel_Aviv" },
  { flag: "🇹🇷", code: "+90", country: "Turkey", zones: "Istanbul" },
  { flag: "🇪🇬", code: "+20", country: "Egypt", zones: "Cairo" },
  { flag: "🇲🇦", code: "+212", country: "Morocco", zones: "Casablanca" },
  { flag: "🇿🇦", code: "+27", country: "South Africa", zones: "Johannesburg" },
  { flag: "🇳🇬", code: "+234", country: "Nigeria", zones: "Lagos" },
  { flag: "🇰🇪", code: "+254", country: "Kenya", zones: "Nairobi" },
  { flag: "🇮🇳", code: "+91", country: "India", zones: "Kolkata Calcutta" },
  { flag: "🇵🇰", code: "+92", country: "Pakistan", zones: "Karachi" },
  { flag: "🇨🇳", code: "+86", country: "China", zones: "Shanghai Urumqi" },
  { flag: "🇭🇰", code: "+852", country: "Hong Kong", zones: "Hong_Kong" },
  { flag: "🇸🇬", code: "+65", country: "Singapore", zones: "Singapore" },
  { flag: "🇲🇾", code: "+60", country: "Malaysia", zones: "Kuala_Lumpur Kuching" },
  { flag: "🇮🇩", code: "+62", country: "Indonesia", zones: "Jakarta Makassar Jayapura" },
  { flag: "🇹🇭", code: "+66", country: "Thailand", zones: "Bangkok" },
  { flag: "🇻🇳", code: "+84", country: "Vietnam", zones: "Ho_Chi_Minh Saigon" },
  { flag: "🇵🇭", code: "+63", country: "Philippines", zones: "Manila" },
  { flag: "🇯🇵", code: "+81", country: "Japan", zones: "Tokyo" },
  { flag: "🇰🇷", code: "+82", country: "South Korea", zones: "Seoul" },
  { flag: "🇳🇿", code: "+64", country: "New Zealand", zones: "Auckland" },
  { flag: "🇧🇷", code: "+55", country: "Brazil", zones: "Sao_Paulo Fortaleza Bahia Manaus" },
  { flag: "🇲🇽", code: "+52", country: "Mexico", zones: "Mexico_City Monterrey Cancun Tijuana" },
  { flag: "🇦🇷", code: "+54", country: "Argentina", zones: "Buenos_Aires Cordoba" },
  { flag: "🇨🇱", code: "+56", country: "Chile", zones: "Santiago" },
  { flag: "🇨🇴", code: "+57", country: "Colombia", zones: "Bogota" },
];

/** The studio's own: what a list starts on until the browser says where it is. */
export const HOME_CODE = "+44";

/**
 * The dialling code of the country this browser's clock is set to, so that
 * someone in Dubai does not send a local number under +44. Read in the
 * browser and kept there.
 */
export function localCode(): string {
  try {
    const city = Intl.DateTimeFormat().resolvedOptions().timeZone.split("/").pop() ?? "";
    return DIAL_CODES.find((c) => c.zones.split(" ").includes(city))?.code ?? HOME_CODE;
  } catch {
    return HOME_CODE;
  }
}

/**
 * "+44" and "07700 900123" as "+447700900123"; null for what cannot be a phone
 * number. One typed with its own country code ("+971 50 …", "00971 50 …")
 * keeps it, whatever the list says.
 */
export function toE164(code: string, typed: string): string | null {
  // "+44 (0)20 …": the zero in brackets is not dialled from abroad.
  const raw = typed.trim().replace(/\(\s*0\s*\)/, "");
  if (!/^\+?[\d\s().\-/]+$/.test(raw)) return null;
  const digits = raw.replace(/\D/g, "");
  let full: string;
  if (raw.startsWith("+")) full = digits;
  else if (digits.startsWith("00")) full = digits.slice(2);
  else {
    const country = code.replace(/\D/g, "");
    if (!country) return null;
    // Italy keeps the zero a local number starts with; everyone else drops it.
    let local = code === "+39" ? digits : digits.replace(/^0+/, "");
    // The code typed again beside the list that already shows it.
    if (local.startsWith(country) && local.length >= country.length + 9) local = local.slice(country.length);
    full = country + local;
  }
  return /^[1-9]\d{7,14}$/.test(full) ? "+" + full : null;
}
