"use client";
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@/lib/gsap';
import { FileCheck, Shield, ClipboardCheck, AlertTriangle } from 'lucide-react';

const QualitySafety = () => {
  const containerRef = useRef(null);

  const complianceCards = [
    {
      icon: <FileCheck size={24} className="text-white" />,
      title: 'Measurement Accuracy',
      desc: 'Structured comparison against reference standards to verify instrument performance across temperature, pressure, and electrical parameters.'
    },
    {
      icon: <Shield size={24} className="text-white" />,
      title: 'Documented Procedures',
      desc: 'Consistent pre-calibration inspection, multi-point verification, and clear deviation reporting for every instrument.'
    },
    {
      icon: <ClipboardCheck size={24} className="text-white" />,
      title: 'Technical Competence',
      desc: 'Handled by instrumentation specialists focused on repeatability, stability, and reliable measurement outcomes.'
    },
    {
      icon: <AlertTriangle size={24} className="text-white" />,
      title: 'Quality-Focused Operations',
      desc: 'Careful handling, diagnostic checks, and transparent communication throughout the calibration and testing lifecycle.'
    }
  ];

  useGSAP(() => {
    // Staggered texts
    gsap.fromTo('.qs-text',
      { opacity: 0, x: -30 },
      {
        opacity: 1, x: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1,
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 80%',
        }
      }
    );

    // Staggered cards
    gsap.fromTo('.qs-card',
      { opacity: 0, y: 30 },
      {
        opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.15,
        scrollTrigger: {
          trigger: '.qs-cards-grid',
          start: 'top 85%',
        }
      }
    );
  }, { scope: containerRef });

  return (
    <section ref={containerRef} id="quality-safety" className="relative section-padding bg-primary-light overflow-hidden">
      <div className="container relative z-10 mx-auto px-4 sm:px-6 md:px-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          
          {/* Text panel */}
          <div>
            <span className="qs-text inline-block text-secondary text-sm font-heading tracking-widest uppercase mb-6 relative after:content-[''] after:absolute after:top-1/2 after:-right-12 after:w-8 after:h-[1px] after:bg-secondary/50">
              Quality Assurance
            </span>
            <h2 className="qs-text text-4xl md:text-5xl lg:text-6xl font-heading font-light text-white tracking-tight leading-tight mb-8">
              NABL Accredited <br/> Calibration Lab
            </h2>
            <p className="qs-text text-lg text-white/90 font-light leading-relaxed mb-6">
              ORGI Instruments &amp; Sensors operates an NABL Accredited Calibration Laboratory (CC-2554) in Ambattur, Chennai, delivering AT LAB and AT SITE calibration across Electro Technical, Mechanical, and Thermal disciplines.
            </p>
            <p className="qs-text text-base text-secondary font-light leading-relaxed mb-12">
              Every instrument undergoes documented pre-calibration inspection, multi-point reference standard comparison, and structured uncertainty evaluation to ensure confidence in every measurement result.
            </p>

            <div className="qs-text flex flex-wrap gap-8 pt-8 border-t border-white/5">
              <div>
                <div className="text-2xl sm:text-4xl font-heading font-light text-white mb-1">CC-2554</div>
                <div className="text-xs text-secondary tracking-widest uppercase font-semibold">NABL Accreditation</div>
              </div>
              <div className="pl-0 sm:pl-8 border-l-0 sm:border-l border-white/5">
                <div className="text-2xl sm:text-4xl font-heading font-light text-white mb-1">Lab &amp; Site</div>
                <div className="text-xs text-secondary tracking-widest uppercase font-semibold">Calibration Coverage</div>
              </div>
            </div>
          </div>

          {/* Cards panel */}
          <div className="qs-cards-grid grid grid-cols-1 sm:grid-cols-2 gap-6">
            {complianceCards.map((card, idx) => (
              <div
                key={idx}
                className="qs-card group p-8 bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] hover:border-white/20 transition-all duration-500"
              >
                <div className="w-12 h-12 rounded bg-white/5 flex items-center justify-center border border-white/5 group-hover:bg-white/10 group-hover:border-white/20 transition-colors duration-500 mb-6">
                  {card.icon}
                </div>
                <h3 className="text-lg font-heading font-light text-white mb-3">
                  {card.title}
                </h3>
                <p className="text-sm text-secondary font-light leading-relaxed">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
};

export default QualitySafety;

