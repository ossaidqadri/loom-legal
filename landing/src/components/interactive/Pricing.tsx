import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import WaitlistButton from '@/components/interactive/WaitlistButton';
import { cn } from '@/lib/utils';

interface PricingPlan {
  name: string;
  subtitle: string;
  monthlyPrice: string;
  yearlyPrice: string;
  features: string[];
  variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link';
  featured?: boolean;
}

const pricingPlans: PricingPlan[] = [
  {
    name: 'Founder plan',
    subtitle: 'For 1 Users',
    monthlyPrice: '$19',
    yearlyPrice: '$15.20',
    features: [
      '150 Active Contracts',
      '350 AI Credits',
      '10 Gold Templates',
      'Lexa Mail',
      'Import data from Google Drive',
      'Access to diamond Templates',
    ],
    variant: 'secondary',
  },
  {
    name: 'Pro plan',
    subtitle: 'For freelancers & small teams',
    monthlyPrice: '$49',
    yearlyPrice: '$39.20',
    features: [
      '300 contracts',
      'Unlimited AI credits',
      '15 Gold Templates',
      'Lexa Mail + version history',
      'Import data from Google Drive',
      'Access to diamond Templates',
    ],
    variant: 'default',
    featured: true,
  },
  {
    name: 'Business plan',
    subtitle: 'For growing teams & agencies',
    monthlyPrice: '$79',
    yearlyPrice: '$63.20',
    features: [
      'Everything in Pro +',
      'Team management & permissions',
      'Enhanced security controls',
      'Perosnalized data Training',
      'Private cloud storage System',
      '24/7 priority support',
    ],
    variant: 'secondary',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 15
    }
  },
};

export default function Pricing() {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <section className="section-spacing bg-background overflow-hidden">
      <div className="container-wide">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-8 sm:mb-12 md:mb-16"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-5 md:mb-6">
            <span className="blur-text">Flexible</span>
            <span className="blur-text text-gradient"> pricing</span>
            <span className="blur-text"> plans</span>
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-6 sm:mb-7 md:mb-8">
            Choose a plan that grows with you. Start for free and upgrade<br />
            anytime for more features and support
          </p>

          <div className="relative flex items-center p-1 bg-muted rounded-full w-fit mx-auto border isolate">
            <button
              type="button"
              onClick={() => setIsYearly(false)}
              className={cn(
                "relative z-10 px-6 py-2 rounded-full text-sm font-medium transition-colors duration-300",
                !isYearly ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {!isYearly && (
                <motion.div
                  layoutId="pricing-toggle"
                  className="absolute inset-0 bg-background rounded-full shadow-sm -z-10"
                  transition={{ type: "spring", duration: 0.5 }}
                />
              )}
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setIsYearly(true)}
              className={cn(
                "relative z-10 px-6 py-2 rounded-full text-sm font-medium transition-colors duration-300 flex items-center gap-2",
                isYearly ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {isYearly && (
                <motion.div
                  layoutId="pricing-toggle"
                  className="absolute inset-0 bg-background rounded-full shadow-sm -z-10"
                  transition={{ type: "spring", duration: 0.5 }}
                />
              )}
              Yearly
              <span className={cn(
                "text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm transition-colors",
                isYearly ? "bg-primary text-primary-foreground" : "bg-muted-foreground/20 text-muted-foreground"
              )}>
                -20%
              </span>
            </button>
          </div>
        </motion.div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7 md:gap-8 mt-8 sm:mt-10 md:mt-12"
        >
          {pricingPlans.map((plan, index) => (
            <motion.div 
              key={index} 
              variants={cardVariants}
              whileHover={{ y: -5 }}
              className="h-full"
            >
              <Card
                className={cn(
                  "h-full flex flex-col transition-colors duration-300",
                  plan.featured ? 'border-primary shadow-primary/20 shadow-lg' : 'hover:border-primary/50'
                )}
              >
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription className="mt-2">{plan.subtitle}</CardDescription>
                  <div className="mt-4 sm:mt-5 md:mt-6">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={isYearly ? "yearly" : "monthly"}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="text-2xl sm:text-3xl md:text-4xl inline-block"
                      >
                        {isYearly ? plan.yearlyPrice : plan.monthlyPrice}
                      </motion.span>
                    </AnimatePresence>
                    <span className="text-xs sm:text-sm md:text-base text-muted-foreground ml-1">/month</span>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  {plan.featured ? (
                    <WaitlistButton 
                      className="w-full mb-4 sm:mb-5 md:mb-6 justify-center"
                      buttonText="Get Started"
                      size="sm"
                      showIcon={false}
                    />
                  ) : (
                    <Button
                      variant={plan.variant}
                      className="w-full mb-4 sm:mb-5 md:mb-6 rounded-full"
                    >
                      Get Started
                    </Button>
                  )}
                  <ul className="space-y-2 sm:space-y-2.5 md:space-y-3 mt-auto">
                    <li className="text-xs sm:text-sm text-muted-foreground mb-2 font-medium">Included features:</li>
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-start gap-2 text-xs sm:text-sm group">
                        <span className="text-primary mt-0.5 group-hover:scale-110 transition-transform duration-200">•</span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}