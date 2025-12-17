import { useState } from 'react';
import { motion } from 'motion/react';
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

export default function Pricing() {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <section className="section-spacing bg-background">
      <div className="container-wide">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12 md:mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-5 md:mb-6">
            <span className="blur-text">Flexible</span>
            <span className="blur-text text-gradient"> pricing</span>
            <span className="blur-text"> plans</span>
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-6 sm:mb-7 md:mb-8">
            Choose a plan that grows with you. Start for free and upgrade<br />
            anytime for more features and support
          </p>

          <div className="flex items-center p-1 bg-muted rounded-full w-fit mx-auto border">
            <button
              type="button"
              onClick={() => setIsYearly(false)}
              className={cn(
                "px-6 py-2 rounded-full text-sm font-medium transition-all duration-300",
                !isYearly 
                  ? "bg-background text-foreground shadow-sm" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setIsYearly(true)}
              className={cn(
                "px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2",
                isYearly 
                  ? "bg-background text-foreground shadow-sm" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Yearly
              <span className={cn(
                "text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm transition-colors",
                isYearly ? "bg-primary text-primary-foreground" : "bg-muted-foreground/20 text-muted-foreground"
              )}>
                -20%
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7 md:gap-8 mt-8 sm:mt-10 md:mt-12">
          {pricingPlans.map((plan, index) => (
            <Card
              key={index}
              className={cn(plan.featured ? 'border-primary shadow-primary/20' : '')}
            >
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription className="mt-2">{plan.subtitle}</CardDescription>
                <div className="mt-4 sm:mt-5 md:mt-6">
                  <motion.span
                    key={isYearly ? "yearly" : "monthly"}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-2xl sm:text-3xl md:text-4xl inline-block"
                  >
                    {isYearly ? plan.yearlyPrice : plan.monthlyPrice}
                  </motion.span>
                  <span className="text-xs sm:text-sm md:text-base text-muted-foreground">/month</span>
                </div>
              </CardHeader>
              <CardContent>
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
                <ul className="space-y-2 sm:space-y-2.5 md:space-y-3">
                  <li className="text-xs sm:text-sm text-muted-foreground mb-2">Included features:</li>
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-2 text-xs sm:text-sm">
                      <span className="text-primary mt-0.5">•</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}