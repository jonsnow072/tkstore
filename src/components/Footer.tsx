import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppUrl, storeConfig } from '../data/storeConfig';

interface FooterProps {
  onSelectNav: (target: 'new' | 'waistcoat' | 'coat' | 'sale') => void;
}

export default function Footer({ onSelectNav }: FooterProps) {
  return (
    <footer id="contact" className="border-t border-[#E5E0D8] bg-[#171614] text-[#EAE5DC]">
      <div className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 sm:py-16 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand column */}
          <div className="md:col-span-5">
            <p className="font-serif text-[32px] font-semibold leading-none tracking-[-0.015em] text-[#FAF9F6]">
              {storeConfig.name}
            </p>
            <p className="mt-3 max-w-[360px] text-[13px] leading-[1.65] text-[#BEB7AA]">
              Tailored men’s band-collar waistcoats and double-breasted coats crafted in
              Faisalabad. Cash on Delivery available across Pakistan.
            </p>
            <a
              href={buildWhatsAppUrl(`Assalam-o-Alaikum ${storeConfig.name}, I have a question about your collection.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#433F39] bg-[#22201C] px-5 py-2.5 text-[12px] font-medium text-[#FAF9F6] transition-colors hover:border-[#FAF9F6]"
            >
              <MessageCircle className="h-4 w-4 text-[#6BC28B]" strokeWidth={1.8} />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          {/* Collection links */}
          <div className="md:col-span-3">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9E978B]">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13px] text-[#E1DBD0]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectNav('new')}
                  className="transition-colors hover:text-white"
                >
                  New Arrivals
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectNav('waistcoat')}
                  className="transition-colors hover:text-white"
                >
                  Band-Collar Waistcoats
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectNav('coat')}
                  className="transition-colors hover:text-white"
                >
                  Double-Breasted Coats
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectNav('sale')}
                  className="transition-colors hover:text-white"
                >
                  Sale Pieces
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & hours */}
          <div className="md:col-span-4">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#9E978B]">
              Visit &amp; Contact
            </h3>
            <ul className="mt-4 space-y-3 text-[13px] text-[#D8D2C7]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9E978B]" strokeWidth={1.6} />
                <span>{storeConfig.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#9E978B]" strokeWidth={1.6} />
                <a
                  href={`tel:${storeConfig.phoneDisplay.replace(/\s+/g, '')}`}
                  className="tabular-nums transition-colors hover:text-white"
                >
                  {storeConfig.phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#9E978B]" strokeWidth={1.6} />
                <span>{storeConfig.openingHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#2E2B26] pt-6 text-[12px] text-[#9E978B] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {storeConfig.name}. All rights reserved.
          </p>
          <p>Faisalabad, Pakistan · Cash on Delivery · JazzCash · EasyPaisa</p>
        </div>
      </div>
    </footer>
  );
}
