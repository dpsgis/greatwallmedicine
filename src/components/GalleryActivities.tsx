import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Users, Eye, ZoomIn, MapPin, ChevronRight, Flower, BookOpen, HeartPulse, X } from 'lucide-react';

interface ActivityItem {
  id: string;
  title: string;
  category: 'farming' | 'prep' | 'community' | 'all';
  date: string;
  location: string;
  description: string;
  extendedDescription: string;
  imageUrl: string;
  practitioner: string;
}

const GALLERY_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-sourcing-root',
    title: 'Medicinal Panax Ginseng Harvest',
    category: 'farming',
    date: 'June 12, 2026',
    location: 'Mount Popa Foothill Organic Reserves',
    description: 'Manual root sorting and organic soil inspection at our cooperative mountain plots, maintaining pristine botanical standards.',
    extendedDescription: 'Our certified agricultural botanists inspect wild Panax ginseng roots at the Mount Popa Foothill Organic Conservatory. Roots are gently hand-combed from rich volcanic soils at 5-year maturation and audited for active ginsenoside densities before being transported to our climate-controlled dry chambers. This guarantees maximum potency.',
    imageUrl: 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&q=80&w=800',
    practitioner: 'U Zaw Min Htun (Agricultural Lead)'
  },
  {
    id: 'act-compound-mortar',
    title: 'Precision Bronze Mortar Crushing',
    category: 'prep',
    date: 'May 28, 2026',
    location: 'Dispensing Lab Room B',
    description: 'Traditional grinding of thermal herbs using classic sanitised copper weights to preserve thermo-active properties.',
    extendedDescription: 'By utilizing vintage heavy bronze pestles rather than automated high-heat blade blenders, we prevent pre-extraction oxidation of volatile oils in our clove buds and peppermint. This slow-crushing technique respects the original herbal cell walls and captures the robust aromatic qi intact.',
    imageUrl: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&q=80&w=800',
    practitioner: 'Dr. Hein Min Oo (Pharmaceutical Specialist)'
  },
  {
    id: 'act-consult-pulse',
    title: 'Weekly Clinic Diagnostics Session',
    category: 'community',
    date: 'Every Saturday, 09:00 AM',
    location: 'Main Dispensary Flagship Desk',
    description: 'Dr. Hein Min Oo conducting diagnostic pulse readings and tailored symptom evaluations for rural community elders.',
    extendedDescription: 'Every weekend, our head practitioner hosts a complementary consultation clinic for elder families. Through carefully listening to bilateral wrist pulses, inspecting tongue coatings, and taking holistic symptom notes, custom remedies like our Medicated Spray or Muscle Strong Elixir are individually prescribed and prepared.',
    imageUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=800',
    practitioner: 'Dr. Hein Min Oo (Head Herbalist)'
  },
  {
    id: 'act-drying-rhizomes',
    title: 'Natural Dehydration & Slow Sun Drying',
    category: 'farming',
    date: 'April 15, 2026',
    location: 'Solar Terrace, Dry Facility',
    description: 'Slicing and sorting precious ginger and turmeric rhizomes to be dried naturally on bamboo flats under clean sun exposure.',
    extendedDescription: 'Sun dehydration is more than an energy-efficient measure—it is a traditional step to introduce natural yang energy into cooling herbs. Ginger, turmeric, and dried tangerine rinds are beautifully aligned on clean natural bamboo trays to maximize solar breeze curing without synthetic high-temperature dehydrators.',
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=800',
    practitioner: 'Daw Hla Hla Nu (Therapeutic Assistant)'
  },
  {
    id: 'act-double-extraction',
    title: 'Active Chromatography Test Runs',
    category: 'prep',
    date: 'May 04, 2026',
    location: 'Dual-Extraction Laboratory, Ingress Desk',
    description: 'Verifying sample clarity and chemical fingerprint safety of each newly manufactured batch of Pain Killing Medicament.',
    extendedDescription: 'We perform high-performance liquid chromatography (HPLC) tests. This bridges the ancient wisdom and modern scientific world, ensuring that zero heavy metals, synthetic chemical solvents, or toxic compounds make their way into our medicinal ointments and sprays.',
    imageUrl: 'https://images.unsplash.com/photo-1579154204601-01588f351167?auto=format&fit=crop&q=80&w=800',
    practitioner: 'Yee Mon Kyaw (Quality Controller)'
  },
  {
    id: 'act-seminar-students',
    title: 'Traditional Pharmacy Apprenticeship',
    category: 'community',
    date: 'March 20, 2026',
    location: 'Grand Botanical Gardens Ampitheatre',
    description: 'Educating next-generation medicine scholars in classifying forest vegetation and respecting botanical ecosystems.',
    extendedDescription: 'Great Wall regularly serves as an educational center for local pharmaceutical trainees. By passing down identification skills, chromatography theories, and patient consultation guidelines, we ensure that Myanmar’s botanical therapeutic wisdom survives and prospers for decades to come.',
    imageUrl: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80&w=800',
    practitioner: 'Dr. Hein Min Oo (Curriculum Director)'
  }
];

export default function GalleryActivities() {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'farming' | 'prep' | 'community'>('all');
  const [activeModalItem, setActiveModalItem] = useState<ActivityItem | null>(null);

  const filteredItems = selectedFilter === 'all'
    ? GALLERY_ACTIVITIES
    : GALLERY_ACTIVITIES.filter(item => item.category === selectedFilter);

  return (
    <section id="gallery" className="py-20 lg:py-28 bg-theme-body text-theme-text relative select-none transition-colors duration-400">
      
      {/* Decorative Traditional Red Stamp Graphic */}
      <div className="absolute top-10 right-10 opacity-5 pointer-events-none select-none hidden md:block">
        <div className="border-[6px] border-brand-red p-4 rounded text-center">
          <span className="font-display font-black text-6xl text-brand-red block">漢</span>
          <span className="font-sans text-xs font-bold text-brand-red tracking-widest uppercase block mt-1">Authentic Care</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        
        {/* Page Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="font-mono text-xs text-brand-red font-bold uppercase tracking-widest block font-sans">
            Interactive Chronicles & Real-time Sourcing
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-wide">
            Gallery & Dispensary Activities
          </h2>
          <div className="h-0.5 bg-brand-gold w-16 mx-auto" />
          <p className="font-sans text-sm opacity-85 leading-relaxed max-w-2xl mx-auto">
            Step behind our dispensary counter. Explore our organic mountain farming blocks, slow copper mortar preparation processes, and weekend medical health clinics designed by Dr. Hein Min Oo.
          </p>
        </div>

        {/* Gallery Section Filter Controls */}
        <div className="flex flex-wrap justify-center gap-2.5 mb-14">
          {[
            { id: 'all', label: 'All Activities', icon: BookOpen },
            { id: 'farming', label: 'Herbal Farms & Sourcing', icon: Flower },
            { id: 'prep', label: 'Pharmacy Concoctions', icon: HeartPulse },
            { id: 'community', label: 'Community Clinics', icon: Users }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = selectedFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedFilter(tab.id as any)}
                className={`flex items-center gap-2 px-5 py-3 rounded text-xs uppercase tracking-wider font-bold transition-all duration-300 shadow-sm border cursor-pointer ${
                  isActive
                    ? 'bg-brand-red text-white border-brand-red'
                    : 'bg-theme-card text-theme-text/80 border-theme-card-border hover:bg-stone-150 hover:text-stone-950'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-brand-gold' : 'text-stone-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Grid Container */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredItems.map(item => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4 }}
                className="group bg-theme-card rounded-lg border border-theme-card-border shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between"
              >
                {/* Image Section with Zoom Badge */}
                <div className="relative aspect-video overflow-hidden bg-stone-100 cursor-pointer" onClick={() => setActiveModalItem(item)}>
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  {/* Category Pill Tag Overlay */}
                  <span className={`absolute top-3 left-3 px-2.5 py-1 text-[9px] uppercase tracking-widest font-black rounded text-white ${
                    item.category === 'farming' ? 'bg-brand-green' :
                    item.category === 'prep' ? 'bg-[#9c27b0]' : 'bg-brand-red'
                  }`}>
                    {item.category === 'farming' ? 'Farming' :
                     item.category === 'prep' ? 'Lab prep' : 'Clinic'}
                  </span>

                  {/* Zoom glass overlay */}
                  <div className="absolute inset-0 bg-stone-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="bg-[#fcfbf9]/95 border border-brand-gold text-stone-900 p-2.5 rounded-full shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
                      <ZoomIn className="w-4 h-4 text-brand-red stroke-[2.5]" />
                    </div>
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-5.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-stone-500">
                      <Calendar className="w-3.5 h-3.5 text-brand-gold" />
                      <span>{item.date}</span>
                    </div>

                    <h3 className="font-display text-base font-bold text-stone-900 tracking-tight leading-snug group-hover:text-brand-red transition-colors">
                      {item.title}
                    </h3>

                    <p className="font-sans text-xs text-stone-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Operational location and details CTA */}
                  <div className="pt-4 mt-4 border-t border-stone-100 flex items-center justify-between text-[11px] font-mono select-none">
                    <div className="flex items-center gap-1 text-stone-500 max-w-[70%] truncate">
                      <MapPin className="w-3 h-3 text-brand-red shrink-0" />
                      <span className="truncate">{item.location}</span>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => setActiveModalItem(item)}
                      className="text-brand-red font-bold hover:underline py-1 flex items-center gap-0.5 cursor-pointer leading-none"
                    >
                      <span>Explore</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Traditional Activities Botanical Stat Card Block */}
        <div className="mt-20 p-8 rounded-lg bg-stone-900 text-stone-100 border border-brand-gold/10 relative overflow-hidden">
          {/* Faint ambient geometric lines */}
          <div className="absolute inset-0 bg-radial-gradient from-white/5 to-transparent opacity-40 pointer-events-none" />
          
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3.5">
              <span className="font-mono text-xs text-brand-gold font-bold uppercase tracking-widest block font-sans">
                Corporate Social Transparency & Integrity
              </span>
              <h3 className="font-display text-2xl font-bold text-white tracking-wide">
                Join our Next Free Botanical Preservation Seminar!
              </h3>
              <p className="font-sans text-stone-300 text-xs leading-relaxed max-w-2xl">
                Interested in pure medicine compounding methods, identifying forest weeds, or the safety chemistry of dual-extraction? Dr. Hein Min Oo holds free 2-hour offline sessions at our flagship botanical farm nursery twice a month. All community practitioners, health scholars, and families are welcome.
              </p>
            </div>
            
            <div className="lg:col-span-4 bg-stone-950/60 border border-stone-800 p-5 rounded flex flex-col items-center justify-center text-center space-y-4">
              <div className="space-y-1">
                <span className="font-mono text-[10px] text-brand-gold uppercase tracking-widest font-bold font-sans">Next Live Session</span>
                <p className="font-display text-sm text-white font-bold">Saturday, July 04 &bull; 02:00 PM</p>
                <p className="font-sans text-[11px] text-stone-400">At flagship Mount Popa organic farms</p>
              </div>
              <a
                href="mailto:consultations@greatwallherbal.com?subject=Inquiry%20on%20Botanical%20Preservation%20Seminar"
                className="w-full bg-brand-red hover:bg-brand-red-dark text-white text-xs text-center font-bold uppercase tracking-wider py-2.5 rounded shadow transition-all duration-300"
              >
                Register Free Seat
              </a>
            </div>
          </div>
        </div>

      </div>

      {/* DETAIL MODAL OVERLAY */}
      <AnimatePresence>
        {activeModalItem && (
          <div className="fixed inset-0 bg-stone-900/70 backdrop-blur-[2px] z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#fcfbf9] border border-stone-300 rounded shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col font-sans"
            >
              {/* Header Box */}
              <div className="bg-stone-950 text-[#dfc38a] p-5 border-b border-stone-800 flex items-center justify-between">
                <div>
                  <span className={`px-2.5 py-0.5 text-[9px] uppercase tracking-widest font-black rounded text-white ${
                    activeModalItem.category === 'farming' ? 'bg-brand-green' :
                    activeModalItem.category === 'prep' ? 'bg-[#9c27b0]' : 'bg-brand-red'
                  }`}>
                    {activeModalItem.category === 'farming' ? 'Botanical Sourcing' :
                     activeModalItem.category === 'prep' ? 'Dispensary Compounding' : 'Community Consultation'}
                  </span>
                  <h4 className="font-display font-bold text-base text-white uppercase tracking-wider mt-2.5">
                    {activeModalItem.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModalItem(null)}
                  className="p-1 px-2 hover:bg-white/10 rounded-full transition-colors text-stone-400 hover:text-white cursor-pointer select-none"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Large Image */}
              <div className="aspect-video w-full bg-stone-100 relative">
                <img
                  src={activeModalItem.imageUrl}
                  alt={activeModalItem.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Body Content */}
              <div className="p-6 space-y-4 text-stone-700 max-h-[40vh] overflow-y-auto">
                <div className="flex flex-wrap gap-y-2 justify-between items-center text-xs font-mono text-stone-500 border-b border-stone-200 pb-3">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-brand-gold animate-pulse" />
                    <span><b>Observed On:</b> {activeModalItem.date}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-brand-red" />
                    <span><b>Station:</b> {activeModalItem.location}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h5 className="text-[10px] font-bold text-brand-red uppercase tracking-wider">Historical Context & Methodology</h5>
                  <p className="text-[13px] text-stone-800 font-medium leading-relaxed">
                    {activeModalItem.description}
                  </p>
                  <p className="text-[12.5px] text-stone-600 leading-relaxed font-light font-sans">
                    {activeModalItem.extendedDescription}
                  </p>
                </div>

                <div className="bg-stone-50 border border-stone-250 p-3.5 rounded mt-4 text-[11px] font-mono text-stone-700">
                  <span className="font-sans font-bold text-stone-900 block uppercase tracking-wide text-[9.5px] mb-1">Assigned Supervisor / Practitioner</span>
                  {activeModalItem.practitioner}
                </div>
              </div>

              {/* Footer */}
              <div className="bg-stone-100 border-t border-stone-200 p-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveModalItem(null)}
                  className="bg-stone-900 hover:bg-stone-800 text-white font-sans text-xs px-5 py-2.5 rounded transition-all uppercase font-bold tracking-wider cursor-pointer"
                >
                  Close Document
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </section>
  );
}
