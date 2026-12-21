import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

function AnimatedCounter({ target }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });

  useEffect(() => {
    if (!isInView || !target) return;
    let start = 0;
    const duration = 1200;
    const stepTime = 20;
    const steps = duration / stepTime;
    const increment = target / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [isInView, target]);

  return <span ref={ref}>{count.toLocaleString('en-IN')}</span>;
}

export default function StatisticsSection({ statistics }) {
  if (!statistics?.showStatistics) return null;

  const items = [
    { label: 'Years of Experience', value: statistics.yearsExperience },
    { label: 'Completed Projects', value: statistics.completedProjects },
    { label: 'Happy Customers', value: statistics.happyCustomers },
    { label: 'Design Varieties', value: statistics.designVarieties },
    { label: 'Customer Reviews', value: statistics.customerReviews },
    { label: 'Residential Projects', value: statistics.residentialProjects },
    { label: 'Commercial Projects', value: statistics.commercialProjects },
  ].filter((item) => Number(item.value) > 0);

  if (items.length === 0) return null;

  return (
    <section className="bg-charcoal py-16 text-ivory">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-champagne">
            Milestones
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            Precision & Scale in Numbers
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.06 }}
              className="rounded-xl border border-ivory/10 bg-white/5 p-5 text-center"
            >
              <p className="font-serif text-3xl font-bold text-champagne sm:text-4xl">
                <AnimatedCounter target={Number(item.value)} />+
              </p>
              <p className="mt-2 text-xs uppercase tracking-wider text-ivory/75">
                {item.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
