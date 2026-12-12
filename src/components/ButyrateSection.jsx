import { useEffect, useRef, memo } from 'react';
import { ArrowRightIcon, ArrowUpRightIcon } from './ArrowIcon.jsx';
import molecule from '../assets/images/microbiome-molecule-grounded.webp';
import capsule from '../assets/images/green-capsule.webp';
import cellularEnergy from '../assets/images/feature-cellular-energy.webp';
import gutLining from '../assets/images/feature-gut-lining.webp';
import cellularSignalling from '../assets/images/feature-cellular-signalling.webp';

const features = [
  {
    id: 'energy',
    image: cellularEnergy,
    alt: 'Glowing cell with a folded inner membrane',
    title: 'Cellular Energy',
    description: 'Helps fuel the cells lining your colon.',
  },
  {
    id: 'lining',
    image: gutLining,
    alt: 'A healthy row of intestinal lining cells',
    title: 'Gut Lining',
    description: 'Supports a strong and balanced intestinal barrier.',
  },
  {
    id: 'signalling',
    image: cellularSignalling,
    alt: 'A glowing molecular signalling model',
    title: 'Cellular Signalling',
    description: 'Plays a role in healthy communication within your gut.',
  },
];

function ButyrateSection() {
  const sectionRef = useRef(null);
  const capsuleRef = useRef(null);
  const kickerRef = useRef(null);

  useEffect(() => {
    let ctx;

    async function initAnim() {
      const { gsap } = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger.js');
      gsap.registerPlugin(ScrollTrigger);

      const section = sectionRef.current;
      const cap = capsuleRef.current;
      const kicker = kickerRef.current;
      if (!section) return;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        if (kicker) {
          kicker.style.opacity = '1';
          kicker.style.transform = 'none';
        }
        if (cap) {
          cap.style.opacity = '1';
          cap.style.transform = 'none';
        }
        return;
      }

      ctx = gsap.context(() => {
        // "02 / MEET BUTYRATE" text glides in smoothly from the left side every time user reaches section
        if (kicker) {
          const kickerAnim = gsap.fromTo(
            kicker,
            {
              x: -55,
              opacity: 0,
            },
            {
              x: 0,
              opacity: 1,
              duration: 1.45,
              delay: 0.18,
              ease: 'power3.out',
              paused: true,
            }
          );

          ScrollTrigger.create({
            trigger: section,
            start: 'top 75%',
            end: 'bottom 15%',
            onEnter: () => {
              kickerAnim.restart(true);
            },
            onEnterBack: () => {
              kickerAnim.restart(true);
            },
            onLeave: () => {
              gsap.set(kicker, { x: -55, opacity: 0 });
            },
            onLeaveBack: () => {
              gsap.set(kicker, { x: -55, opacity: 0 });
            },
          });

          if (ScrollTrigger.isInViewport(section)) {
            kickerAnim.play();
          }
        }

        // Green capsule entrance animation (one-time subtle rise & settle)
        if (cap) {
          gsap.fromTo(
            cap,
            {
              y: 12,
              opacity: 0,
              rotation: -5,
            },
            {
              y: 0,
              opacity: 1,
              rotation: 0,
              duration: 1.35,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: section,
                start: 'top 75%',
                once: true,
              },
            }
          );
        }
      }, section);
    }

    initAnim();

    return () => {
      if (ctx) ctx.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="butyrate-section" id="product" aria-labelledby="butyrate-title">
      <div className="butyrate-intro">
        <div className="butyrate-copy">
          <p ref={kickerRef} className="section-kicker">02 / MEET BUTYRATE</p>
          <h2 id="butyrate-title">A small molecule.<br />A big role.</h2>
          <p className="section-description">Made naturally by your gut microbes when they break down dietary fibre, butyrate helps keep your colon healthy.</p>
          <a href="#science" className="butyrate-science-link">
            <span>Explore the science</span>
            <span className="butyrate-science-arrow" aria-hidden="true"><ArrowUpRightIcon /></span>
          </a>
        </div>
        <div className="butyrate-visual" aria-hidden="true">
          <img className="section-molecule" src={molecule} alt="" />
          <img ref={capsuleRef} className="section-capsule" src={capsule} alt="" />
        </div>
      </div>
      <div className="feature-grid">
        {features.map((feature) => (
          <a
            href="#science"
            className={`feature-card feature-card-${feature.id}`}
            key={feature.title}
            aria-label={`${feature.title}: ${feature.description} Explore the science`}
          >
            <div className={`feature-art feature-art-${feature.id}`}>
              <img
                className={`feature-img feature-img-${feature.id}`}
                src={feature.image}
                alt={feature.alt}
              />
            </div>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
            <span className="feature-arrow-btn" aria-hidden="true">
              <ArrowRightIcon />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

export default memo(ButyrateSection);
