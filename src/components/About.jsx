"use client";
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@/lib/gsap';
import { Settings, Zap, Wrench, Shield, Clock, Target, Award, CheckCircle, FileCheck } from 'lucide-react';

import TextReveal from './animations/TextReveal';

const disciplines = [
  { icon: Zap, name: 'Electro Technical Lab', desc: 'AT LAB/SITE Source & Measure across DC/AC Voltage, Current, Resistance, Frequency & Simulation Method (CC-2554)' },
  { icon: Settings, name: 'Mechanical Lab', desc: 'AT LAB/SITE Hydraulic Pressure (0 to 700 BAR) & Pneumatic Pressure (-0.85 to 10 BAR) calibration for gauges, indicators & transmitters' },
  { icon: Target, name: 'Thermal Lab', desc: 'AT LAB/SITE Temperature Sensors (-15°C to 1200°C) and Temperature Baths, Ovens & Climatic Chambers (0°C to 1000°C)' },
  { icon: Shield, name: 'NABL Accredited (CC-2554)', desc: 'Accredited calibration laboratory operations with traceable measurement verification and reporting' },
  { icon: Wrench, name: 'Thermocouples', desc: 'Thermocouple sensors in Types J, K, R, N, and S across varied temperature ranges and wire diameters' },
  { icon: Clock, name: 'Industrial Heating Products', desc: 'Cartridge, Alkaline, Strip, Water/Oil Immersion, Air, Porcelain, Finned Strip, Band, and Nozzle Band Heaters' },
];

const values = [
  { label: 'ACCURACY', desc: 'Precision in measurement and reliable calibration results', icon: Target },
  { label: 'INTEGRITY', desc: 'Honest technical reporting and transparent documentation', icon: Shield },
  { label: 'COMPETENCE', desc: 'Instrumentation expertise across industrial applications', icon: CheckCircle },
  { label: 'SUPPORT', desc: 'Responsive, customer-oriented technical assistance', icon: Clock },
];

const About = ({ content }) => {
  const sectionRef = useRef(null);

  useGSAP(() => {
    const elements = gsap.utils.toArray('.about-animate');

    gsap.fromTo(elements,
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        }
      }
    );
  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} id="about" className="section-padding bg-primary border-t border-white/5 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-6xl">

        {/* ═══════════════════════════════════════════
            1. OUR FOUNDATION
        ═══════════════════════════════════════════ */}
        <div className="text-center mb-20 md:mb-28">
          <h2 className="about-animate text-3xl md:text-5xl lg:text-6xl font-heading font-light text-white leading-tight tracking-tight mb-8">
            Our Foundation
          </h2>
          <div className="about-animate w-16 h-[1px] bg-gradient-to-r from-transparent via-accent/50 to-transparent mx-auto mb-8" />
          <TextReveal
            as="p"
            delay={0.1}
            className="text-base md:text-lg text-secondary font-light leading-relaxed max-w-3xl mx-auto"
          >
            {content?.mission || 'ORGI INSTRUMENTS & SENSORS is an NABL Accredited Calibration Laboratory (CC-2554) in Ambattur, Chennai, specializing in Electro Technical, Mechanical, and Thermal calibration alongside Thermocouples and Industrial Heating Products.'}
          </TextReveal>
        </div>

        {/* ═══════════════════════════════════════════
            2. WHO WE ARE
        ═══════════════════════════════════════════ */}
        <div className="mb-24 md:mb-32">
          <h2 className="about-animate text-3xl md:text-4xl font-heading font-light text-white text-center mb-4">
            Who We Are
          </h2>
          <div className="about-animate w-16 h-[1px] bg-gradient-to-r from-transparent via-accent/40 to-transparent mx-auto mb-12" />
          <div className="max-w-3xl mx-auto text-center">
            <p className="about-animate text-secondary text-base md:text-lg font-light leading-relaxed mb-8">
              {content?.vision || 'Operating from No. 8A, Natarajan Street, Padmavathi Srinivasan Nagar, Ambattur, Chennai – 600053, our laboratory delivers AT LAB and AT SITE calibration services and custom-built industrial heaters and thermocouples.'}
            </p>
            <div className="about-animate flex items-start gap-4 p-5 bg-white/[0.02] border border-accent/20 rounded-lg text-left shadow-sm shadow-accent/5">
              <div className="w-10 h-10 rounded-full bg-accent/10 border border-accent/25 flex items-center justify-center shrink-0 mt-0.5">
                <Award size={18} className="text-accent" />
              </div>
              <p className="text-secondary text-sm font-light leading-relaxed">
                NABL Accredited Calibration Lab (CC-2554) covering Electro Technical, Mechanical, and Thermal disciplines, complemented by ten thermocouple and industrial heating product lines.
              </p>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════
            3. OUR CAPABILITIES
        ═══════════════════════════════════════════ */}
        <div className="mb-24 md:mb-32">
          <h2 className="about-animate text-3xl md:text-4xl font-heading font-light text-white text-center mb-4">
            Our Capabilities
          </h2>
          <div className="about-animate w-16 h-[1px] bg-gradient-to-r from-transparent via-accent/40 to-transparent mx-auto mb-12" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {disciplines.map((d) => (
              <div
                key={d.name}
                className="about-animate group flex items-start gap-3 p-5 bg-white/[0.02] border border-white/5 rounded-lg hover:border-white/10 transition-colors duration-300"
              >
                <div className="w-10 h-10 rounded-md bg-white/[0.04] flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-white/[0.06] transition-colors">
                  <d.icon size={18} className="text-white/50 group-hover:text-white/70 transition-colors" />
                </div>
                <div>
                  <h4 className="font-heading text-sm text-white mb-1">{d.name}</h4>
                  <p className="text-secondary text-xs font-light leading-relaxed">{d.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ═══════════════════════════════════════════
            4. OUR VALUES
        ═══════════════════════════════════════════ */}
        <div className="mb-24 md:mb-32">
          <h2 className="about-animate text-3xl md:text-4xl font-heading font-light text-white text-center mb-4">
            Our Values
          </h2>
          <div className="about-animate w-16 h-[1px] bg-gradient-to-r from-transparent via-accent/40 to-transparent mx-auto mb-12" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {values.map((v) => (
              <div
                key={v.label}
                className="about-animate text-center p-6 bg-white/[0.02] border border-white/5 rounded-lg hover:border-white/10 transition-colors duration-300"
              >
                <div className="w-12 h-12 rounded-full bg-white/[0.04] flex items-center justify-center mx-auto mb-4">
                  <v.icon size={20} className="text-white/50" />
                </div>
                <h4 className="font-heading text-base text-white mb-2 tracking-wide">{v.label}</h4>
                <p className="text-secondary text-sm font-light leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ═══════════════════════════════════════════
            5. CERTIFICATIONS
        ═══════════════════════════════════════════ */}
        <div className="mb-24 md:mb-32">
          <h2 className="about-animate text-3xl md:text-4xl font-heading font-light text-white text-center mb-4">
            Certifications
          </h2>
          <div className="about-animate w-16 h-[1px] bg-gradient-to-r from-transparent via-accent/40 to-transparent mx-auto mb-12" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <div className="about-animate flex items-center gap-5 p-6 bg-white/[0.02] border border-white/5 rounded-lg">
              <div className="w-14 h-14 rounded-lg bg-white/[0.04] flex items-center justify-center shrink-0">
                <Award size={24} className="text-white/50" />
              </div>
              <div>
                <h4 className="font-heading text-lg text-white mb-1">Measurement Accuracy</h4>
                <p className="text-secondary text-sm font-light">Structured Comparison &amp; Verification</p>
              </div>
            </div>
            <div className="about-animate flex items-center gap-5 p-6 bg-white/[0.02] border border-white/5 rounded-lg">
              <div className="w-14 h-14 rounded-lg bg-white/[0.04] flex items-center justify-center shrink-0">
                <Shield size={24} className="text-white/50" />
              </div>
              <div>
                <h4 className="font-heading text-lg text-white mb-1">Technical Competence</h4>
                <p className="text-secondary text-sm font-light">Temperature, Pressure &amp; Electrical</p>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════
            6. OUR TEAM
        ═══════════════════════════════════════════ */}
        <div className="mb-24 md:mb-32">
          <h2 className="about-animate text-3xl md:text-4xl font-heading font-light text-white text-center mb-4">
            Our Team
          </h2>
          <div className="about-animate w-16 h-[1px] bg-gradient-to-r from-transparent via-accent/40 to-transparent mx-auto mb-12" />
          <div className="max-w-3xl mx-auto text-center">
            <p className="about-animate text-secondary text-base md:text-lg font-light leading-relaxed">
              Our team consists of instrumentation specialists focused on measurement accuracy, sensor diagnostics, and reliable calibration reporting. We maintain a policy of using only verified team member information and do not publish individual profiles without explicit consent.
            </p>
          </div>
        </div>

        {/* ═══════════════════════════════════════════
            7. QUALITY ASSURANCE
        ═══════════════════════════════════════════ */}
        <div className="mb-20 md:mb-28">
          <h2 className="about-animate text-3xl md:text-4xl font-heading font-light text-white text-center mb-4">
            Quality Assurance
          </h2>
          <div className="about-animate w-16 h-[1px] bg-gradient-to-r from-transparent via-accent/40 to-transparent mx-auto mb-12" />
          <div className="max-w-3xl mx-auto">
            <div className="about-animate grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
              <div className="p-5 bg-white/[0.02] border border-white/5 rounded-lg">
                <FileCheck size={24} className="text-white/50 mx-auto mb-3" />
                <h4 className="font-heading text-sm text-white mb-2">Documented Procedures</h4>
                <p className="text-secondary text-xs font-light leading-relaxed">Every project follows verified work procedures with recorded checkpoints</p>
              </div>
              <div className="p-5 bg-white/[0.02] border border-white/5 rounded-lg">
                <CheckCircle size={24} className="text-white/50 mx-auto mb-3" />
                <h4 className="font-heading text-sm text-white mb-2">Inspection & Testing</h4>
                <p className="text-secondary text-xs font-light leading-relaxed">Systematic quality checks at every calibration and testing stage</p>
              </div>
              <div className="p-5 bg-white/[0.02] border border-white/5 rounded-lg">
                <Shield size={24} className="text-white/50 mx-auto mb-3" />
                <h4 className="font-heading text-sm text-white mb-2">Clear Reporting</h4>
                <p className="text-secondary text-xs font-light leading-relaxed">Transparent deviation and performance documentation for every instrument</p>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Bottom tagline ─── */}
        <div className="about-animate text-center text-white text-base md:text-lg font-light uppercase tracking-[0.2em] border-y border-white/10 py-8">
          Precision in Measurement. Confidence in Every Result.
        </div>

      </div>
    </section>
  );
};

export default About;
